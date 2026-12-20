/**
 * Small drawn scenes for the home story (owner, 20 Dec 2026: "they are just
 * text with a small background ... I want nice graphics, so they feel
 * engaged"). Pure markup and CSS, no images: each scene is a tiny piece of a
 * designer's day, drawn as the UI they would recognise. Motion only under
 * prefers-reduced-motion: no-preference (classes in app/motion.css).
 */

function Window({ title, children, dim = false }: { title: string; children: React.ReactNode; dim?: boolean }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-rule bg-white shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)] ${dim ? "opacity-95" : ""}`}>
      <div className="flex items-center gap-1.5 border-b border-rule bg-[#f6f7f9] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 truncate text-[11.5px] text-ink-3">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/** The render bar that will not finish before the meeting. */
export function ArtSlowRender() {
  return (
    <div className="relative">
      <Window title="Rendering final_view_03.png">
        <div className="flex items-baseline justify-between text-[12px] text-ink-2">
          <span>Frame 1 of 1 · Pass 112 / 640</span>
          <span className="font-medium tabular-nums text-ink">2:58:41 left</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eef0f3]">
          <div className="cf-art-crawl relative h-full w-[18%] rounded-full bg-gradient-to-r from-[#60a5fa] to-[#4f46e5]" />
        </div>
      </Window>
      <div className="absolute -right-2 -bottom-4 rotate-2 rounded-lg border border-[#fecaca] bg-[#fff1f2] px-3 py-1.5 text-[12px] font-medium text-[#b91c1c] shadow-sm">
        Client meeting · in 2 h
      </div>
    </div>
  );
}

/** The viewport that stops responding mid-orbit. */
export function ArtFrozen() {
  return (
    <Window title="Living_room_v7.skp (Not Responding)">
      <div className="relative flex h-[86px] items-center justify-center rounded-md bg-[#f3f4f6]">
        <svg viewBox="0 0 120 80" className="h-[72px] w-auto text-[#94a3b8]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M30 30 60 16l30 14v28L60 72 30 58Z" />
          <path d="M30 30 60 44l30-14M60 44v28" />
          <path d="M8 66h104M20 74h80" strokeDasharray="3 4" />
        </svg>
        <div className="absolute inset-0 bg-white/55" />
        <span className="cf-art-spin absolute h-8 w-8 rounded-full border-[3px] border-[#cbd5e1] border-t-[#475569]" />
      </div>
    </Window>
  );
}

/** The client asks for one change; the answer is "tomorrow". */
export function ArtChat() {
  return (
    <div className="space-y-2 rounded-xl border border-rule bg-[#efeae2] p-4 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)]">
      <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-[13px] text-ink shadow-sm">
        Looks great! Can we try the oak floor instead?
        <span className="ml-2 text-[10.5px] text-ink-3">4:12 pm</span>
      </div>
      <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-[13px] text-ink shadow-sm">
        Sure, I&rsquo;ll render it tonight and send it tomorrow.
        <span className="ml-2 text-[10.5px] text-ink-3">4:15 pm</span>
      </div>
    </div>
  );
}

/** 4K crossed out in the export box. */
export function ArtDownscale() {
  return (
    <Window title="Export image">
      <div className="space-y-2 text-[13px]">
        <div className="flex items-center justify-between rounded-md border border-rule px-3 py-2 text-ink-3">
          <span className="line-through decoration-[#ef4444] decoration-2">3840 × 2160 (4K)</span>
          <span className="text-[11px] text-[#b91c1c]">Out of memory</span>
        </div>
        <div className="flex items-center justify-between rounded-md border-2 border-[#4f46e5] bg-[#eef2ff] px-3 py-2 font-medium text-ink">
          <span>1920 × 1080</span>
          <span className="text-[11px] font-normal text-ink-2">It&rsquo;ll have to do</span>
        </div>
      </div>
    </Window>
  );
}

/** Round icon tile used by the guide's trust points and the two-ways cards. */
export function IconTile({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "mint" | "sand" | "lilac" | "grey" }) {
  const tones = {
    blue: "bg-[#e0ecff] text-[#1d4ed8]",
    mint: "bg-[#dcfce7] text-[#15803d]",
    sand: "bg-[#fef3c7] text-[#b45309]",
    lilac: "bg-[#ede9fe] text-[#6d28d9]",
    grey: "bg-[#f1f5f9] text-[#64748b]",
  } as const;
  return <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>{children}</span>;
}
