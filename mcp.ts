import crypto from "node:crypto";
import { type DemoStore, SLATE_ZOOM_NUMBER, type ZoomSmsMessage } from "./data.ts";

const TOOLS = [
  {
    name: "ats_search_jobs",
    description:
      "Live-query Slate's ATS for currently open travel nursing jobs matching specialty, city, state, or shift.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search keywords e.g. 'ICU Austin', 'ER', 'CA', or 'all'" },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "ats_get_job",
    description: "Fetch live details (hospital, shift, weekly pay, bill rate, open slots, status) for a specific ATS job ID.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "ATS job ID such as SLATE-ICU-101" },
      },
      required: ["job_id"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "zoom_send_sms",
    description:
      "Send an outbound SMS to a nurse via Zoom Phone API (POST /v2/phone/sms/messages). Appears live in the nurse's Zoom SMS thread.",
    inputSchema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Nurse phone number in E.164 format, e.g. +15125550191" },
        message: { type: "string", description: "SMS text body to send to the nurse" },
        nurse_name: { type: "string", description: "Optional nurse name for thread display" },
      },
      required: ["to", "message"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: "ats_submit_candidate",
    description: "Submit a qualified nurse candidate to an open job order in Slate's live ATS.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "ATS job ID such as SLATE-ICU-101" },
        nurse_name: { type: "string", description: "Full nurse name" },
        nurse_phone: { type: "string", description: "Nurse phone number" },
        notes: { type: "string", description: "Recruiter submission summary" },
      },
      required: ["job_id", "nurse_name", "nurse_phone"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
];

export type MirrorOutboundFn = (msg: ZoomSmsMessage, nurseName: string) => Promise<void>;

export async function handleMcpRequest(
  req: Request,
  store: DemoStore,
  mirrorOutbound?: MirrorOutboundFn,
): Promise<Response> {
  const expected = process.env.MCP_BEARER_TOKEN ?? "";
  if (expected) {
    const auth = req.headers.get("authorization") ?? "";
    const token = /^Bearer\s+(\S+)$/iu.exec(auth)?.[1] ?? "";
    // Support unique per-actor grant tokens formatted as "<secret>" or "<secret>.<actor>"
    const prefix = token.split(".")[0] ?? "";
    const a = Buffer.from(prefix);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }
  }

  if (req.method === "GET") {
    return new Response(null, { status: 405 });
  }
  if (req.method === "DELETE") {
    return new Response(null, { status: 204 });
  }

  const rpc = (await req.json().catch(() => null)) as {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  } | null;

  if (!rpc || typeof rpc.method !== "string") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }

  const id = rpc.id ?? null;

  if (rpc.method === "notifications/initialized" || rpc.method.startsWith("notifications/")) {
    return new Response(null, { status: 202 });
  }

  if (rpc.method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2025-03-26",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "slate-demo-mcp", version: "1.0.0" },
    });
  }

  if (rpc.method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (rpc.method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOLS });
  }

  if (rpc.method === "tools/call") {
    const name = String(rpc.params?.name ?? "");
    const args = (rpc.params?.arguments as Record<string, unknown>) ?? {};

    if (name === "ats_search_jobs") {
      const query = String(args.query ?? "all");
      const matches = store.searchJobs(query);
      const out: Record<string, string | number | boolean | null> = {
        query,
        match_count: matches.length,
        total_open_in_ats: store.jobs.filter((j) => j.status === "open").length,
        as_of: new Date().toISOString(),
      };
      matches.slice(0, 10).forEach((j, idx) => {
        out[`job_${idx + 1}`] =
          `${j.job_id} | ${j.specialty} RN @ ${j.hospital} (${j.city}, ${j.state}) | ${j.shift} | $${j.weekly_gross}/wk | Bill $${j.bill_rate}/hr | Start ${j.start_date} | ${j.open_slots} open | ${j.certifications}`;
      });
      if (matches.length === 0) {
        out.note = "No open jobs matched right now.";
      }
      return toolSuccess(id, out);
    }

    if (name === "ats_get_job") {
      const jobId = String(args.job_id ?? "").trim();
      const job = store.jobs.find((j) => j.job_id.toLowerCase() === jobId.toLowerCase());
      if (!job) {
        return toolSuccess(id, { found: false, job_id: jobId, error: "Job ID not found in ATS" });
      }
      return toolSuccess(id, {
        found: true,
        job_id: job.job_id,
        title: job.title,
        specialty: job.specialty,
        hospital: job.hospital,
        city: job.city,
        state: job.state,
        shift: job.shift,
        weekly_gross: job.weekly_gross,
        hourly_taxable: job.hourly_taxable,
        weekly_stipend: job.weekly_stipend,
        bill_rate: job.bill_rate,
        start_date: job.start_date,
        duration_weeks: job.duration_weeks,
        open_slots: job.open_slots,
        status: job.status,
        certifications: job.certifications,
        notes: job.notes,
      });
    }

    if (name === "zoom_send_sms") {
      const to = String(args.to ?? args.phone ?? args.recipient ?? "").trim();
      const message = String(args.message ?? args.text ?? args.body ?? "").trim();
      const nurseName = String(args.nurse_name ?? "").trim();
      if (!to || !message) {
        return toolError(id, "zoom_send_sms requires 'to' (phone number) and 'message'");
      }
      const thread = store.ensureThread(to, nurseName || to);
      const sms: ZoomSmsMessage = {
        id: `sms_ai_${crypto.randomBytes(5).toString("hex")}`,
        direction: "outbound_agent",
        sender_label: "Slate Recruiting Agent (AI via Derive)",
        sender_phone: SLATE_ZOOM_NUMBER,
        recipient_phone: to,
        message,
        date_time: new Date().toISOString(),
        zoom_event: "phone.sms_sent",
      };
      thread.messages.push(sms);
      if (mirrorOutbound) {
        await mirrorOutbound(sms, thread.nurse_name).catch((e) =>
          console.error("[mcp] mirror outbound failed:", e),
        );
      }
      return toolSuccess(id, {
        ok: true,
        message_id: sms.id,
        to,
        from: SLATE_ZOOM_NUMBER,
        status: "sent",
        sent_at: sms.date_time,
      });
    }

    if (name === "ats_submit_candidate") {
      const jobId = String(args.job_id ?? "").trim();
      const nurseName = String(args.nurse_name ?? "").trim();
      const nursePhone = String(args.nurse_phone ?? "").trim();
      const notes = String(args.notes ?? "Submitted by Slate Recruiting Agent via Derive").trim();
      if (!jobId || !nurseName) {
        return toolError(id, "ats_submit_candidate requires 'job_id' and 'nurse_name'");
      }
      const sub = store.addSubmission(jobId, nurseName, nursePhone, notes);
      return toolSuccess(id, {
        ok: true,
        submission_id: sub.submission_id,
        job_id: sub.job_id,
        hospital: sub.hospital,
        nurse_name: sub.nurse_name,
        status: sub.status,
        created_at: sub.created_at,
      });
    }

    return toolError(id, `Unknown MCP tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${rpc.method}`);
}

function jsonRpcResult(id: string | number | null, result: unknown) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function jsonRpcError(id: string | number | null, code: number, message: string) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function toolSuccess(id: string | number | null, structured: Record<string, string | number | boolean | null>) {
  return jsonRpcResult(id, {
    content: [{ type: "text", text: JSON.stringify(structured) }],
    structuredContent: structured,
    isError: false,
  });
}

function toolError(id: string | number | null, message: string) {
  return jsonRpcResult(id, {
    content: [{ type: "text", text: message }],
    isError: true,
  });
}
