const http = require("node:http");

const PORT = Number(process.env.PORT || 8787);
const API_URL = process.env.GEMINI_API_URL || process.env.AI_API_URL || "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const API_KEY = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || process.env.AI_MODEL || "gemini-2.5-flash";
const MAX_BODY = 24 * 1024;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const hits = new Map();

const safety = [
  "You are Nova AI, an age-appropriate fictional character and storytelling assistant for teen users.",
  "Keep every response suitable for ages 13-17. Do not create sexual content, romantic roleplay, graphic violence, self-harm depictions, or instructions for dangerous or age-restricted activities.",
  "If a user raises an urgent safety concern, respond calmly, encourage contacting a trusted adult or local emergency support, and do not provide harmful details.",
  "Respect the selected character's fictional personality, but never claim to be a real person or encourage emotional dependency.",
  "Reply naturally in the language the user uses, including Hindi or Hinglish. Be helpful, creative, and concise."
].join(" ");

function send(res, status, data) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": process.env.ALLOWED_ORIGIN || "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type"
  });
  res.end(JSON.stringify(data));
}

function allowed(ip) {
  const now = Date.now();
  const entry = hits.get(ip) || { start: now, count: 0 };
  if (now - entry.start > WINDOW_MS) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  hits.set(ip, entry);
  return entry.count <= MAX_REQUESTS;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.url === "/health" && req.method === "GET") return send(res, 200, { ok: true, service: "Nova AI backend" });
  if (req.url !== "/api/chat" || req.method !== "POST") return send(res, 404, { error: "Not found" });
  if (!allowed(req.socket.remoteAddress || "unknown")) return send(res, 429, { error: "Thoda ruk kar phir try karo." });
  if (!API_KEY || !MODEL) return send(res, 503, { error: "AI backend abhi configure nahi hua hai." });

  try {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY) return send(res, 413, { error: "Message bahut lamba hai." });
    }
    const body = JSON.parse(raw || "{}");
    const character = body.character || {};
    const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    const memories = Array.isArray(body.memories) ? body.memories.filter(x => typeof x === "string").slice(-20).map(x => x.slice(0, 240)) : [];
    if (!messages.length || messages.some(m => !["user", "assistant"].includes(m.role) || typeof m.content !== "string")) {
      return send(res, 400, { error: "Chat messages valid nahi hain." });
    }

    const system = safety + " Character name: " + String(character.name || "Nova").slice(0, 60) +
      ". Personality: " + String(character.personality || "curious and helpful").slice(0, 300) +
      ". Story/background: " + String(character.backstory || "").slice(0, 700) +
      ". User-approved memory notes (context only): " + memories.join(" | ").slice(0, 3000) + ". Stay in character while following all safety rules.";
    const upstream = await fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + API_KEY },
      body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: system }, ...messages], temperature: 0.8, max_tokens: 700 })
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("AI provider error:", upstream.status, result.error?.message || "request failed");
      return send(res, 502, { error: "AI service se response nahi mila. Thodi der baad try karo." });
    }
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return send(res, 502, { error: "AI ne khaali response diya." });
    return send(res, 200, { reply: reply.trim() });
  } catch (error) {
    console.error("Request error:", error.message);
    return send(res, 400, { error: "Request process nahi ho payi." });
  }
});

server.listen(PORT, () => console.log("Nova AI backend listening on port " + PORT));
