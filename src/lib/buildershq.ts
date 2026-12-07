// Builders HQ (buildershq.net) is the other product built by whoever runs this site besides KitCut:
// a hosted MCP server that puts a person's own Search Console, keyword and traffic numbers inside
// Claude or ChatGPT. Nearly everyone here uses Claude, so it rides with KitCut in every house
// placement (the owner's call, 2026-12-07): a strip under the KitCut banner, a turn in the sticky
// bar, a footer line, a card in the watch confirmation email and a line in the draw emails that
// carry no paid sponsor. It is our own product, and every placement says so.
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
  headline: "Your Search Console, keyword and YouTube data, inside Claude.",
  // the phone form of the headline (the strip and the sticky bar), which keeps each to two lines
  headlineShort: "Your SEO data in Claude.",
  pitch: "Ask Claude about your rankings, keywords and traffic, and it answers from your real numbers.",
  sources: "Google Search Console, Bing, Keyword Planner, YouTube and your site traffic. Free in beta.",
  // the short form, where the full line does not fit (the sticky bar)
  short: "Ask about your rankings and keywords, answered from your real numbers.",
  cta: "Add it to Claude",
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
