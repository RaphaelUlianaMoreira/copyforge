import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Free, famous models from different brands (served via OpenRouter free tier).
 * If one is retired, swap the id here — the UI keys stay the same.
 */
const MODELS: Record<string, { id: string; label: string }> = {
  llama: { id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B (Meta)" },
  gemini: { id: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash (Google)" },
  mistral: { id: "mistralai/mistral-small-3.2-24b-instruct:free", label: "Mistral Small 3.2 (Mistral)" },
};

type Body = {
  product?: string;
  features?: string;
  audience?: string;
  tone?: string;
  language?: "pt" | "en";
  model?: keyof typeof MODELS;
};

function buildPrompt(b: Required<Pick<Body, "product" | "features" | "audience" | "tone" | "language">>) {
  const lang = b.language === "en" ? "English" : "Brazilian Portuguese";
  return `You are an expert e-commerce copywriter and conversion specialist.
Write high-converting marketing copy for the product below, in ${lang}.

Product name: ${b.product}
Key features / details: ${b.features || "(infer sensible ones from the product name)"}
Target audience: ${b.audience || "(general online shoppers)"}
Tone of voice: ${b.tone}

Return ONLY a valid JSON object (no markdown, no backticks) with exactly these keys:
{
  "description": "a persuasive product description, 2 short paragraphs, benefit-driven",
  "seoTitle": "an SEO page title, max 60 characters",
  "seoDescription": "an SEO meta description, max 155 characters",
  "social": "a short, punchy social media caption with 2-3 relevant hashtags"
}`;
}

function demoPayload(b: Body) {
  const name = b.product || "Produto";
  const pt = b.language !== "en";
  return {
    demo: true,
    model: "demo",
    description: pt
      ? `${name} foi pensado para quem busca qualidade sem abrir mão de estilo. Cada detalhe foi cuidadosamente selecionado para entregar uma experiência marcante do primeiro contato ao uso diário.\n\nMais do que um produto, ${name} é uma escolha de quem valoriza o melhor. Garanta o seu e sinta a diferença.`
      : `${name} was crafted for those who want quality without compromising on style. Every detail was carefully chosen to deliver a memorable experience from the first touch to everyday use.\n\nMore than a product, ${name} is a statement. Get yours and feel the difference.`,
    seoTitle: pt ? `${name} | Qualidade e Estilo` : `${name} | Quality & Style`,
    seoDescription: pt
      ? `Descubra ${name}: design premium, qualidade superior e entrega rápida. Garanta o seu hoje.`
      : `Discover ${name}: premium design, superior quality, and fast delivery. Get yours today.`,
    social: pt
      ? `✨ Conheça o ${name} — feito pra te surpreender. #novidade #${name.replace(/\s+/g, "").toLowerCase()} #lançamento`
      : `✨ Meet ${name} — made to impress. #new #${name.replace(/\s+/g, "").toLowerCase()} #launch`,
  };
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const product = (body.product || "").trim();
  if (!product) {
    return NextResponse.json({ error: "Product name is required." }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  // No key configured → graceful demo mode so the deployed site always works.
  if (!apiKey) {
    return NextResponse.json(demoPayload(body));
  }

  const modelKey = (body.model && MODELS[body.model] ? body.model : "llama") as keyof typeof MODELS;
  const model = MODELS[modelKey].id;

  const prompt = buildPrompt({
    product,
    features: body.features || "",
    audience: body.audience || "",
    tone: body.tone || (body.language === "en" ? "professional and friendly" : "profissional e amigável"),
    language: body.language === "en" ? "en" : "pt",
  });

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://copyforge.vercel.app",
        "X-Title": "CopyForge",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 900,
      }),
    });

    if (!res.ok) {
      const txt = await res.text();
      return NextResponse.json(
        { error: `Model provider error (${res.status}). Try another model.`, detail: txt.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";

    const parsed = safeParseJson(content);
    if (!parsed) {
      // Model didn't return clean JSON — surface the raw text as the description.
      return NextResponse.json({
        model: MODELS[modelKey].label,
        description: content.trim() || "No content returned.",
        seoTitle: "",
        seoDescription: "",
        social: "",
      });
    }

    return NextResponse.json({ model: MODELS[modelKey].label, ...parsed });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to reach the model provider.", detail: String(err).slice(0, 200) },
      { status: 502 }
    );
  }
}

function safeParseJson(text: string): Record<string, unknown> | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    // Try to extract the first {...} block.
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
