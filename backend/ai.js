// Calls the Python AI service; falls back to safe defaults if it is down.
const URL_ = process.env.AI_URL || "http://localhost:8000";
const call = async (path, body, fallback) => {
  try {
    const r = await fetch(URL_ + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error("ai");
    return await r.json();
  } catch { return fallback; }
};
export const categorize = (text) => call("/categorize", { text }, { category: "General", priority: "Medium", keywords: [] });
export const duplicates = (text, existing) => call("/duplicates", { text, existing }, { match: null });
export const match = (category) => call("/match", { category }, { department: "Computer Science", score: 60 });
