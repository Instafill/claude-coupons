// Builders HQ (buildershq.net) is the other product built by whoever runs this site besides KitCut:
// a hosted MCP server that puts a person's own Search Console, keyword and traffic numbers inside
// Claude or ChatGPT. Nearly everyone here uses Claude, so it leads every house placement, with
// KitCut second and smaller (the owner's call, 2026-12-07): the "Sponsored by" block at the top of
// every page (src/components/SponsorBlock.tsx), the first turn in the sticky bar, the first footer
// line, the first card in the watch confirmation email, and the default sponsor of a live draw.
//
// Every claim is one buildershq.net makes itself (its home page, 2026-12-07): listed in Claude's
// and ChatGPT's directories, sign in with Google, Search Console and Bing, Keyword Planner volumes,
// YouTube, Google Maps, app stores and site traffic, free in beta with daily limits. No numbers of
// users, no "instant", and no promise about any assistant but the ones it is listed in.
//
// One place for the words and the links, so the placements cannot drift apart. The utm_*
// parameters say which placement brought a visitor; draws use their own (src/lib/sponsors.ts).

export const BUILDERSHQ = {
  name: "Builders HQ",
  // Sold as an SEO MCP (the owner's call, 2026-12-07): the words a Claude user searches for.
  headline: "The SEO MCP for Claude and ChatGPT: your rankings, keywords and traffic.",
  // the phone form of the headline (the sponsor block and the sticky bar), two lines at most
  headlineShort: "The SEO MCP for Claude and ChatGPT.",
  pitch: "Ask Claude or ChatGPT about your rankings, keywords and traffic, and it answers from your real numbers.",
  sources: "Google Search Console, Bing, Keyword Planner, YouTube and site traffic. Free in beta.",
  // the short form, where the full line does not fit (the sticky bar)
  short: "Search Console, Keyword Planner and Bing data, in Claude or ChatGPT.",
  cta: "Add it to Claude or ChatGPT",
  label: "Builders HQ, also by the maker of ClaudeCoupons",
  logo: "/buildershq-logo.png",
};

export type BuildersHqPlacement = "banner" | "stickybar" | "footer" | "email" | "draw-email" | "draw-reminder";

export function buildershqUrl(placement: BuildersHqPlacement): string {
  const utm = new URLSearchParams({
    utm_source: "claudecoupons",
    utm_medium: placement,
    utm_campaign: "buildershq",
  });
  return `https://buildershq.net/?${utm}`;
}
