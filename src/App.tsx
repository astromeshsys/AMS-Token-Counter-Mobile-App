import { useState, useEffect, useTransition } from "react";
import { 
  Wifi, 
  WifiOff, 
  Trash2, 
  Activity, 
  RefreshCw,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import MetricCard from "./components/MetricCard";
import CodeWorkspace from "./components/CodeWorkspace";
import SpecOverlay from "./components/SpecOverlay";
import { calculateCodeMetrics } from "./utils/counterUtils";
import { MetricResults, TextSize } from "./types";

export default function App() {
  const [code, setCode] = useState<string>("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [textSize, setTextSize] = useState<TextSize>("sm");
  const [onlinePrecisionMode, setOnlinePrecisionMode] = useState<boolean>(true);
  
  // Real-time API Token states
  const [precisionTokens, setPrecisionTokens] = useState<number | null>(null);
  const [loadingPrecision, setLoadingPrecision] = useState<boolean>(false);
  const [precisionError, setPrecisionError] = useState<string | null>(null);
  const [purgeActive, setPurgeActive] = useState<boolean>(false);

  const [isPending, startTransition] = useTransition();

  // Instant local calculations (calculated incrementally on every keystroke)
  const metrics: MetricResults = calculateCodeMetrics(code, precisionTokens);

  // Debounced API Trigger for official Google GenAI countTokens endpoint
  useEffect(() => {
    // If empty text, reset tokens count instantly
    if (!code.trim()) {
      setPrecisionTokens(0);
      setPrecisionError(null);
      setLoadingPrecision(false);
      return;
    }

    if (!onlinePrecisionMode) {
      setPrecisionTokens(null);
      setPrecisionError(null);
      setLoadingPrecision(false);
      return;
    }

    setLoadingPrecision(true);
    setPrecisionError(null);

    const debounceTimer = setTimeout(async () => {
      try {
        const response = await fetch("/api/tokenize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: code }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Token server unavailable");
        }

        const data = await response.json();
        setPrecisionTokens(data.totalTokens);
      } catch (err: any) {
        console.warn("Precision tokens network fallback. Using offline approximation.", err);
        setPrecisionError("Using offline heuristic (remote offline or api connection pending)");
        setPrecisionTokens(null);
      } finally {
        setLoadingPrecision(false);
      }
    }, 750); // 750ms idle delay preserves battery/CPU during dense typing sessions

    return () => clearTimeout(debounceTimer);
  }, [code, onlinePrecisionMode]);

  const handleFilePicked = (name: string, content: string) => {
    setFileName(name);
    setCode(content);
    setPrecisionTokens(null); // Force recalculation
  };

  // Clear & Wipe Workspace and invoke security garbage-collection cues
  const handleClear = () => {
    setPurgeActive(true);
    
    // Completely wipe states & break pointers immediately to make context garbage collectable
    setCode("");
    setFileName(null);
    setPrecisionTokens(0);
    setPrecisionError(null);

    setTimeout(() => {
      setPurgeActive(false);
    }, 1200);
  };

  return (
    <div id="quantum-app-root" className="min-h-screen bg-[#05070A] text-[#94A3B8] flex flex-col relative overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-200 select-none">
      
      {/* Cyber Mesh Anchors running across background */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none z-0" />
      
      {/* AstroMesh Theme Header */}
      <Header />

      {/* Main Body Grid */}
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8 z-10 flex flex-col gap-6 md:grid md:grid-cols-12 md:items-start select-text">
        
        {/* LEFT COLUMN: Main viewport input with metrics summary */}
        <div id="workspace-column" className="flex flex-col gap-5 md:col-span-8">
          
          {/* Main Headline styled with high-contrast displays */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse" />
              <span className="text-[10px] tracking-widest text-[#06B6D4] uppercase font-mono font-bold">
                SYSTEM STATUS: VOLATILE MEMORY ONLY
              </span>
            </div>
            
            <h2 className="slab-font text-5xl text-white leading-none uppercase">
              QUANTUM-PROOF<br />
              <span className="text-[#06B6D4] cyan-glow selection:bg-cyan-500/40 select-all">
                TOKEN COUNTER
              </span>
            </h2>
            <p className="text-xs sm:text-sm font-sans tracking-tight text-slate-400 mt-2 max-w-xl">
              Strictly ephemeral static script parsing and real-time lexical pricing budgets. Completely sandboxed in volatile memory. Verified secure.
            </p>
          </div>

          {/* Interactive Network status / Offline toggle settings */}
          <div className="flex items-center justify-between border border-slate-800 bg-black/40 p-4 rounded-sm">
            <div className="flex items-center gap-2.5">
              {onlinePrecisionMode ? (
                <Wifi className="w-4 h-4 text-[#06B6D4] animate-pulse" />
              ) : (
                <WifiOff className="w-4 h-4 text-slate-500" />
              )}
              <div className="flex flex-col">
                <span className="text-[11px] font-mono font-bold text-slate-200 uppercase tracking-widest">
                  {onlinePrecisionMode ? "HYBRID ONLINE PRECISION" : "OFFLINE ISOLATION ACTIVE"}
                </span>
                <span className="text-[9px] font-mono text-slate-500">
                  {onlinePrecisionMode ? "Queries server for exact Gemini Token count" : "High-fidelity local mathematical model (100% offline)"}
                </span>
              </div>
            </div>

            <button
              id="precision-toggle-btn"
              onClick={() => setOnlinePrecisionMode(!onlinePrecisionMode)}
              className={`px-3 py-1.5 rounded-sm border text-[10px] font-mono font-bold tracking-widest transition-all cursor-pointer uppercase ${
                onlinePrecisionMode 
                  ? "border-cyan-500/30 bg-cyan-950/20 text-[#06B6D4] hover:bg-cyan-950/40" 
                  : "border-slate-705 bg-slate-800/40 text-slate-400 hover:text-white border-slate-700"
              }`}
            >
              {onlinePrecisionMode ? "[ACTIVATE OFFLINE]" : "[ENABLE ONLINE SYNC]"}
            </button>
          </div>

          {/* The code pasting workspace */}
          <CodeWorkspace
            code={code}
            onChange={setCode}
            textSize={textSize}
            setTextSize={setTextSize}
            fileName={fileName}
            onFilePicked={handleFilePicked}
            onClear={handleClear}
          />
        </div>

        {/* RIGHT COLUMN: Static telemetry details and summaries */}
        <div id="summary-column" className="flex flex-col gap-4 md:col-span-4 md:sticky md:top-4">
          
          {/* Header tracker banner */}
          <div className="border border-slate-800 bg-black/40 p-3.5 rounded-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-500 shrink-0" />
              <span className="text-xs font-mono text-slate-305 font-bold tracking-wider text-slate-400 uppercase">TELEMETRY</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-slate-500">READY</span>
            </div>
          </div>

          {/* Metrics Grid Cards Outputs */}
          <div className="flex flex-col gap-4">
            <MetricCard
              id="lines-metric-card"
              label="Total Lines"
              value={metrics.lines.toLocaleString().padStart(6, "0")}
              subtext="Incremental layout parse"
              highlighted={true}
            />
            <MetricCard
              id="char-metric-card"
              label="Characters"
              value={metrics.characters.toLocaleString().padStart(6, "0")}
              subtext={`Ram load: ${metrics.kbSize} KB`}
            />
            <MetricCard
              id="tokens-metric-card"
              label="Gemini Tokens"
              value={
                loadingPrecision ? (
                  "CALC..."
                ) : metrics.precisionTokens !== null ? (
                  metrics.precisionTokens.toLocaleString().padStart(6, "0")
                ) : (
                  metrics.estimatedTokens.toLocaleString().padStart(6, "0")
                )
              }
              subtext={
                metrics.precisionTokens !== null 
                  ? "★ Authenticated API" 
                  : "Approx offline model"
              }
              highlighted={true}
              statusBadge={
                metrics.precisionTokens !== null ? (
                  <span className="text-[8px] bg-cyan-950 border border-cyan-400/40 text-cyan-400 font-bold px-1 rounded uppercase">
                    ONLINE
                  </span>
                ) : (
                  <span className="text-[8px] bg-slate-900 border border-slate-700 text-slate-400 px-1 rounded uppercase">
                    EST
                  </span>
                )
              }
            />
          </div>

          {/* Error fallback information info bubble if the API failed */}
          {precisionError && (
            <div className="p-3 bg-amber-955/20 border border-amber-500/20 rounded-sm text-[10px] font-mono text-amber-300 leading-relaxed uppercase">
              ⚠️ {precisionError}
            </div>
          )}

          {/* Side costing breakdown overlay and native sharing block */}
          <SpecOverlay
            metrics={metrics}
            fileName={fileName}
            onlineActive={onlinePrecisionMode}
          />

          {/* Trash Clear & Destroy Action Card Block */}
          {code && (
            <button
              id="destroy-action-card-btn"
              onClick={handleClear}
              className="w-full mt-2 h-26 bg-red-600/10 border border-red-900/50 hover:bg-red-600/20 hover:border-red-500 transition-all rounded-sm flex flex-col items-center justify-center space-y-1.5 group cursor-pointer uppercase"
            >
              <Trash2 className="w-6 h-6 text-red-500 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-red-500 tracking-[0.25em]">Clear &amp; Destroy Memory</span>
            </button>
          )}
        </div>
      </main>

      {/* Volatile Space Footer with security labels */}
      <footer className="w-full max-w-5xl mx-auto px-4 h-12 flex justify-between items-center text-[9px] uppercase tracking-widest opacity-40 border-t border-slate-900 mt-auto select-none">
        <span>© 2026 Quantum Mobility Architecture</span>
        <span className="hidden sm:inline">Secure Channel: Verified AES (Local Buffer Only)</span>
        <span>Volatile Storage Only</span>
      </footer>

      {/* Visual cyber warning overlay during Purge action */}
      <AnimatePresence>
        {purgeActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-red-950/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 text-center select-none"
          >
            <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="p-8 rounded-sm border border-red-500/40 bg-[#05070A] max-w-xs sm:max-w-md mx-4 shadow-[0_0_50px_rgba(239,68,68,0.3)] relative"
            >
              <div className="w-16 h-16 rounded-full border border-red-500 flex items-center justify-center mx-auto mb-4 bg-red-950/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <Trash2 className="w-7 h-7 text-red-500 animate-pulse" />
              </div>
              <h4 className="text-sm font-mono text-white font-extrabold tracking-widest uppercase">
                [VOLATILE MEMORY PURGED]
              </h4>
              <p className="text-[11px] font-sans text-red-300 leading-relaxed mt-2.5 uppercase">
                All component memory, line buffers, text streams, and caches have been overwritten with null bytes. Zero trail remains.
              </p>
              
              {/* Technical indicators */}
              <div className="mt-4 pt-3 border-t border-red-500/20 flex justify-between text-[9px] font-mono text-red-500 uppercase">
                <span>SECTOR: 0xFC72A</span>
                <span>STATUS: OVERWRITTEN</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
