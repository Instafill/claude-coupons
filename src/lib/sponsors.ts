// A live draw's sponsor: named in the invite email, the calendar invitation, the reminder and
// the room itself. Draw sponsorships are sold one draw at a time ($250 each, from 2026-12-03);
// a draw stores its sponsor's slug (Draw.sponsor) and every placement reads it from here, so
// the four places say the same thing. A draw with no sponsor shows KitCut, our own product.

import { KITCUT, kitcutUrl } from "@/lib/kitcut";

export type SponsorPlacement = "draw-email" | "draw-room" | "draw-calendar" | "draw-reminder";

export interface Sponsor {
  slug: string;
  /** As the sponsor writes it: "Sponsored by <name>". */
  name: string;
  headline: string;
  cta: string;
  /** Served from public/: a PNG, because email clients don't show SVG. */
  logo: string;
  url: (placement: SponsorPlacement) => string;
}

const KITCUT_SPONSOR: Sponsor = {
  slug: "kitcut",
  name: "KitCut.ai",
  headline: KITCUT.headline,
  cta: KITCUT.cta,
  logo: KITCUT.logo,
  url: (placement) => kitcutUrl(placement === "draw-room" ? "draw-room" : "draw-email"),
};

const utm = (placement: SponsorPlacement) =>
  `utm_source=claudecoupons&utm_medium=${placement}&utm_campaign=live-draw`;

export const SPONSORS: Record<string, Sponsor> = {
  kitcut: KITCUT_SPONSOR,
  // Builders HQ (buildershq.net): the owner's hosted SEO MCP server. Its words are its own
  // site's: Search Console, Keyword Planner and YouTube data in Claude and ChatGPT, free in beta.
  buildershq: {
    slug: "buildershq",
    name: "Builders HQ",
    headline: "Your Search Console, keyword and YouTube data, inside Claude.",
    cta: "Add it to Claude",
    logo: "/buildershq-logo.png",
    url: (placement) => `https://buildershq.net/?${utm(placement)}`,
  },
};

/** The draw's sponsor, or KitCut when it has none (or names one that isn't listed). */
export function sponsorFor(slug?: string | null): Sponsor {
  return (slug && SPONSORS[slug]) || KITCUT_SPONSOR;
}
