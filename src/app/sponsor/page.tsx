import type { Metadata } from "next";
import Link from "next/link";

import { peopleServed } from "@/lib/draw";
import { queueSize } from "@/lib/queue";
import { SITE_URL } from "@/lib/seo";
import {
  SPONSOR_EMAIL,
  SPONSOR_TWO_WEEKS_CHECKOUT_URL,
  SPONSOR_TWO_WEEKS_USD,
  SPONSOR_WEEK_CHECKOUT_URL,
  SPONSOR_WEEK_USD,
  TRAFFIC,
} from "@/lib/sponsor";

// The page that sells the sponsorship (src/lib/sponsor.ts): one sponsor a week, the offer first
// and short, then the proof. The list size is live from the database, so the page never claims a
// round number the list has not reached; the traffic is the Vercel snapshot in sponsor.ts, dated
// on the page so nobody reads it as live.

export const dynamic = "force-dynamic";

const TITLE = "Sponsor ClaudeCoupons.com - reach people trying Claude Pro";
const DESCRIPTION = `Sponsor the live Claude Pro draws and every page of ClaudeCoupons.com: ${TRAFFIC.last30.visitors.toLocaleString("en-US")} visitors a month, an email list invited to every draw. $${SPONSOR_WEEK_USD} for a week, one sponsor at a time.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/sponsor` },
  openGraph: { type: "website", url: `${SITE_URL}/sponsor`, siteName: "Claude Coupons", title: TITLE, description: DESCRIPTION },
};

const fmt = (n: number) => n.toLocaleString("en-US");

const FAQ = [
  {
    q: "Who reads this site?",
    a: "People about to try a paid AI tool: developers and builders who want Claude Pro and Claude Code, mostly on desktop, mostly from the US, Singapore, Brazil, India and Europe. Most arrive from Reddit, from their draw invites in Gmail and from search.",
  },
  {
    q: "How soon does it go live?",
    a: "Your week starts within one working day of payment, or on the date you ask for. Reply to the receipt with your logo, a headline, one line of pitch and the link. We write nothing in your name you have not seen.",
  },
  {
    q: "Can someone else sponsor at the same time?",
    a: "No. One sponsor a week, booked in the order people pay; if your week is taken we tell you the next free one. Weeks nobody has booked carry our own products, Builders HQ and KitCut.",
  },
  {
    q: "Is it a subscription?",
    a: `No. One payment, no renewal. Two weeks for $${SPONSOR_TWO_WEEKS_USD} run back to back, or apart if you ask: email ${SPONSOR_EMAIL}.`,
  },
  {
    q: "Is there anything you will not run?",
    a: "We keep the right to turn down a sponsor that does not fit the readers: no gambling, no crypto schemes, nothing that pretends to be Anthropic, and no claims about Claude we cannot stand behind.",
  },
];

export default async function SponsorPage({ searchParams }: { searchParams: Promise<{ thanks?: string }> }) {
  const [{ thanks }, onList, served] = await Promise.all([searchParams, queueSize("claude"), peopleServed("claude")]);

  const mail = (what: string) => `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent(`ClaudeCoupons.com sponsorship: ${what}`)}`;
  const weekHref = SPONSOR_WEEK_CHECKOUT_URL || mail("one week");
  const twoWeeksHref = SPONSOR_TWO_WEEKS_CHECKOUT_URL || mail("two weeks");
  // What one week buys, in the order a sponsor values it. Every line is something the site does.
  const WEEK = [
    { b: "Top of every page, 7 days.", t: "Your card first in the “Sponsored by” block, on the home page, every board and every blog post." },
    { b: "A live draw in your name.", t: "“Live draw sponsored by you” in the draw room, where people wait out the countdown and watch winners drawn." },
    { b: `2 draw emails to ${fmt(onList)} people.`, t: "Your line in the invite and the reminder sent to everyone on the draw list." },
    { b: "Every sign-up confirmation.", t: "Your card in the confirmation email each new person on the list gets that week." },
    { b: "The YouTube live stream.", t: "Named as the draw’s sponsor on the live stream and in its description." },
  ];

  const max = Math.max(...TRAFFIC.daily);
  const W = 640;
  const H = 120;
  const bw = W / TRAFFIC.daily.length;

  return (
    <article className="mt-4">
      {thanks && (
        <p className="mb-6 rounded-xl border border-good/30 bg-[#eaf6ef] px-4 py-3 font-semibold text-good">
          Thank you, your week is booked. Reply to the Stripe receipt with your logo, headline, one line of pitch and your
          link, and it goes live within one working day.
        </p>
      )}

      <p className="text-[12px] font-semibold tracking-wider text-accent-dark uppercase">Sponsor ClaudeCoupons.com</p>
      <h1 className="mt-2 text-[32px] leading-[1.15] font-bold sm:text-[40px]">
        Be the brand people see while they wait for <span className="text-accent">Claude Pro</span>.
      </h1>
      <p className="mt-4 max-w-3xl text-[17px] text-muted">
        People come here for a free week of Claude Pro, join the draw list and gather in a live room to watch the winners
        drawn. Sponsor a week and they see you everywhere they look.
      </p>

      {/* The sticky house bar would sit over the buy buttons; on this page it steps aside. */}
      <style>{`body:has(#buy) [role="complementary"][data-house-ad] { display: none; }`}</style>
      <section id="buy" className="mt-7 rounded-2xl border-2 border-accent bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-[40px] leading-none font-bold">
            ${SPONSOR_WEEK_USD}
            <span className="text-[18px] font-semibold text-muted"> one week</span>
          </p>
          <p className="text-[14px] text-muted">One payment, no subscription. One sponsor a week.</p>
        </div>
        <ul className="mt-5 space-y-2.5">
          {WEEK.map((w) => (
            <li key={w.b} className="flex gap-2.5 text-[15px] leading-snug">
              <span aria-hidden="true" className="mt-0.5 flex-none font-bold text-good">&#10003;</span>
              <span>
                <strong>{w.b}</strong> <span className="text-muted">{w.t}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={weekHref}
            rel="noopener"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-accent px-6 py-3 text-[17px] font-semibold text-white no-underline transition-colors hover:bg-accent-dark"
          >
            Sponsor a week: ${SPONSOR_WEEK_USD} <span aria-hidden="true">&rarr;</span>
          </a>
          <a
            href={twoWeeksHref}
            rel="noopener"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-accent px-5 py-2.5 text-[16px] font-semibold text-accent-dark no-underline transition-colors hover:bg-paper"
          >
            Two weeks: ${SPONSOR_TWO_WEEKS_USD}
            <span className="text-[13px] font-normal text-muted">(save ${2 * SPONSOR_WEEK_USD - SPONSOR_TWO_WEEKS_USD})</span>
          </a>
        </div>
        <p className="mt-4 text-[12px] text-muted">
          Paid securely through Stripe. Live within one working day. Questions first?{" "}
          <a className="text-accent-dark underline" href={`mailto:${SPONSOR_EMAIL}`}>
            {SPONSOR_EMAIL}
          </a>
        </p>
      </section>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { n: fmt(TRAFFIC.last30.visitors), l: "visitors in the last 30 days" },
          { n: fmt(TRAFFIC.last30.pageviews), l: "page views in the last 30 days" },
          { n: fmt(onList), l: "people on the draw list, each invited to every draw" },
          { n: fmt(served), l: "people who got a week of Claude Pro here" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-line bg-surface p-4">
            <dt className="sr-only">{s.l}</dt>
            <dd>
              <span className="block text-[28px] leading-none font-bold text-accent tabular-nums">{s.n}</span>
              <span className="mt-2 block text-[13px] leading-snug text-muted">{s.l}</span>
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-bold">Visitors a day, last two months</h2>
          <p className="text-[12px] text-muted">
            {fmt(TRAFFIC.last61.visitors)} visitors, {fmt(TRAFFIC.last61.pageviews)} page views
          </p>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-3 h-auto w-full"
          role="img"
          aria-label={`Visitors a day from ${TRAFFIC.dailyFrom} to ${TRAFFIC.takenOn}: from about 100 a day in early September to ${fmt(TRAFFIC.daily[TRAFFIC.daily.length - 1])} on ${TRAFFIC.takenOn}.`}
        >
          {TRAFFIC.daily.map((v, i) => {
            const h = Math.max(2, (v / max) * (H - 4));
            return (
              <rect key={i} x={i * bw + 1} y={H - h} width={Math.max(1, bw - 2)} height={h} rx={1.5} className="fill-accent">
                <title>{`${fmt(v)} visitors`}</title>
              </rect>
            );
          })}
        </svg>
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>Sep 2</span>
          <span>Nov 1</span>
        </div>
        <p className="mt-3 text-[13px] text-muted">
          Top countries, last 30 days:{" "}
          {TRAFFIC.countries
            .slice(0, 6)
            .map((c) => `${c.name} ${fmt(c.visitors)}`)
            .join(" · ")}
          . {Math.round(TRAFFIC.last30.desktopShare * 100)}% on desktop.
        </p>
        <p className="mt-1 text-[11px] text-muted">
          Vercel Web Analytics, production traffic with bots excluded, as of {TRAFFIC.takenOn}. The list and Claude Pro
          numbers above are live.
        </p>
      </section>

      <p className="mt-6 text-[13px] text-muted">
        See the spot now: the{" "}
        <Link href="/" className="text-accent-dark underline">
          “Sponsored by” block at the top of every page
        </Link>
        . Weeks nobody has booked carry our own products.
      </p>

      <h2 className="mt-10 text-[22px] font-bold">Questions</h2>
      <dl className="mt-4 max-w-3xl space-y-5">
        {FAQ.map((f) => (
          <div key={f.q}>
            <dt className="font-semibold">{f.q}</dt>
            <dd className="mt-1 text-muted">{f.a}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
