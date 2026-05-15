import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Gauge } from "./Gauge";
import Pricing from "./Pricing";
import { applySynonyms, LANG_LABELS, PROMPTS, type Lang } from "@/lib/synonyms";
import { scoreText } from "@/lib/gemini";
import { humanizeServer } from "@/lib/humanize.functions";
import { diffWords } from "@/lib/diff";
import { DAILY_LIMIT, consume, remaining } from "@/lib/credits";
import {
  Sparkles,
  Copy,
  Check,
  Moon,
  Sun,
  History as HistoryIcon,
  Trash2,
  GitCompare,
  Loader2,
  Wand2,
  Zap,
  X,
} from "lucide-react";

type HistoryEntry = {
  id: string;
  lang: Lang;
  input: string;
  output: string;
  score: { human: number; ai: number };
  ts: number;
};

const HISTORY_KEY = "uah_history_v1";
const THEME_KEY = "uah_theme";

export default function Humanizer() {
  const [lang, setLang] = useState<Lang>("en");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [score, setScore] = useState({ human: 0, ai: 0 });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [compare, setCompare] = useState(false);
  const [credits, setCredits] = useState(DAILY_LIMIT);
  const [showLimit, setShowLimit] = useState(false);
  const humanizeFn = useServerFn(humanizeServer);

  // Load persisted state
  useEffect(() => {
    try {
      const h = localStorage.getItem(HISTORY_KEY);
      if (h) setHistory(JSON.parse(h));
      const t = (localStorage.getItem(THEME_KEY) as "light" | "dark") || "dark";
      setTheme(t);
      setCredits(remaining());
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const pushHistory = (entry: HistoryEntry) => {
    const next = [entry, ...history].slice(0, 5);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleHumanize = async () => {
    setError(null);
    if (!input.trim()) {
      setError("Please paste some text first.");
      return;
    }
    if (remaining() <= 0) {
      setCredits(0);
      setShowLimit(true);
      return;
    }
    setLoading(true);
    try {
      const { text: pre, replacements } = applySynonyms(input, lang);
      const res = await humanizeFn({ data: { prompt: PROMPTS[lang], text: pre } });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const left = consume();
      setCredits(left);
      toast.success("−1 credit used", { description: `${left}/${DAILY_LIMIT} left today` });
      const polished = res.text;
      setOutput(polished);
      const s = scoreText(polished);
      const human = Math.min(99, s.human + Math.min(8, replacements * 2));
      const finalScore = { human, ai: 100 - human };
      setScore(finalScore);
      pushHistory({
        id: crypto.randomUUID(),
        lang,
        input,
        output: polished,
        score: finalScore,
        ts: Date.now(),
      });
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const loadEntry = (e: HistoryEntry) => {
    setLang(e.lang);
    setInput(e.input);
    setOutput(e.output);
    setScore(e.score);
  };

  const diff = useMemo(() => diffWords(input, output), [input, output]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight">
                Universal AI Humanizer
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Uzbek · Русский · English
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
                credits === 0
                  ? "border-destructive/50 bg-destructive/10 text-destructive"
                  : "border-accent/40 bg-accent/10 text-accent-foreground"
              }`}
              title="Daily credits reset every 24h"
            >
              <Zap className="h-3.5 w-3.5 text-accent" />
              Credits: {credits}/{DAILY_LIMIT} left
            </div>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-secondary"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-6">
          {/* Language tabs + actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-xl border border-border bg-card p-1">
              {(Object.keys(LANG_LABELS) as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                    lang === l
                      ? "bg-primary text-primary-foreground shadow"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {LANG_LABELS[l]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCompare((c) => !c)}
                disabled={!output}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition disabled:opacity-40 ${
                  compare
                    ? "border-accent bg-accent/15 text-accent-foreground"
                    : "border-border bg-card hover:bg-secondary"
                }`}
              >
                <GitCompare className="h-4 w-4" />
                Compare
              </button>
              <button
                onClick={handleHumanize}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4" />
                )}
                Humanize
              </button>
            </div>
          </div>

          {/* Editor split */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Input" subtitle={`${input.split(/\s+/).filter(Boolean).length} words`}>
              {compare && output ? (
                <div className="h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm leading-relaxed sm:h-96">
                  {diff.left.map((p, i) =>
                    p.type === "del" ? (
                      <span
                        key={i}
                        className="rounded bg-destructive/20 text-destructive line-through decoration-destructive/60"
                      >
                        {p.text}
                      </span>
                    ) : (
                      <span key={i}>{p.text}</span>
                    ),
                  )}
                </div>
              ) : (
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your AI-generated text here…"
                  className="h-72 w-full resize-none rounded-lg border border-border bg-background p-4 text-sm leading-relaxed outline-none ring-ring/40 focus:ring-2 sm:h-96"
                />
              )}
            </Panel>

            <Panel
              title="Humanized Output"
              subtitle={`${output.split(/\s+/).filter(Boolean).length} words`}
              action={
                <button
                  onClick={copyOutput}
                  disabled={!output}
                  className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-40"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              }
            >
              <div className="h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm leading-relaxed sm:h-96">
                {compare && output ? (
                  diff.right.map((p, i) =>
                    p.type === "add" ? (
                      <span
                        key={i}
                        className="rounded bg-accent/25 px-0.5 text-accent-foreground"
                      >
                        {p.text}
                      </span>
                    ) : (
                      <span key={i}>{p.text}</span>
                    ),
                  )
                ) : output ? (
                  output
                ) : (
                  <span className="text-muted-foreground">
                    Your humanized text will appear here.
                  </span>
                )}
              </div>
            </Panel>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Gauges */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Detection Analysis
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6">
              <Gauge value={score.human} label="Human Score" color="primary" />
              <Gauge value={score.ai} label="AI Probability" color="destructive" />
            </div>
          </div>
        </div>

        {/* History sidebar */}
        <aside className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:h-fit">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HistoryIcon className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold">History</h2>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-muted-foreground hover:text-destructive"
                aria-label="Clear history"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Last 5 humanized texts will appear here.
            </p>
          ) : (
            <ul className="space-y-2">
              {history.map((h) => (
                <li key={h.id}>
                  <button
                    onClick={() => loadEntry(h)}
                    className="w-full rounded-lg border border-border bg-background p-3 text-left transition hover:border-accent"
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
                      <span>{LANG_LABELS[h.lang]}</span>
                      <span className="text-accent">{h.score.human}% human</span>
                    </div>
                    <p className="line-clamp-2 text-xs text-foreground">{h.output}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </main>

      <Pricing />

      <footer className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-muted-foreground sm:px-6">
        Powered by Lovable AI · Gemini 3 Flash
      </footer>

      {showLimit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowLimit(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Kunlik limit tugadi!</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Cheksiz foydalanish uchun Pro rejasiga o'ting.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                onClick={() => {
                  setShowLimit(false);
                  document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex-1 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90"
              >
                Pro-ga o'tish
              </button>
              <button
                onClick={() => setShowLimit(false)}
                className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium hover:bg-secondary"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && (
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
