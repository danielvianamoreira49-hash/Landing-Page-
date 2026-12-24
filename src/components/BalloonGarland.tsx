const BALLOONS = [
  { size: "h-10 w-10 sm:h-12 sm:w-12", color: "bg-brand-pink", offset: "-mt-2" },
  { size: "h-7 w-7 sm:h-9 sm:w-9", color: "bg-brand-gold", offset: "mt-2" },
  { size: "h-12 w-12 sm:h-14 sm:w-14", color: "bg-brand-sage", offset: "-mt-3" },
  { size: "h-8 w-8 sm:h-10 sm:w-10", color: "bg-primary", offset: "mt-1" },
  { size: "h-11 w-11 sm:h-14 sm:w-14", color: "bg-brand-pink", offset: "-mt-2" },
  { size: "h-6 w-6 sm:h-8 sm:w-8", color: "bg-brand-gold", offset: "mt-3" },
  { size: "h-10 w-10 sm:h-12 sm:w-12", color: "bg-brand-sage", offset: "-mt-1" },
  { size: "h-9 w-9 sm:h-11 sm:w-11", color: "bg-primary", offset: "mt-1" },
  { size: "h-12 w-12 sm:h-15 sm:w-15", color: "bg-brand-pink", offset: "-mt-3" },
  { size: "h-7 w-7 sm:h-9 sm:w-9", color: "bg-brand-gold", offset: "mt-2" },
  { size: "h-11 w-11 sm:h-13 sm:w-13", color: "bg-brand-sage", offset: "-mt-2" },
  { size: "h-8 w-8 sm:h-10 sm:w-10", color: "bg-primary", offset: "mt-2" },
  { size: "h-10 w-10 sm:h-12 sm:w-12", color: "bg-brand-pink", offset: "-mt-1" },
  { size: "h-7 w-7 sm:h-9 sm:w-9", color: "bg-brand-gold", offset: "mt-1" },
  { size: "h-11 w-11 sm:h-14 sm:w-14", color: "bg-brand-sage", offset: "-mt-2" },
] as const;

export function BalloonGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none w-full overflow-hidden pt-1 pb-3"
    >
      <div className="mx-auto flex max-w-6xl items-start justify-center -space-x-2.5 sm:-space-x-3">
        {BALLOONS.map((b, i) => (
          <span
            key={i}
            className={`balloon-dot shrink-0 ${b.size} ${b.color} ${b.offset}`}
          />
        ))}
      </div>
    </div>
  );
}