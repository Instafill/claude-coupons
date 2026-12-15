import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "@/components/Link";
import { Analytics } from "@vercel/analytics/next";

import KitCutBar from "@/components/KitCutBar";
import SponsorBlock from "@/components/SponsorBlock";
import { getUser } from "@/lib/auth";
import { OTHER_DEALS } from "@/lib/deals";
import { FOOTER_FRIENDS } from "@/lib/friends";
import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";
import { KITCUT, kitcutUrl } from "@/lib/kitcut";
import { POSTERSHQ, postershqUrl } from "@/lib/postershq";

import "./globals.css";

// Fallback only - every page sets its own title; the home page owns the one that matters.
export const metadata = {
  metadataBase: new URL("https://claudecoupons.com"),
  title: "Claude Code Passes | Claude Coupons",
  description:
    "Claim a free Claude Code pass or share yours. Every Claude pass gives a new user 7 days of Claude Pro - Claude Code and Cowork included.",
} satisfies Metadata;

// Google's crawlers, including the URL Inspection tool so a live test shows what Googlebot gets.
// They are served the pages without the sponsor block (the owner's call, 2026-11-01): it fills
// the top of every page with another product's words.
const GOOGLE_CRAWLER =
  /Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Mediapartners-Google|APIs-Google/i;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getUser();
  const isGoogle = GOOGLE_CRAWLER.test((await headers()).get("user-agent") ?? "");

  return (
    <html lang="en">
      <body className="antialiased">
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-[19px] font-bold no-underline"
          >
            {/* Raster, not the zip's logo.svg: that file is a broken redraw - the % comes
                out as two solid blobs and the ticket edge as a row of dots. */}
            <Image src="/logo-256.png" alt="" width={28} height={28} priority />
            {/* One flex item, so the gap sits between logo and wordmark only - a bare text
                node would become its own item and push ".com" away. */}
            <span>
              ClaudeCoupons<span className="font-normal text-muted">.com</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] whitespace-nowrap sm:text-[15px]">
            {/* Sitewide link, so the guest pass guide is reachable from every page and
                carries the internal link weight for the phrase it targets. */}
            <Link href="/claude-guest-pass" className="hover:text-accent-dark">
              Guest passes
            </Link>
            <Link href="/blog" className="hover:text-accent-dark">
              Blog
            </Link>
            {/* The other boards reach every page through one link rather than six: the nav
                is the wrong place to spend a reader's attention, and the hub is the page
                built to hold that list. */}
            <Link href="/referral-codes" className="hover:text-accent-dark">
              All codes
            </Link>
            <Link href="/submit" className="hover:text-accent-dark">
              Share a code
            </Link>
            {/* The sponsorship is on sale (src/lib/sponsor.ts): one link from every page. */}
            <Link href="/sponsor" className="font-semibold text-accent-dark hover:text-accent">
              Sponsor
            </Link>
            {user ? (
              <>
                {user.picture && (
                  // Saved from the Google profile at sign-in. Shown here so the stored
                  // avatar is visibly working, not just sitting in a column.
                  <Image
                    src={user.picture}
                    alt=""
                    width={28}
                    height={28}
                    title={user.name || user.email}
                    className="rounded-full"
                    unoptimized
                  />
                )}
                <Link href="/manage" className="hover:text-accent-dark">
                  My codes
                </Link>
                <form
                  action="/api/auth/signout"
                  method="post"
                  className="inline"
                >
                  <button
                    type="submit"
                    className="cursor-pointer hover:text-accent-dark"
                  >
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link href="/signin" className="hover:text-accent-dark">
                Sign in
              </Link>
            )}
          </nav>
        </header>

        {/* Sponsored by our own products, on every page but for Google's crawlers: see
            src/components/SponsorBlock.tsx. */}
        {!isGoogle && <SponsorBlock />}

        <main className="mx-auto max-w-6xl px-5 pb-16">{children}</main>

        <footer className="mx-auto max-w-6xl border-t border-line px-5 pt-6 pb-10 text-[13px] text-muted">
          <p>
            ClaudeCoupons.com is a community exchange for{" "}
            <a
              className="text-accent-dark underline"
              href="https://support.claude.com/en/articles/13456702-claude-code-and-cowork-guest-passes"
              rel="noopener"
            >
              Claude Code and Cowork guest passes
            </a>
            . Pass links are personal referral links; whoever shared one
            (including us) may earn usage credits from Anthropic if you later
            subscribe. Claiming a pass requires a payment card and the account
            converts to a paid Claude Pro subscription after 7 days unless
            canceled.
          </p>
          <p className="mt-2">
            Not affiliated with or endorsed by Anthropic. Claude is a trademark
            of Anthropic, PBC. The other programs listed here belong to their own
            companies, are not affiliated with this site, and set their own terms; every
            code is a personal referral shared by a user, and whoever shared one may earn a
            credit or reward if you use it.
          </p>
          {/* Every board, from every page. Sitewide internal links are what make a new
              board findable before anything links to it from outside. */}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            {OTHER_DEALS.map((deal) => (
              <Link key={deal.slug} href={deal.path} className="hover:text-accent-dark">
                {deal.name} {deal.nounPlural}
              </Link>
            ))}
            <Link href="/elevenlabs-promo-code" className="hover:text-accent-dark">
              ElevenLabs
            </Link>
            <Link href="/blog" className="hover:text-accent-dark">
              Blog
            </Link>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              className="flex items-center gap-1.5 hover:text-accent-dark"
              href="https://github.com/Instafill/claude-coupons"
              rel="noopener"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              Source on GitHub
            </a>
            <a
              className="flex items-center gap-1.5 hover:text-accent-dark"
              href="https://x.com/ogamaniuk"
              rel="noopener"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
              </svg>
              Built by @ogamaniuk
            </a>
            <a
              className="flex items-center gap-1.5 hover:text-accent-dark"
              href="https://www.youtube.com/@claudecoupons"
              rel="noopener"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M15.67 4.13a2 2 0 0 0-1.41-1.42C13.02 2.38 8 2.38 8 2.38s-5.02 0-6.26.33A2 2 0 0 0 .33 4.13C0 5.38 0 8 0 8s0 2.62.33 3.87a2 2 0 0 0 1.41 1.42c1.24.33 6.26.33 6.26.33s5.02 0 6.26-.33a2 2 0 0 0 1.41-1.42C16 10.62 16 8 16 8s0-2.62-.33-3.87ZM6.4 10.4V5.6L10.56 8 6.4 10.4Z" />
              </svg>
              Live draws on YouTube
            </a>
            <Link href="/about" className="hover:text-accent-dark">
              About
            </Link>
            <Link href="/friends" className="hover:text-accent-dark">
              Our friends
            </Link>
            <Link href="/sponsor" className="hover:text-accent-dark">
              Sponsor this site
            </Link>
          </p>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-[12px] font-semibold tracking-wide text-ink uppercase">Friends</p>
            <ul className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {FOOTER_FRIENDS.map(({ name, url, label }) => (
                <li key={url}>
                  <a className="font-semibold hover:text-accent-dark" href={url} rel="noopener">
                    {name}
                  </a>{" "}
                  <span>&middot; {label}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4">
            <a className="font-semibold text-accent-dark underline" href={buildershqUrl("footer")} rel="noopener">
              Also by us: Builders HQ
            </a>{" "}
            &mdash; {BUILDERSHQ.headline} Free in beta.
          </p>
          <p className="mt-1.5">
            <a className="font-semibold text-accent-dark underline" href={kitcutUrl("footer")} rel="noopener">
              Also by us: KitCut
            </a>{" "}
            &mdash; {KITCUT.headline} {KITCUT.uses}
          </p>
          <p className="mt-1.5">
            <a className="font-semibold text-accent-dark underline" href={postershqUrl("footer")} rel="noopener">
              Also by us: PostersHQ
            </a>{" "}
            &mdash; {POSTERSHQ.headline} {POSTERSHQ.pitch}
          </p>
        </footer>
        <KitCutBar />
        <Analytics />
      </body>
    </html>
  );
}
