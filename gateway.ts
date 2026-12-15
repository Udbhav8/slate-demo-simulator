import crypto from "node:crypto";

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

interface GatewayExchange {
  role: "exchange";
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result: string;
}

type GatewayMessage =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string }
  | GatewayExchange;

interface GatewayRequest {
  workspace: string;
  person: string;
  agent: string;
  attempt: string;
  route: string;
  revision: string;
  payer: string;
  max_output: number;
  system: string;
  messages: GatewayMessage[];
  tools: Array<{ name: string; description: string; schema: Record<string, unknown> }>;
}

function toOpenAiMessages(system: string, messages: GatewayMessage[]) {
  const out: Array<Record<string, unknown>> = [];
  if (system) out.push({ role: "system", content: system });
  for (const m of messages) {
    if (m.role === "user") {
      out.push({ role: "user", content: m.text });
    } else if (m.role === "assistant") {
      out.push({ role: "assistant", content: m.text });
    } else if (m.role === "exchange") {
      out.push({
        role: "assistant",
        content: null,
        tool_calls: [
          {
            id: m.id,
            type: "function",
            function: { name: m.name, arguments: JSON.stringify(m.arguments ?? {}) },
          },
        ],
      });
      out.push({
        role: "tool",
        tool_call_id: m.id,
        content: typeof m.result === "string" ? m.result : JSON.stringify(m.result),
      });
    }
  }
  return out;
}

export async function handleModelAttempt(req: Request): Promise<Response> {
  const deriveUrl = (process.env.DERIVE_URL ?? "").replace(/\/$/u, "");
  const gatewayToken = process.env.DERIVE_GATEWAY_TOKEN ?? "";
  const openaiKey = process.env.OPENAI_API_KEY ?? "";
  const modelId = process.env.OPENAI_MODEL ?? "gpt-6.1-terra";

  if (!deriveUrl || !gatewayToken || !openaiKey) {
    return new Response(JSON.stringify({ error: "Gateway not configured" }), { status: 500 });
  }

  const auth = req.headers.get("authorization") ?? "";
  const grant = /^Bearer\s+(\S+)$/iu.exec(auth)?.[1];
  if (!grant) return new Response(JSON.stringify({ error: "Missing grant" }), { status: 401 });

  const wire = await req.text();
  const digest = sha256(wire);
  let parsed: GatewayRequest;
  try {
    parsed = JSON.parse(wire) as GatewayRequest;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  // 1. Claim single-use model reservation on Derive
  const claimRes = await fetch(`${deriveUrl}/internal/claim`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${gatewayToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ grant, digest }),
  });
  if (claimRes.status !== 204) {
    console.error("[gateway] claim refused:", claimRes.status);
    return new Response(JSON.stringify({ error: "Claim refused", status: claimRes.status }), {
      status: 403,
    });
  }

  // 2. Call OpenAI gpt-6.1-terra
  const openaiBody: Record<string, unknown> = {
    model: modelId,
    messages: toOpenAiMessages(parsed.system, parsed.messages),
    max_completion_tokens: Math.min(parsed.max_output || 2048, 8192),
  };
  if (parsed.tools.length > 0) {
    openaiBody.tools = parsed.tools.map((t) => ({
      type: "function",
      function: {
        name: t.name,
        description: t.description,
        parameters: t.schema,
      },
    }));
    openaiBody.parallel_tool_calls = false;
    openaiBody.reasoning_effort = "none";
  }

  let openaiJson: Record<string, unknown>;
  try {
    const oaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${openaiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(openaiBody),
      signal: AbortSignal.timeout(120_000),
    });
    if (!oaiRes.ok) {
      const errText = await oaiRes.text();
      console.error("[gateway] OpenAI error:", oaiRes.status, errText.slice(0, 500));
      await postReceipt(deriveUrl, gatewayToken, grant, digest, {
        provider_id: null,
        outcome: "unknown",
        usage: null,
      });
      return new Response(JSON.stringify({ error: "Provider error" }), { status: 502 });
    }
    openaiJson = (await oaiRes.json()) as Record<string, unknown>;
  } catch (err) {
    console.error("[gateway] OpenAI fetch failed:", err);
    await postReceipt(deriveUrl, gatewayToken, grant, digest, {
      provider_id: null,
      outcome: "unknown",
      usage: null,
    });
    return new Response(JSON.stringify({ error: "Provider network error" }), { status: 502 });
  }

  const choice = ((openaiJson.choices as Array<Record<string, unknown>>) ?? [])[0];
  const msg = (choice?.message as Record<string, unknown>) ?? {};
  const textContent = typeof msg.content === "string" ? msg.content : "";
  const toolCalls = (msg.tool_calls as Array<Record<string, unknown>>) ?? [];
  const firstCall = toolCalls[0];

  const rawUsage = (openaiJson.usage as Record<string, unknown>) ?? {};
  const promptDetails = (rawUsage.prompt_tokens_details as Record<string, unknown>) ?? {};
  const compDetails = (rawUsage.completion_tokens_details as Record<string, unknown>) ?? {};

  const inputTokens = Math.max(0, Number(rawUsage.prompt_tokens ?? 0));
  const cachedTokens = Math.max(0, Number(promptDetails.cached_tokens ?? 0));
  const outputTokens = Math.max(0, Number(rawUsage.completion_tokens ?? 0));
  const reasoningTokens = Math.min(
    outputTokens,
    Math.max(0, Number(compDetails.reasoning_tokens ?? 0)),
  );

  const rawId = typeof openaiJson.id === "string" ? openaiJson.id.replace(/[^A-Za-z0-9_.-]/gu, "") : "";
  const receipt = {
    provider_id: rawId.slice(0, 128) || `oai_${crypto.randomBytes(6).toString("hex")}`,
    outcome: "complete" as const,
    usage: {
      input: String(inputTokens),
      cached: String(cachedTokens),
      output: String(outputTokens),
      reasoning: String(reasoningTokens),
    },
  };

  // 3. Settle receipt on Derive before emitting final receipt frame
  const settleStatus = await postReceipt(deriveUrl, gatewayToken, grant, digest, receipt);
  if (settleStatus !== 204) {
    console.error("[gateway] receipt settlement refused:", settleStatus, receipt);
    return new Response(JSON.stringify({ error: "Settlement refused" }), { status: 502 });
  }

  // 4. Emit exact Derive SSE frames
  const frames: string[] = [];
  let seq = 0;
  const push = (type: "text" | "tool_proposal" | "receipt", data: unknown) => {
    seq += 1;
    frames.push(`data: ${JSON.stringify({ attempt: parsed.attempt, seq, type, data })}\n\n`);
  };

  if (textContent.length > 0) {
    push("text", textContent);
  }
  if (firstCall) {
    const fn = (firstCall.function as Record<string, unknown>) ?? {};
    const name = String(fn.name ?? "");
    let args: Record<string, unknown> = {};
    try {
      const parsedArgs = JSON.parse(String(fn.arguments ?? "{}"));
      if (parsedArgs && typeof parsedArgs === "object" && !Array.isArray(parsedArgs)) {
        args = parsedArgs as Record<string, unknown>;
      }
    } catch {
      args = {};
    }
    const callId =
      typeof firstCall.id === "string" && firstCall.id.length > 0
        ? firstCall.id
        : `call_${crypto.randomBytes(6).toString("hex")}`;
    push("tool_proposal", { id: callId, name, arguments: args });
  }
  push("receipt", receipt);

  return new Response(frames.join(""), {
    status: 200,
    headers: { "content-type": "text/event-stream; charset=utf-8" },
  });
}

async function postReceipt(
  deriveUrl: string,
  gatewayToken: string,
  grant: string,
  digest: string,
  receipt: Record<string, unknown>,
): Promise<number> {
  const res = await fetch(`${deriveUrl}/internal/receipt`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${gatewayToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ reservation: { grant, digest }, receipt }),
  });
  return res.status;
}
