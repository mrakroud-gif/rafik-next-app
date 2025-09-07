"use client";
type Props = { size?: number; variant?: "onDark"|"onLight"; className?: string };

export default function Logo({ size=28, variant="onDark", className="" }: Props){
  const cls = `${variant==="onDark" ? "logo-neon" : "logo-on-white"} select-none ${className||""}`;
  return (
    <img
      src="/rafik-logo.png"
      width={size}
      height={size}
      alt="Rafik"
      className={cls}
      onError={(e)=>{ (e.currentTarget as HTMLImageElement).src="/favicon.ico"; }}
    />
  );
}
