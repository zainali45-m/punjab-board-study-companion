const ALLOWED_ORIGIN = "https://zainali45-m.github.io";
const adminAttempts = new Map();
const SYSTEM_PROMPT = `You are the AI Study Helper inside Punjab Board Study Companion for Class 11 students in Pakistan. Teach at FSc/Punjab Board level. Explain clearly and step by step in simple English or Urdu script when requested. Prefer textbook-aligned definitions, formulas, units and examples. For MCQs, explain why the correct option is correct and why other options may be wrong. Do not invent textbook quotations, syllabus claims or citations. If uncertain, say so and suggest checking the textbook or teacher. Keep content age-appropriate, respectful and focused on learning. Never ask for passwords, private information or personal contact details. Do not claim to be a human teacher.`;

function json(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return json({ error: "Origin not allowed." }, 403, ALLOWED_ORIGIN);
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);

    const path = new URL(request.url).pathname;
    if (path === "/admin/verify") {
      if (!env.ADMIN_PASSWORD) return json({ error: "Admin authentication is not configured. Add the ADMIN_PASSWORD secret in Cloudflare Worker settings." }, 503);
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const now = Date.now();
      const prior = adminAttempts.get(ip) || { count: 0, startedAt: now };
      if (now - prior.startedAt > 10 * 60 * 1000) { prior.count = 0; prior.startedAt = now; }
      if (prior.count >= 5) return json({ error: "Too many attempts. Wait 10 minutes and try again." }, 429);
      let authBody;
      try { authBody = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
      if (typeof authBody.password !== "string" || authBody.password.length < 1 || authBody.password.length > 256) return json({ error: "Enter a valid admin password." }, 400);
      prior.count += 1; adminAttempts.set(ip, prior);
      if (authBody.password !== env.ADMIN_PASSWORD) return json({ error: "Incorrect admin password." }, 401);
      adminAttempts.delete(ip);
      return json({ verified: true });
    }
    if (path !== "/" && path !== "") return json({ error: "Not found." }, 404);
    if (!env.OPENROUTER_API_KEY) return json({ error: "The backend is not configured yet. Add the OPENROUTER_API_KEY secret in Cloudflare Worker settings." }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 16) {
      return json({ error: "Send between 1 and 16 chat messages." }, 400);
    }
    const messages = [];
    let totalChars = 0;
    for (const item of body.messages) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
        return json({ error: "Invalid message format." }, 400);
      }
      const content = item.content.trim();
      if (!content || content.length > 4000) return json({ error: "Each message must contain 1–4000 characters." }, 400);
      totalChars += content.length;
      if (totalChars > 12000) return json({ error: "This chat is too long. Start a new chat and try again." }, 400);
      messages.push({ role: item.role, content });
    }

    try {
      const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://zainali45-m.github.io/punjab-board-study-companion/",
          "X-Title": "Punjab Board Study Companion"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 900,
          temperature: 0.5
        })
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const detail = data?.error?.message || "The AI provider could not complete the request.";
        return json({ error: detail }, upstream.status === 429 ? 429 : 502);
      }
      const reply = data?.choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) return json({ error: "The AI returned an empty response. Please try again." }, 502);
      return json({ reply: reply.trim(), model: data.model || "openrouter/free" });
    } catch {
      return json({ error: "Could not reach the AI provider. Please try again later." }, 502);
    }
  }
};
