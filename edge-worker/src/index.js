// Nothing for Russia or Belarus (owner, 2026-11-18: "forbid access from russia and belarus ... block russian bots like
// yandex on all levels"). Visitors by Cloudflare's country, crawlers by user agent and by network (ASN), wherever they
// run. src/proxy.ts repeats the check on the Vercel origin and src/app/robots.ts tells the crawlers to stay out.
const BLOCKED_COUNTRIES = new Set(["RU", "BY"]);
const BLOCKED_ASNS = new Set([13238, 200350, 47764, 47541, 47542]); // Yandex, Yandex.Cloud, Mail.ru / VK, VKontakte
// Google's crawlers, including the URL Inspection tool so a live test shows what Googlebot gets. They are served the
// pages without the "Sponsored by" block (owner, 2026-11-01: it fills the top of every page with another product's
// words). The Next server layout did this per request; the pages are static now, so it happens here.
const GOOGLE_CRAWLER =
  /Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Mediapartners-Google|APIs-Google/i;
const RU_BOTS = /yandex|yadirectfetcher|yanews|mail\.ru|vkshare|vkrobot|odklbot|odnoklassniki|rambler|sputnik(image)?bot|megaindex|linkpad/i;

export default {
  async fetch(request, env, ctx) {
    ctx.passThroughOnException(); // a fault here must never take the site down
    const cf = request.cf || {};
    const bot = RU_BOTS.test(request.headers.get("user-agent") || "") || BLOCKED_ASNS.has(Number(cf.asn));
    const robots = new URL(request.url).pathname === "/robots.txt";
    if ((bot && !robots) || BLOCKED_COUNTRIES.has(cf.country)) {
      return new Response("This site is not available in your region.", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }
    const response = await fetch(request);
    const html = (response.headers.get("content-type") || "").includes("text/html");
    if (!html || !GOOGLE_CRAWLER.test(request.headers.get("user-agent") || "")) return response;
    return new HTMLRewriter()
      .on('aside[aria-label="Sponsored by"]', {
        element(element) {
          element.remove();
        },
      })
      .transform(response);
  },
};
