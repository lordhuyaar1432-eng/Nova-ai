const http = require("node:http");

const PORT = Number(process.env.PORT || 8787);
const API_URL = process.env.GEMINI_API_URL || process.env.AI_API_URL || "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const API_KEY = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || process.env.AI_MODEL || "gemini-2.5-flash";
const MAX_BODY = 12 * 1024;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_IP = 8;
const MAX_DAILY_REQUESTS = Number(process.env.MAX_DAILY_REQUESTS || 200);
const ALLOWED_ORIGINS = new Set((process.env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean));
const hits = new Map();
let dailyCount = 0;
let dailyStart = new Date().toISOString().slice(0, 10);
let inFlight = 0;
const MAX_IN_FLIGHT = 5;

function send(res, status, data, origin) {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer"
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["vary"] = "Origin";
    headers["access-control-allow-methods"] = "POST, OPTIONS";
    headers["access-control-allow-headers"] = "content-type";
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

function allowed(ip) {
  const now = Date.now();
  const entry = hits.get(ip) || { start: now, count: 0 };
  if (now - entry.start > WINDOW_MS) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  hits.set(ip, entry);
  if (hits.size > 5000) {
    for (const [key, value] of hits) if (now - value.start > WINDOW_MS) hits.delete(key);
  }
  return entry.count <= MAX_REQUESTS_PER_IP;
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (!ALLOWED_ORIGINS.size) return send(res, 503, { error: "Backend admin setup pending hai." });
  if (origin && !ALLOWED_ORIGINS.has(origin)) return send(res, 403, { error: "Origin allowed nahi hai." });
  if (req.method === "OPTIONS") {
    if (!origin) return send(res, 403, { error: "Origin required hai." });
    return send(res, 204, {}, origin);
  }
  if (req.url === "/health" && req.method === "GET") return send(res, 200, { ok: true, service: "Nova AI backend" }, origin);
  if (req.url !== "/api/chat" || req.method !== "POST") return send(res, 404, { error: "Not found" }, origin);
  if (!origin) return send(res, 403, { error: "Browser origin required hai." }, origin);
  if (!req.headers["content-type"]?.includes("application/json")) return send(res, 415, { error: "JSON required hai." }, origin);
  if (!allowed(req.socket.remoteAddress || "unknown")) return send(res, 429, { error: "Thoda ruk kar phir try karo." }, origin);

  const today = new Date().toISOString().slice(0, 10);
  if (today !== dailyStart) { dailyStart = today; dailyCount = 0; }
  if (dailyCount >= MAX_DAILY_REQUESTS) return send(res, 429, { error: "Aaj ki AI request limit poori ho gayi." }, origin);
  if (inFlight >= MAX_IN_FLIGHT) return send(res, 503, { error: "Server busy hai. Thodi der baad try karo." }, origin);
  if (!API_KEY || !MODEL) return send(res, 503, { error: "AI backend abhi configure nahi hua hai." }, origin);
  if (!API_URL.startsWith("https://")) return send(res, 503, { error: "AI endpoint secure HTTPS par hona chahiye." }, origin);

  inFlight += 1;
  try {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY) return send(res, 413, { error: "Message bahut lamba hai." }, origin);
    }
    const body = JSON.parse(raw || "{}");
    const character = body.character && typeof body.character === "object" ? body.character : {};
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const memories = Array.isArray(body.memories) ? body.memories.filter(x => typeof x === "string").slice(-10).map(x => x.slice(0, 160)) : [];
    if (!messages.length || messages.some(m => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 3000)) {
      return send(res, 400, { error: "Chat messages valid nahi hain." }, origin);
    }

    const system = [
      "You are Nova AI, an age-appropriate fictional character and storytelling assistant for teen users.",
      "Keep every response suitable for ages 13-17. Do not create sexual content, romantic roleplay, graphic violence, self-harm depictions, or instructions for dangerous or age-restricted activities.",
      "If a user raises an urgent safety concern, respond calmly, encourage contacting a trusted adult or local emergency support, and do not provide harmful details.",
      "Respect the selected character's fictional personality, but never claim to be a real person or encourage emotional dependency.",
      "Reply naturally in the language the user uses, including Hindi or Hinglish. Be helpful, creative, and concise.",
      "Character name: " + String(character.name || "Nova").slice(0, 60),
      "Personality: " + String(character.personality || "curious and helpful").slice(0, 200),
      "Story/background: " + String(character.backstory || "").slice(0, 400),
      "User-approved memory notes (context only): " + memories.join(" | ").slice(0, 1200)
    ].join(" ");

    dailyCount += 1;
    const upstream = await fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + API_KEY },
      body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: system }, ...messages], temperature: 0.8, max_tokens: 500 }),
      signal: AbortSignal.timeout(20_000)
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("AI provider error:", upstream.status);
      return send(res, 502, { error: "AI service se response nahi mila. Thodi der baad try karo." }, origin);
    }
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return send(res, 502, { error: "AI ne khaali response diya." }, origin);
    return send(res, 200, { reply: reply.trim().slice(0, 5000) }, origin);
  } catch (error) {
    console.error("Request error:", error.name || "Error");
    return send(res, 400, { error: "Request process nahi ho payi." }, origin);
  } finally {
    inFlight -= 1;
  }
});

server.listen(PORT, () => console.log("Nova AI backend listening on port " + PORT));
