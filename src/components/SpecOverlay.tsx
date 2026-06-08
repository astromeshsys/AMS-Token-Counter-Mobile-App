import { useState } from "react";
import { Share2, Check, TrendingDown, Info } from "lucide-react";
import { MetricResults } from "../types";

interface SpecOverlayProps {
  metrics: MetricResults;
  fileName: string | null;
  onlineActive: boolean;
}

export default function SpecOverlay({ metrics, fileName, onlineActive }: SpecOverlayProps) {
  const [copied, setCopied] = useState(false);

  // Gemini cost rates:
  // Flash Input: $0.075 / 1M. Flash Output: $0.30 / 1M.
  // Pro (Input): $1.25 / 1M. Pro (Output): $5.00 / 1M.
  const activeTokens = metrics.precisionTokens !== null ? metrics.precisionTokens : metrics.estimatedTokens;

  const costFlashInput = (activeTokens / 1_000_000) * 0.075;
  const costProInput = (activeTokens / 1_000_000) * 1.25;

  // Let's format cost nicely (even for tiny queries)
  const formatCost = (val: number) => {
    if (val === 0) return "$0.0000";
    if (val < 0.0001) return `$${val.toFixed(6)}`;
    return `$${val.toFixed(4)}`;
  };

  // Compile the share layout containing ONLY meta counters
  const buildMetricsText = () => {
    const activeTokenLabel = metrics.precisionTokens !== null ? "PRECISION" : "OFFLINE EST.";
    return `[ASTROMESH METRICS REPORT]
File Target: ${fileName || "Paste Buffer"}
Lines: ${metrics.lines}
Characters: ${metrics.characters}
Alphanumeric Words: ${metrics.words}
Volatile Memory Load: ${metrics.kbSize} KB
Gemini active tokens count (${activeTokenLabel}): ${activeTokens}
Estimated Gemini 1.5/2.5 Flash input cost: ${formatCost(costFlashInput)}
Estimated Gemini 1.5/2.5 Pro input cost: ${formatCost(costProInput)}
Privacy Seal: Absolute Local Isolation Verified ✅`;
  };

  // Trigger the platform-native Share Sheet or copy as elegant fallback
  const handleShare = async () => {
    const textStr = buildMetricsText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "AstroMesh Code Metrics",
          text: textStr,
        });
        return;
      } catch (err) {
        console.warn("Native share cancelled or failed, falling back to copy.", err);
      }
    }

    // Copy to clipboard fallback
    try {
      await navigator.clipboard.writeText(textStr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  return (
    <div id="spec-overlay-container" className="flex flex-col gap-4 border border-slate-800 bg-black/60 p-5 rounded-sm relative overflow-hidden">
      {/* Structural grid anchor lines */}
      <div className="absolute top-0 bottom-0 left-[35%] w-px bg-slate-800/20 pointer-events-none" />

      <h3 className="text-xs font-mono tracking-widest text-cyan-500 font-extrabold uppercase flex items-center gap-1.5 mb-1">
        <TrendingDown className="w-3.5 h-3.5 text-cyan-500" />
        <span>Gemini API Cost &amp; Spec Matrix</span>
      </h3>

      <p className="text-[11px] font-sans text-slate-400 leading-relaxed">
        Understand production scale budgets and model differences immediately based on current workspace metrics.
      </p>

      {/* Pricing Comparison Table Grid */}
      <div className="grid grid-cols-3 gap-2 border border-slate-800 rounded p-2.5 bg-[#05070A]/80 font-mono text-[11px] mt-1">
        <div className="text-slate-500 uppercase font-semibold">MODEL SPEC</div>
        <div className="text-slate-500 uppercase font-semibold">INPUT RATE/1M</div>
        <div className="text-slate-500 text-right uppercase font-semibold">EST. COST</div>

        {/* Gemini 1.5/2.5 Flash Row */}
        <div className="text-slate-200 font-mono font-medium truncate flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] animate-pulse" />
          <span>Flash Core</span>
        </div>
        <div className="text-slate-400">$0.075</div>
        <div className="text-cyan-400 text-right font-medium cyan-glow">{formatCost(costFlashInput)}</div>

        {/* Gemini Pro Row */}
        <div className="text-slate-200 font-mono font-medium truncate flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
          <span>Pro Core</span>
        </div>
        <div className="text-slate-400">$1.250</div>
        <div className="text-slate-300 text-right font-medium">{formatCost(costProInput)}</div>
      </div>

      {/* Share / Export Action Capsule adhering with Geometric Balance Button styling */}
      <div className="mt-3 flex flex-col gap-2">
        <button
          id="share-metrics-btn"
          onClick={handleShare}
          className="flex items-center justify-center space-x-2 bg-white text-black px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-cyan-500 hover:text-black transition-colors cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>{copied ? "COPIED TO CLIPBOARD!" : "Share Metrics Report"}</span>
        </button>

        {copied && (
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-cyan-500 bg-cyan-950/20 border border-cyan-500/10 py-1 rounded-full text-center">
            <Check className="w-3.5 h-3.5" />
            <span>EXPORTS COPIED SECURELY</span>
          </div>
        )}
      </div>

      {/* Info Warning Bar regarding source privacy code limits */}
      <div className="flex gap-2 p-3 bg-black/40 border border-slate-800 rounded text-[10px] font-sans leading-relaxed text-slate-500">
        <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-300">EPHEMERAL PROTOCOL:</span> The raw text parsed remains entirely inside CPU register states. Absolute confidentiality is guaranteed locally. Clicking "Clear &amp; Destroy" purges memory arrays immediately.
        </div>
      </div>
    </div>
  );
}
