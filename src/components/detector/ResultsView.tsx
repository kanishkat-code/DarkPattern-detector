import { useState } from "react";
import { Info, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { boxToStyle, formatMoney, type AnalysisResult } from "@/lib/analysis";

type Props = {
  imageUrl: string;
  result: AnalysisResult;
  notice: string | null;
  onReset: () => void;
};

export function ResultsView({ imageUrl, result, notice, onReset }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hovered ?? pinned;
  const money = (amount: number) => formatMoney(amount, result.currency);
  const patterns = result.patterns_found;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-destructive">Scan complete</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {patterns.length} dark {patterns.length === 1 ? "pattern" : "patterns"} found
          </h1>
          {result.risk_score ? (
            <p className="mt-2 inline-flex rounded-full bg-danger-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-destructive">
              Risk: {result.risk_score}
            </p>
          ) : null}
        </div>
        <Button onClick={onReset} size="lg" className="shrink-0">
          <RotateCcw aria-hidden="true" />
          Scan Another Screenshot
        </Button>
      </div>

      {notice ? (
        <p className="mb-6 flex items-start gap-2 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </p>
      ) : null}

      <section aria-label="True cost calculator" className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-muted p-5">
            <p className="text-sm font-medium text-muted-foreground">Advertised Price</p>
            <p className="mt-2 font-mono text-3xl font-medium tracking-tight sm:text-4xl">
              {money(result.advertised_price)}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-destructive/30 bg-danger-soft p-5">
            <p className="text-sm font-medium text-muted-foreground">True Total Price</p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-destructive sm:text-4xl">
              {money(result.true_total_price)}
            </p>
          </div>
          <div className="rounded-2xl bg-muted p-5">
            <p className="text-sm font-medium text-muted-foreground">Hidden Extra Cost</p>
            <p className="mt-2">
              <span className="inline-flex rounded-full bg-destructive px-4 py-1 font-mono text-2xl font-bold tracking-tight text-destructive-foreground sm:text-3xl">
                +{money(result.hidden_extra_cost)}
              </span>
            </p>
          </div>
        </div>
        {result.summary ? <p className="mt-4 px-1 text-base text-foreground/80">{result.summary}</p> : null}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-label="Annotated screenshot" className="lg:sticky lg:top-6 lg:self-start">
          <h2 className="mb-3 font-display text-lg font-semibold">Annotated Screenshot</h2>
          <div className="rounded-3xl border border-border bg-card p-3 shadow-soft">
            <div className="relative overflow-hidden rounded-2xl" data-testid="annotated-screenshot">
              <img src={imageUrl} alt="Screenshot that was scanned" className="block h-auto w-full" />
              {patterns.map((pattern, index) => {
                const isActive = active === index;
                return (
                  <button
                    key={index}
                    type="button"
                    data-testid={`pattern-box-${index}`}
                    data-active={isActive}
                    aria-label={`Highlight ${index + 1}: ${pattern.type}`}
                    style={boxToStyle(pattern.box_2d)}
                    onMouseEnter={() => setHovered(index)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => setPinned(pinned === index ? null : index)}
                    className={cn(
                      "absolute rounded-md border-2 border-destructive transition-all duration-200",
                      isActive
                        ? "z-10 bg-destructive/40 ring-4 ring-destructive/40 shadow-lg"
                        : "bg-destructive/20",
                      active !== null && !isActive && "opacity-40",
                    )}
                  >
                    <span className="absolute -left-0.5 -top-0.5 flex size-5 items-center justify-center rounded-br-md rounded-tl-md bg-destructive font-mono text-[11px] font-bold text-destructive-foreground">
                      {index + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section aria-label="Escape hatches">
          <h2 className="mb-3 font-display text-lg font-semibold">Escape Hatches</h2>
          {patterns.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card p-6 text-muted-foreground">
              No deceptive tricks were spotted in this screenshot.
            </p>
          ) : (
            <ol className="space-y-4">
              {patterns.map((pattern, index) => {
                const isActive = active === index;
                return (
                  <li key={index}>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-pressed={pinned === index}
                      data-testid={`pattern-card-${index}`}
                      onMouseEnter={() => setHovered(index)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(index)}
                      onBlur={() => setHovered(null)}
                      onClick={() => setPinned(pinned === index ? null : index)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setPinned(pinned === index ? null : index);
                        }
                      }}
                      className={cn(
                        "cursor-pointer rounded-2xl border bg-card p-5 shadow-soft outline-hidden transition-all duration-200",
                        isActive
                          ? "border-destructive ring-4 ring-destructive/15"
                          : "border-border hover:border-destructive/50",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-destructive font-mono text-xs font-bold text-destructive-foreground">
                          {index + 1}
                        </span>
                        <span className="rounded-full bg-danger-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-destructive">
                          {pattern.type}
                        </span>
                      </div>
                      {pattern.element_text ? (
                        <p className="mt-3 border-l-2 border-border pl-3 font-mono text-sm text-foreground/80">
                          “{pattern.element_text}”
                        </p>
                      ) : null}
                      <p className="mt-3 text-sm leading-relaxed text-foreground">{pattern.explanation}</p>
                      {pattern.how_to_avoid ? (
                        <div className="mt-4 flex items-start gap-2 rounded-xl border border-success/30 bg-success-soft p-3 text-sm text-success-foreground">
                          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                          <p>
                            <span className="font-semibold">How to avoid: </span>
                            {pattern.how_to_avoid}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
