import Image from "next/image";

import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";

// Builders HQ, one slim row under the KitCut banner (src/lib/buildershq.ts). Quieter than KitCut's
// card on purpose: two loud boxes would push the board a whole screen down, and the reader came
// for a code. On a phone it keeps the logo, the headline and the button.
export default function BuildersHqStrip() {
  return (
    <aside aria-label={BUILDERSHQ.label} data-house-ad className="mx-auto -mt-4 mb-7 max-w-5xl px-5">
      <a
        href={buildershqUrl("banner")}
        rel="noopener"
        className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink no-underline shadow-sm transition-colors hover:border-accent sm:px-4"
      >
        <Image src={BUILDERSHQ.logo} alt="" width={28} height={28} className="flex-none rounded-md" />
        <span className="min-w-0 flex-1 leading-snug">
          <strong className="block text-[15px] sm:hidden">{BUILDERSHQ.headlineShort}</strong>
          <strong className="hidden text-[15px] sm:inline">{BUILDERSHQ.headline}</strong>{" "}
          <span className="hidden text-[14px] text-muted lg:inline">{BUILDERSHQ.sources}</span>
          <span className="block text-[13px] text-muted sm:hidden">Rankings, keywords &middot; free in beta</span>
        </span>
        <span className="flex-none rounded-lg border-2 border-accent px-3 py-1.5 text-[14px] font-semibold text-accent-dark transition-colors group-hover:bg-accent group-hover:text-white">
          <span className="hidden sm:inline">{BUILDERSHQ.cta} </span>
          <span className="sm:hidden">Add </span>&rarr;
        </span>
      </a>
    </aside>
  );
}
