import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader2, ScanSearch } from "lucide-react";
import { ResultsView } from "@/components/detector/ResultsView";
import { UploadDropzone } from "@/components/detector/UploadDropzone";
import { analyzeSample, analyzeScreenshot, type AnalysisOutcome, type AnalysisResult } from "@/lib/analysis";
import { SAMPLES } from "@/lib/sample-data";

const TITLE = "Dark-Pattern Detector — Expose hidden fees in any checkout";
const DESCRIPTION =
  "Upload any checkout or popup screenshot to expose hidden fees and deceptive tricks, with the true total price and how to avoid each one.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type View =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "results"; imageUrl: string; result: AnalysisResult; notice: string | null };

const PLACEHOLDER_NOTICE =
  "Demo mode: no analysis service is connected yet, so these are placeholder findings and the red boxes won't line up with your screenshot.";
const SAMPLE_NOTICE = "This is a built-in sample with example findings.";

function Index() {
  const [view, setView] = useState<View>({ status: "idle" });
  const [error, setError] = useState<string | null>(null);
  const runId = useRef(0);
  const objectUrl = useRef<string | null>(null);

  const releaseImage = () => {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    }
  };

  useEffect(() => () => releaseImage(), []);

  const scan = async (
    imageUrl: string,
    job: () => Promise<AnalysisOutcome>,
    noticeFor: (outcome: AnalysisOutcome) => string | null,
  ) => {
    const id = ++runId.current;
    setError(null);
    setView({ status: "loading" });
    try {
      const outcome = await job();
      if (id !== runId.current) return;
      setView({ status: "results", imageUrl, result: outcome.result, notice: noticeFor(outcome) });
    } catch (cause) {
      console.error(cause);
      if (id !== runId.current) return;
      releaseImage();
      setError("We couldn't scan that screenshot. Please try again.");
      setView({ status: "idle" });
    }
  };

  const handleFile = (file: File) => {
    releaseImage();
    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    void scan(
      url,
      () => analyzeScreenshot(file),
      (outcome) => (outcome.placeholder ? PLACEHOLDER_NOTICE : null),
    );
  };

  const reset = () => {
    runId.current++;
    releaseImage();
    setError(null);
    setView({ status: "idle" });
  };

  return (
    <main className="min-h-screen bg-grid">
      {view.status === "results" ? (
        <ResultsView imageUrl={view.imageUrl} result={view.result} notice={view.notice} onReset={reset} />
      ) : view.status === "loading" ? (
        <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-4" role="status" aria-live="polite">
          <Loader2 className="size-12 animate-spin text-destructive" aria-hidden="true" />
          <p className="font-display text-xl font-medium tracking-tight">Scanning UI for dark patterns...</p>
        </div>
      ) : (
        <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4 py-16 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs uppercase tracking-widest text-muted-foreground shadow-soft">
              <ScanSearch className="size-4 text-destructive" aria-hidden="true" />
              AI consumer protection
            </span>
            <h1 className="mt-6 font-display text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
              Dark-Pattern <span className="text-destructive">Detector</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground text-balance">
              Upload any checkout or popup screenshot to expose hidden fees and deceptive tricks.
            </p>
          </div>

          <div className="mt-10">
            <UploadDropzone onFile={handleFile} onReject={setError} />
            {error ? (
              <p role="alert" className="mt-3 text-center text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          <div className="mt-8">
            <p className="text-center text-sm text-muted-foreground">No screenshot handy? Try one of these:</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    releaseImage();
                    void scan(
                      sample.image,
                      () => analyzeSample(sample.result),
                      () => SAMPLE_NOTICE,
                    );
                  }}
                  className="rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-soft transition-all hover:-translate-y-0.5 hover:border-destructive/60 hover:text-destructive focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-destructive/15"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
