interface TopbarProps {
  fileName: string;
  fileSize: string;
  onNew: () => void;
}

export function Topbar({ fileName, fileSize, onNew }: TopbarProps) {
  return (
    <div className="flex items-center justify-between px-4 h-12 border-b border-white/[0.06] bg-[#0f0f0f] flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-6 h-6 rounded-[4px] bg-[#d4b483] flex items-center justify-center flex-shrink-0">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="0.5" y="0.5" width="4" height="5" rx="1" fill="#0a0a0a" />
            <rect x="6.5" y="0.5" width="4" height="5" rx="1" fill="#0a0a0a" />
            <rect x="0.5" y="7" width="4" height="4" rx="1" fill="#0a0a0a" />
            <rect x="6.5" y="7" width="4" height="4" rx="1" fill="#0a0a0a" />
          </svg>
        </div>
        <span className="text-sm font-medium text-white/80">PassportPrint</span>
        {fileName && (
          <>
            <div className="w-px h-4 bg-white/10" />
            <span className="text-xs text-white/30">{fileName}</span>
            <span className="text-xs text-white/20">{fileSize}</span>
          </>
        )}
      </div>
      <button
        onClick={onNew}
        className="text-xs px-3 py-1.5 rounded-md border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-all"
      >
        New photo
      </button>
    </div>
  );
}