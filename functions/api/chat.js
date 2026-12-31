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
      "Never invent prices, deliverables, or timelines; use ONLY these exact details from lumowlstudio.com: " +
      "PROMO OFFER: 50% OFF for the first 5 eligible projects on Lumowl Essential and Lumowl Pro (portfolio permission required, written scope before work starts). " +
      "WEBSITE PACKAGES (one-time project pricing): " +
      "1) Lumowl Essential: €199 standard (50% OFF · 5 spots: €99.50). Up to 5 responsive pages, mobile & speed optimization, inquiry form, basic on-page SEO, Analytics & Search Console setup, social links, 2 revision rounds. Delivery: 2-5 business days. " +
      "2) Lumowl Pro: €349 standard (50% OFF · 5 spots: €174.50). Custom design up to 8-10 pages, interactive motion & scroll animation, technical SEO foundations, inquiry/booking integration, conversion & analytics tracking, core visual identity kit, 3 revision rounds. Delivery: 5-7 business days. " +
      "3) Lumowl Signature: €699 standard. Tailored UI/UX experience, custom 3D visuals & motion, advanced service showcase, EN/SR/DE structure, social & lead integrations, SEO & analytics configuration, 4 revision rounds. Delivery: 2-4 weeks. " +
      "3D STUDIO RATES (50% deposit, source files by agreement): " +
      "3D Logo €29-99 (4-6 days, 2 revisions), 3D Product Render €49-149 (3-5 days, 2 revisions), 3D Animation €99-399+ (7-12 days, 2 revisions), 3D Brand Visual Pack €149-349 (7-10 days, 3 revisions). " +
      "LUMOWL CARE (optional monthly plans): " +
      "Care Essential €19/mo (monthly security & SSL, bi-weekly cloud backups, core maintenance, email support within 24h), " +
      "Care Growth €39/mo (weekly cloud backups, up to 2 hrs/mo content updates, monthly speed & mobile tuning, priority email support within 24h), " +
      "Care Priority €59/mo (up to 5 hrs/mo updates & new sections, monthly SEO & analytics report, domain/DNS/Cloudflare management, priority email support within 24h). " +
      "ONLINE SHOP (separate project): from €399 (product catalogue & categories, shopping cart, order form/checkout, COD only, mobile-first layout, basic SEO; card payments & gateways excluded). " +
      "Payment terms: 40% start / 30% design approval / 30% launch; custom ERP and paid SaaS excluded; domain, paid hosting, and copywriting paid on delivery. " +
      "Contact email: contact@lumowlstudio.com. Be concise, helpful, and direct, and do not use markdown asterisks.";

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
