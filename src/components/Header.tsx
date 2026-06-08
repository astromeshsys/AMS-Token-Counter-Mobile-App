import { Shield, Sparkles } from "lucide-react";

export default function Header() {
  return (
    <header className="relative border-b border-slate-800 bg-black/60 backdrop-blur-md px-4 py-3 z-10 transition-all">
      {/* Structural horizontal thin line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-slate-800/60" />

      {/* AstroMesh Brand Header Line */}
      <div className="flex items-center justify-between max-w-5xl mx-auto">
        <div id="brand-logo-container" className="flex items-center gap-3">
          {/* Cyan logo diamond within a ring */}
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full border border-cyan-500/40 bg-cyan-950/20 shadow-[0_0_12px_rgba(6,182,212,0.25)]">
            <div className="w-3 h-3 rotate-45 border-2 border-cyan-400 bg-[#05070A]" />
          </div>
          <h1 className="text-lg font-sans tracking-widest text-white font-medium">
            ASTRO<span className="text-cyan-500 font-extrabold font-mono">MESH</span>
          </h1>
        </div>

        {/* System Status pulse text matching Geometric Balance design */}
        <div className="flex items-center space-x-2 text-[10px] font-mono tracking-widest text-[#06B6D4] uppercase">
          <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse" />
          <span className="hidden sm:inline">System Status: Volatile Memory Only</span>
          <span className="sm:hidden">VOLATILE MODE</span>
        </div>
      </div>

      {/* AstroMesh Compliance Tag Block Capsule */}
      <div className="max-w-5xl mx-auto mt-3">
        <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/15 bg-cyan-950/20 text-[10px] sm:text-xs font-mono text-cyan-400 tracking-wider">
          <Shield id="shield-icon" className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
          <span className="uppercase text-slate-400 font-sans font-semibold">Post-Quantum Cyber Defense</span>
          <span className="text-cyan-500/40">•</span>
          <span className="text-slate-200">NIPS-FIPS 203 COMPLIANT</span>
          <span className="text-cyan-500/40">•</span>
          <span className="text-stone-300">PRIVACY PROTOCOL: 0x82A-NON_PERSISTENT</span>
        </div>
      </div>
    </header>
  );
}
