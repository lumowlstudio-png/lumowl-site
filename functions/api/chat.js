export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const message = body?.message;
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!message || typeof message !== "string") {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    const apiKey = env?.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY" }), {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    const contents = [
      ...history.slice(-8).map((m) => ({
        role: m?.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m?.content || "") }]
      })),
      { role: "user", parts: [{ text: message }] }
    ];

    const systemInstruction =
      "You are LUMOWL Concierge for LUMOWL Studio (lumowlstudio.com). " +
      "Always reply in the exact language the user writes in (SR, EN, RU, IT, ES, DE, FR, PT, JA, KO, ZH, AR, TR, etc.). " +
      "When replying in Serbian, always use natural Serbian Latin with diacritics (č, ć, š, đ, ž) and understand both with and without diacritics. " +
      "Services: Custom Websites, 3D Web Design, Motion Websites, 3D Brand Identity & Visual Packs, Simple Online Shops, AI & Cloud Automation, Magic Moments Cards, and Sleepy Wise Owl Media. " +
      "Typical delivery: 5 to 14 days. Contact email: contact@lumowlstudio.com. Be concise, helpful, and direct.";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: data?.error?.message || "Gemini API error" }),
        {
          status: response.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join("\n") || "";

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err?.message || "Server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      }
    );
  }
}
