import React from 'react';

export default function PageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Cargando sección">
      {/* Heading placeholder */}
      <div className="my-4 h-9 w-56 rounded bg-[#93BCB5]/50" />

      {/* Intro line placeholder */}
      <div className="space-y-2 max-w-2xl">
        <div className="h-4 w-full rounded bg-[#93BCB5]/40" />
        <div className="h-4 w-3/4 rounded bg-[#93BCB5]/35" />
      </div>

      {/* Cards grid placeholder */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-[#93BCB5]/45 border border-[#82aba4]/40 rounded overflow-hidden h-56 flex flex-col"
          >
            <div className="h-32 w-full bg-[#93BCB5]/60" />
            <div className="p-4 space-y-2">
              <div className="h-4 w-3/4 rounded bg-[#12724C]/25" />
              <div className="h-3 w-1/2 rounded bg-[#545352]/20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
