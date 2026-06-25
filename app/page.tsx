"use client";

import { useState } from "react";

type Result = {
  demo?: boolean;
  model?: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  social?: string;
  error?: string;
};

const MODELS = [
  { key: "llama", label: "Llama 3.3", brand: "Meta" },
  { key: "gemini", label: "Gemini 2.0", brand: "Google" },
  { key: "mistral", label: "Mistral Small", brand: "Mistral" },
] as const;

const TONES_PT = ["Profissional", "Amigável", "Luxuoso", "Divertido", "Persuasivo"];
const TONES_EN = ["Professional", "Friendly", "Luxury", "Playful", "Persuasive"];

export default function Home() {
  const [product, setProduct] = useState("");
  const [features, setFeatures] = useState("");
  const [audience, setAudience] = useState("");
  const [language, setLanguage] = useState<"pt" | "en">("pt");
  const [tone, setTone] = useState(TONES_PT[0]);
  const [model, setModel] = useState<(typeof MODELS)[number]["key"]>("llama");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const tones = language === "pt" ? TONES_PT : TONES_EN;

  function switchLanguage(lang: "pt" | "en") {
    setLanguage(lang);
    setTone(lang === "pt" ? TONES_PT[0] : TONES_EN[0]);
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!product.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, features, audience, tone, language, model }),
      });
      const data: Result = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Something went wrong. Try again.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header */}
      <header className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl btn-grad text-xl font-black text-white">
            C
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Copy<span className="gradient-text">Forge</span>
            </h1>
            <p className="text-xs text-white/50">AI E-commerce Copy Generator</p>
          </div>
        </div>
        <a
          href="https://mypotifolio.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="glass rounded-full px-4 py-2 text-sm text-white/80 transition hover:text-white"
        >
          Built by <span className="gradient-text font-semibold">Raphael Moreira</span> ↗
        </a>
      </header>

      {/* Hero */}
      <section className="mb-10 max-w-2xl">
        <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">
          Turn any product into <span className="gradient-text">copy that sells</span>
        </h2>
        <p className="mt-3 text-base text-white/60">
          Generate a product description, SEO meta tags and a social caption in seconds —
          powered by free AI models from Meta, Google and Mistral.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <form onSubmit={handleGenerate} className="glass rounded-3xl p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-2">
            <span className="text-sm font-semibold text-white/80">Output language</span>
            <div className="ml-auto flex rounded-full bg-white/5 p-1">
              {(["pt", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLanguage(l)}
                  className={`rounded-full px-3 py-1 text-sm font-semibold transition ${
                    language === l ? "btn-grad text-white" : "text-white/60 hover:text-white"
                  }`}
                  aria-pressed={language === l}
                >
                  {l === "pt" ? "🇧🇷 PT" : "🇺🇸 EN"}
                </button>
              ))}
            </div>
          </div>

          <Field label="Product name" required>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder={language === "pt" ? "Ex: Perfume Árabe Oud Royal 100ml" : "e.g. Oud Royal Arabic Perfume 100ml"}
              className="field"
              required
            />
          </Field>

          <Field label={language === "pt" ? "Características / detalhes" : "Key features / details"}>
            <textarea
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              rows={3}
              placeholder={
                language === "pt"
                  ? "Ex: notas amadeiradas, longa fixação, frasco premium, importado"
                  : "e.g. woody notes, long lasting, premium bottle, imported"
              }
              className="field resize-none"
            />
          </Field>

          <Field label={language === "pt" ? "Público-alvo" : "Target audience"}>
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder={language === "pt" ? "Ex: homens 25-45 que valorizam exclusividade" : "e.g. men 25-45 who value exclusivity"}
              className="field"
            />
          </Field>

          <div className="mb-5">
            <span className="mb-2 block text-sm font-semibold text-white/80">
              {language === "pt" ? "Tom de voz" : "Tone of voice"}
            </span>
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                    tone === t
                      ? "border-violet-400/60 bg-violet-400/15 text-white"
                      : "border-white/10 bg-white/5 text-white/60 hover:text-white"
                  }`}
                  aria-pressed={tone === t}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <span className="mb-2 block text-sm font-semibold text-white/80">
              {language === "pt" ? "Modelo de IA" : "AI model"}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {MODELS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setModel(m.key)}
                  className={`rounded-2xl border px-2 py-3 text-center transition ${
                    model === m.key
                      ? "border-sky-400/60 bg-sky-400/10"
                      : "border-white/10 bg-white/5 hover:border-white/25"
                  }`}
                  aria-pressed={model === m.key}
                >
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="block text-[11px] text-white/45">{m.brand}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !product.trim()}
            className="btn-grad flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-bold text-white"
          >
            {loading ? (
              <>
                <Spinner /> {language === "pt" ? "Gerando..." : "Generating..."}
              </>
            ) : (
              <>✨ {language === "pt" ? "Gerar copy" : "Generate copy"}</>
            )}
          </button>
        </form>

        {/* Results */}
        <section aria-live="polite" className="flex flex-col gap-4">
          {error && (
            <div className="glass rounded-3xl border-red-400/30 bg-red-500/10 p-6 text-sm text-red-200">
              {error}
            </div>
          )}

          {!result && !error && (
            <div className="glass flex min-h-[300px] flex-col items-center justify-center rounded-3xl p-8 text-center">
              <div className="mb-3 text-4xl">🪄</div>
              <p className="text-white/60">
                {language === "pt"
                  ? "Preencha os campos e gere sua copy. Os resultados aparecem aqui."
                  : "Fill in the fields and generate. Your copy will appear here."}
              </p>
            </div>
          )}

          {result && (
            <>
              {result.demo && (
                <div className="glass rounded-2xl border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                  {language === "pt"
                    ? "Modo demonstração (exemplo). Adicione a chave OPENROUTER_API_KEY para gerar com IA real."
                    : "Demo mode (sample). Add OPENROUTER_API_KEY to generate with real AI."}
                </div>
              )}
              {result.model && !result.demo && (
                <p className="text-xs text-white/40">
                  {language === "pt" ? "Gerado por" : "Generated by"}{" "}
                  <span className="text-white/70">{result.model}</span>
                </p>
              )}
              {result.description && (
                <ResultCard
                  title={language === "pt" ? "Descrição do produto" : "Product description"}
                  value={result.description}
                />
              )}
              {result.seoTitle && (
                <ResultCard title="SEO Title" value={result.seoTitle} hint={`${result.seoTitle.length} / 60`} />
              )}
              {result.seoDescription && (
                <ResultCard
                  title="SEO Meta Description"
                  value={result.seoDescription}
                  hint={`${result.seoDescription.length} / 155`}
                />
              )}
              {result.social && (
                <ResultCard title={language === "pt" ? "Legenda para redes" : "Social caption"} value={result.social} />
              )}
            </>
          )}
        </section>
      </div>

      <footer className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-white/40">
        CopyForge · Demo project by{" "}
        <a href="https://mypotifolio.vercel.app" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white">
          Raphael Moreira
        </a>{" "}
        · Next.js · OpenRouter
      </footer>

      <style>{`
        .field {
          width: 100%;
          border-radius: 0.9rem;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04);
          padding: 0.85rem 1rem;
          font-size: 0.95rem;
          color: #ededf2;
          outline: none;
          transition: border-color .2s ease, box-shadow .2s ease;
        }
        .field::placeholder { color: rgba(255,255,255,0.3); }
        .field:focus {
          border-color: rgba(167,139,250,0.6);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
        }
      `}</style>
    </main>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="mb-5 block">
      <span className="mb-2 block text-sm font-semibold text-white/80">
        {label} {required && <span className="text-violet-400">*</span>}
      </span>
      {children}
    </label>
  );
}

function ResultCard({ title, value, hint }: { title: string; value: string; hint?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-white/55">{title}</h3>
        <div className="flex items-center gap-3">
          {hint && <span className="text-[11px] text-white/35">{hint}</span>}
          <button
            type="button"
            onClick={copy}
            className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
      </div>
      <p className="whitespace-pre-wrap text-[0.95rem] leading-relaxed text-white/85">{value}</p>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="spinner h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
