import { useRef, useTransition, useState, ChangeEvent, DragEvent } from "react";
import { FileUp, ShieldCheck } from "lucide-react";
import { TextSize } from "../types";

interface CodeWorkspaceProps {
  code: string;
  onChange: (value: string) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  fileName: string | null;
  onFilePicked: (name: string, content: string) => void;
  onClear: () => void;
}

export default function CodeWorkspace({
  code,
  onChange,
  textSize,
  setTextSize,
  fileName,
  onFilePicked,
  onClear,
}: CodeWorkspaceProps) {
  const [isPending, startTransition] = useTransition();
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Map TextSize option to exact tailwind classes for the mobile textarea
  const textClassMap: Record<TextSize, string> = {
    xs: "text-[11px] leading-relaxed",
    sm: "text-xs leading-relaxed",
    md: "text-sm leading-relaxed",
    lg: "text-base leading-relaxed",
    xl: "text-lg leading-relaxed",
  };

  // Process text change in a low-priority transition channel to keep typing instantaneous
  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    startTransition(() => {
      onChange(newVal);
    });
  };

  // Manage file uploads completely client-side in memory
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      onFilePicked(file.name, content || "");
    };
    reader.readAsText(file);
  };

  // Supports drag-and-drop mechanics in the workspace card
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onFilePicked(file.name, content || "");
      };
      reader.readAsText(file);
    }
  };

  return (
    <div id="code-workspace-container" className="flex flex-col gap-4">
      {/* Workspace Subheading / Settings toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-xs font-mono font-medium tracking-wider text-cyan-500 uppercase">
            {fileName ? `ACTIVE BUFFER: ${fileName.toUpperCase()}` : "BUFFER SECURED"}
          </span>
        </div>

        {/* Font size selectors matching Geometric Balance styles */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
            TEXT SIZE:
          </span>
          <div className="flex bg-black p-1 rounded-sm border border-slate-700">
            {(["xs", "sm", "md", "lg", "xl"] as TextSize[]).map((size) => (
              <button
                key={size}
                onClick={() => setTextSize(size)}
                className={`px-2.5 py-0.5 text-[10px] font-mono uppercase transition-colors rounded-sm ${
                  textSize === size
                    ? "bg-cyan-500 text-black font-bold"
                    : "text-slate-400 hover:text-[#06B6D4]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Text Input viewport */}
      <div
        id="drag-drop-zone"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative flex flex-col h-[300px] sm:h-[360px] rounded-sm border transition-all duration-300 overflow-hidden ${
          dragActive
            ? "border-cyan-500 bg-[#05070A]/90 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
            : "border-slate-800 bg-black/40"
        }`}
      >
        <div className="absolute top-4 left-4 text-[10px] text-slate-600 font-bold z-10 select-none uppercase tracking-wider">
          ENCRYPTED_INPUT_BUFFER
        </div>

        {/* Hidden File Picker Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.go,.rs,.java,.cpp,.c,.sh,.txt,.yaml,.yml"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Structural grid line backgrounds inside the container */}
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none rounded-sm" />

        {/* Overlay helper text for dragging or empty code */}
        {!code && !dragActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none select-none z-0 mt-6">
            <FileUp className="w-8 h-8 text-cyan-500/30 mb-2.5 animate-pulse" />
            <span className="text-xs font-sans font-medium text-slate-400">
              Drag source code here, click picker, or start typing...
            </span>
            <span className="text-[10px] font-mono text-slate-600 mt-1 uppercase tracking-wider">
              100% Client-Side Ingest
            </span>
          </div>
        )}

        {/* Drag Over Active Mask Grid */}
        {dragActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 border border-cyan-500 rounded-sm z-20 pointer-events-none">
            <span className="text-[#06B6D4] font-mono text-xs tracking-widest font-extrabold uppercase animate-pulse">
              [RELEASE TO INGEST FILE INTO MEMORY]
            </span>
          </div>
        )}

        {/* Real Code Area */}
        <textarea
          id="code-text-area"
          value={code}
          onChange={handleTextChange}
          placeholder="// Paste target script here to parse metrics..."
          spellCheck={false}
          className={`flex-1 w-full h-full pt-12 pb-4 px-5 bg-transparent outline-none border-none text-[#06B6D4]/90 font-mono resize-none z-10 select-text ${textClassMap[textSize]}`}
        />

        {/* Bottom Workspace Action Caps */}
        <div className="flex items-center justify-between p-3 border-t border-slate-800 bg-black/60 rounded-b-sm z-10">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-500/80">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider">VOLATILE STATE ONLY</span>
          </div>

          <button
            id="file-choose-button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-black hover:bg-slate-900 border border-slate-700 hover:border-cyan-500 text-[10px] font-mono text-cyan-400 transition-colors cursor-pointer uppercase font-bold"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Load Local File</span>
          </button>
        </div>
      </div>
    </div>
  );
}
