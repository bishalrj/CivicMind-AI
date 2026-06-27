import * as React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  label: string;
  icon: React.ReactNode;
  className?: string;
}

export function KpiCard({ title, value, label, icon, className = '' }: KpiCardProps) {
  return (
    <div className={`relative border border-[#222222] bg-[#000000] p-6 flex flex-col justify-between h-[150px] w-full transition-all duration-200 hover:border-[#444444] ${className}`}>
      <div className="flex items-start justify-between gap-4 pr-10">
        <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#888888] line-clamp-2 leading-relaxed">
          {title}
        </h3>
      </div>
      <div className="absolute top-5 right-5 w-8 h-8 rounded bg-[#111111] border border-[#222222] flex items-center justify-center shrink-0 text-[#cccccc]">
        {icon}
      </div>
      <div className="mt-auto pt-4">
        <div className="text-3xl font-bold tracking-tight text-white leading-none">
          {value}
        </div>
        <div className="text-xs text-[#888888] opacity-80 mt-2 line-clamp-1 font-normal">
          {label}
        </div>
      </div>
    </div>
  );
}
