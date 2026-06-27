export default function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px] w-full bg-[#000000]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-[#222222] border-t-white animate-spin"></div>
        <span className="text-xs font-mono text-[#888888] tracking-widest uppercase">Loading Civic Intelligence...</span>
      </div>
    </div>
  );
}
