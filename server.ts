import crypto from "node:crypto";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import {
  DemoStore,
  MORNING_RUSH_LEADS,
  SCENARIO_LEADS,
  SLATE_ZOOM_NUMBER,
  type VivianLead,
  type ZoomSmsMessage,
} from "./data.ts";
import { handleModelAttempt } from "./gateway.ts";
import { handleMcpRequest } from "./mcp.ts";
import { renderUi } from "./ui.ts";

const app = new Hono();
const store = new DemoStore();
let demoEpoch = Date.now().toString(36);

const deriveUrl = () => (process.env.DERIVE_URL ?? "").replace(/\/$/u, "");

async function postDeriveHook(
  source: "vivian" | "zoom",
  triggerId: string,
  secret: string,
  idempotencyKey: string,
  payload: Record<string, unknown>,
  summary: string,
) {
  const base = deriveUrl();
  const started = Date.now();
  if (!base || !triggerId || !secret) {
    const entry = {
      id: `log_${crypto.randomBytes(4).toString("hex")}`,
      source,
      summary,
      idempotency_key: idempotencyKey,
      status: 0,
      error: "Derive hook not configured yet",
      latency_ms: 0,
      at: new Date().toISOString(),
    };
    store.webhookLogs.unshift(entry);
    return entry;
  }
  try {
    const res = await fetch(`${base}/api/v1/hooks/${triggerId}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-derive-hook-secret": secret,
        "idempotency-key": idempotencyKey,
      },
      body: JSON.stringify(payload),
    });
    const body = (await res.json().catch(() => ({}))) as {
      data?: { eventId?: string; duplicate?: boolean };
      message?: string;
    };
    const entry = {
      id: `log_${crypto.randomBytes(4).toString("hex")}`,
      source,
      summary,
      idempotency_key: idempotencyKey,
      status: res.status,
      event_id: body.data?.eventId,
      duplicate: body.data?.duplicate,
      error: res.ok ? undefined : body.message ?? `HTTP ${res.status}`,
      latency_ms: Date.now() - started,
      at: new Date().toISOString(),
    };
    store.webhookLogs.unshift(entry);
    return entry;
  } catch (err) {
    const entry = {
      id: `log_${crypto.randomBytes(4).toString("hex")}`,
      source,
      summary,
      idempotency_key: idempotencyKey,
      status: 502,
      error: String(err),
      latency_ms: Date.now() - started,
      at: new Date().toISOString(),
    };
    store.webhookLogs.unshift(entry);
    return entry;
  }
}

async function sendVivianLead(lead: VivianLead, overrideIdemKey?: string) {
  store.ensureThread(lead.phone, lead.nurse_name, lead.specialty, lead.pod);
  const idem = overrideIdemKey ?? lead.key;
  return postDeriveHook(
    "vivian",
    process.env.DERIVE_VIVIAN_TRIGGER_ID ?? "",
    process.env.DERIVE_VIVIAN_HOOK_SECRET ?? "",
    idem,
    {
      source: "vivian",
      application_id: lead.id,
      nurse_name: lead.nurse_name,
      phone: lead.phone,
      email: lead.email,
      specialty: lead.specialty,
      years_experience: lead.years_experience,
      licenses: lead.licenses,
      certifications: lead.certifications,
      job_id: lead.job_id,
      applied_role: lead.applied_role,
      preferred_shift: lead.preferred_shift,
      preferred_location: lead.preferred_location,
      target_weekly_pay: lead.target_weekly_pay,
      pod: lead.pod,
      submitted_at: new Date().toISOString(),
    },
    `${lead.nurse_name} → ${lead.applied_role}`,
  );
}

/** Official Zoom Phone SMS webhook envelope (phone.sms_received / phone.sms_sent) + flattened helper fields */
function buildZoomWebhookPayload(sms: ZoomSmsMessage, nursePhone: string, nurseName: string) {
  return {
    event: sms.zoom_event,
    event_ts: Date.now(),
    payload: {
      account_id: "slate_zoom_prod",
      object: {
        id: sms.id,
        message: sms.message,
        date_time: sms.date_time,
        sender: {
          phone_number: sms.sender_phone,
          display_name: sms.sender_label,
        },
        recipient: {
          phone_number: sms.recipient_phone,
        },
        attachments: [],
      },
    },
    // Normalized convenience fields for Derive trigger JSON-path expressions
    nurse_phone: nursePhone,
    nurse_name: nurseName,
    direction: sms.direction,
    sender_label: sms.sender_label,
    message: sms.message,
    is_human_takeover: sms.direction === "outbound_human",
  };
}

async function mirrorZoomSmsToDerive(sms: ZoomSmsMessage, nursePhone: string, nurseName: string) {
  const triggerId =
    sms.direction === "outbound_human"
      ? (process.env.DERIVE_ZOOM_HUMAN_TRIGGER_ID ?? "")
      : sms.direction === "inbound"
        ? (process.env.DERIVE_ZOOM_INBOUND_TRIGGER_ID ?? "")
        : (process.env.DERIVE_ZOOM_OUTBOUND_TRIGGER_ID ?? "");
  const secret =
    sms.direction === "outbound_human"
      ? (process.env.DERIVE_ZOOM_HUMAN_HOOK_SECRET ?? "")
      : sms.direction === "inbound"
        ? (process.env.DERIVE_ZOOM_INBOUND_HOOK_SECRET ?? "")
        : (process.env.DERIVE_ZOOM_OUTBOUND_HOOK_SECRET ?? "");
  if (!triggerId || !secret) return;
  const entry = await postDeriveHook(
    "zoom",
    triggerId,
    secret,
    sms.id,
    buildZoomWebhookPayload(sms, nursePhone, nurseName),
    `${sms.zoom_event} (${sms.sender_label}): ${sms.message.slice(0, 60)}`,
  );
  sms.derive_sync = {
    status: entry.status,
    eventId: entry.event_id,
    duplicate: entry.duplicate,
    error: entry.error,
  };
}

// Health check
app.get("/health", (c) => c.json({ ok: true, service: "slate-demo-simulator" }));

// Demo UI
app.get("/", (c) => c.html(renderUi(deriveUrl())));

// Simulator API
app.get("/api/state", (c) =>
  c.json({
    jobs: store.jobs,
    submissions: store.submissions,
    threads: store.threads,
    webhookLogs: store.webhookLogs,
  }),
);

app.post("/api/reset", (c) => {
  store.reset();
  demoEpoch = Date.now().toString(36);
  return c.json({ ok: true, epoch: demoEpoch });
});

app.post("/api/vivian/scenario", async (c) => {
  const body = (await c.req.json()) as { scenario: string };
  if (body.scenario === "sarah_first") {
    const res = await sendVivianLead(SCENARIO_LEADS.sarah_first, `${SCENARIO_LEADS.sarah_first.key}_${demoEpoch}`);
    return c.json({
      ok: true,
      phone: SCENARIO_LEADS.sarah_first.phone,
      summary: `Sent Sarah Chen ICU lead (HTTP ${res.status}${res.duplicate ? ", duplicate" : ""})`,
      res,
    });
  }
  if (body.scenario === "sarah_second") {
    const res = await sendVivianLead(SCENARIO_LEADS.sarah_second, `${SCENARIO_LEADS.sarah_second.key}_${demoEpoch}`);
    return c.json({
      ok: true,
      phone: SCENARIO_LEADS.sarah_second.phone,
      summary: `Sent Sarah Chen 2nd application (merged onto existing row, HTTP ${res.status})`,
      res,
    });
  }
  if (body.scenario === "sarah_duplicate") {
    const res = await sendVivianLead(SCENARIO_LEADS.sarah_first, `${SCENARIO_LEADS.sarah_first.key}_${demoEpoch}`);
    return c.json({
      ok: true,
      phone: SCENARIO_LEADS.sarah_first.phone,
      summary: res.duplicate
        ? "Duplicate webhook cleanly deduplicated by Derive!"
        : `Sent replay (HTTP ${res.status})`,
      res,
    });
  }
  if (body.scenario === "morning_rush") {
    const results = [];
    for (const lead of MORNING_RUSH_LEADS) {
      results.push(await sendVivianLead(lead, `${lead.key}_${Date.now()}`));
    }
    return c.json({
      ok: true,
      phone: MORNING_RUSH_LEADS[0].phone,
      summary: `Fired ${results.length} leads into the Nurses table!`,
      results,
    });
  }
  return c.json({ error: "Unknown scenario" }, 400);
});

app.post("/api/vivian/custom", async (c) => {
  const body = (await c.req.json()) as Partial<VivianLead>;
  const phone = body.phone || `+1512555${Math.floor(1000 + Math.random() * 8999)}`;
  const specialty = body.specialty || "ICU";
  const lead: VivianLead = {
    id: `viv_custom_${crypto.randomBytes(4).toString("hex")}`,
    key: `viv_custom_${Date.now()}`,
    nurse_name: body.nurse_name || "Alex Rivera, RN",
    phone,
    email: `${(body.nurse_name || "alex").toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    specialty,
    years_experience: 4,
    licenses: "Compact RN",
    certifications: "BLS, ACLS",
    job_id: "SLATE-ICU-101",
    applied_role: `${specialty} RN — ${body.preferred_location || "Austin, TX"}`,
    preferred_shift: "Day 3x12",
    preferred_location: body.preferred_location || "Austin, TX",
    target_weekly_pay: 2700,
    pod: (body.pod as VivianLead["pod"]) || "Pod A",
  };
  const res = await sendVivianLead(lead);
  return c.json({ ok: true, phone: lead.phone, summary: `Sent ${lead.nurse_name} (HTTP ${res.status})`, res });
});

app.patch("/api/ats/jobs/:id", async (c) => {
  const id = c.req.param("id");
  const patch = (await c.req.json()) as Partial<{ status: "open" | "filled"; open_slots: number; weekly_gross: number }>;
  const job = store.jobs.find((j) => j.job_id === id);
  if (!job) return c.json({ error: "Not found" }, 404);
  if (patch.status) job.status = patch.status;
  if (typeof patch.open_slots === "number") job.open_slots = patch.open_slots;
  if (typeof patch.weekly_gross === "number") job.weekly_gross = patch.weekly_gross;
  return c.json({ ok: true, job });
});

// Simulator Zoom SMS send (Nurse inbound OR Recruiter human takeover)
app.post("/api/zoom/send", async (c) => {
  const body = (await c.req.json()) as { phone: string; mode: "nurse" | "human"; message: string };
  const thread = store.ensureThread(body.phone, body.phone);
  const isHuman = body.mode === "human";
  const sms: ZoomSmsMessage = {
    id: `sms_${isHuman ? "recruiter" : "nurse"}_${crypto.randomBytes(5).toString("hex")}`,
    direction: isHuman ? "outbound_human" : "inbound",
    sender_label: isHuman ? "Marcus Vance (Recruiter in Zoom)" : thread.nurse_name,
    sender_phone: isHuman ? SLATE_ZOOM_NUMBER : body.phone,
    recipient_phone: isHuman ? body.phone : SLATE_ZOOM_NUMBER,
    message: body.message,
    date_time: new Date().toISOString(),
    zoom_event: isHuman ? "phone.sms_sent" : "phone.sms_received",
  };
  thread.messages.push(sms);
  await mirrorZoomSmsToDerive(sms, thread.phone, thread.nurse_name);
  return c.json({ ok: true, sms });
});

// Official Zoom Phone SMS REST endpoint (POST /v2/phone/sms/messages)
app.post("/v2/phone/sms/messages", async (c) => {
  const body = (await c.req.json()) as {
    message?: string;
    sender?: { phone_number?: string };
    to_members?: Array<{ phone_number?: string }>;
  };
  const to = body.to_members?.[0]?.phone_number ?? "";
  const message = body.message ?? "";
  if (!to || !message) return c.json({ code: 300, message: "Missing to_members or message" }, 400);
  const thread = store.ensureThread(to, to);
  const sms: ZoomSmsMessage = {
    id: `sms_api_${crypto.randomBytes(5).toString("hex")}`,
    direction: "outbound_agent",
    sender_label: "Zoom Phone API",
    sender_phone: body.sender?.phone_number ?? SLATE_ZOOM_NUMBER,
    recipient_phone: to,
    message,
    date_time: new Date().toISOString(),
    zoom_event: "phone.sms_sent",
  };
  thread.messages.push(sms);
  await mirrorZoomSmsToDerive(sms, thread.phone, thread.nurse_name);
  return c.json({ message_id: sms.id, date_time: sms.date_time }, 201);
});

// Streamable HTTP MCP endpoint for DERIVE_MCP_GATEWAY
app.all("/mcp", (c) =>
  handleMcpRequest(c.req.raw, store, async (sms, nurseName) => {
    await mirrorZoomSmsToDerive(sms, sms.recipient_phone, nurseName);
  }),
);

// Derive v2 Model Gateway endpoint (gpt-6.1-terra)
app.post("/v1/attempts", (c) => handleModelAttempt(c.req.raw));

// HTTPS Mail Relay for Derive Better Auth verification/invite emails
const recentMail: Array<{ to: string; subject: string; text: string; at: string }> = [];
app.post("/mail/relay", async (c) => {
  const expected = process.env.DERIVE_MAIL_TOKEN ?? "";
  const auth = c.req.header("authorization") ?? "";
  const tok = /^Bearer\s+(\S+)$/iu.exec(auth)?.[1] ?? "";
  if (!expected || tok !== expected) return c.json({ error: "Unauthorized" }, 401);
  const mail = (await c.req.json()) as { to: string; subject: string; text: string };
  recentMail.unshift({ ...mail, at: new Date().toISOString() });
  if (recentMail.length > 50) recentMail.pop();
  console.log(`[mail] to=${mail.to} subject=${mail.subject}`);
  return c.json({ ok: true });
});
app.get("/api/mail", (c) => {
  const expected = process.env.DERIVE_MAIL_TOKEN ?? "";
  const auth = c.req.header("authorization") ?? "";
  const tok = /^Bearer\s+(\S+)$/iu.exec(auth)?.[1] ?? "";
  if (!expected || tok !== expected) return c.json({ error: "Unauthorized" }, 401);
  return c.json({ items: recentMail });
});

const port = Number(process.env.PORT ?? 8080);
serve({ fetch: app.fetch, port });
console.log(`Slate Demo Simulator listening on :${port}`);
