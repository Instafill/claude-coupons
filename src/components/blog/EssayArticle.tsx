// A blog post laid out like a Substack or Medium post: one narrow column, large serif body
// text, a plain header (title, subtitle, byline), and figures that sit in the flow of the text
// without frames. Nothing boxed, no table of contents, no badges: it is read top to bottom.
import Image from "next/image";
import Link from "next/link";

import type { BlogBarChart, BlogFunnelStep, BlogImage, BlogPost, BlogYouTube, EssayBlock } from "@/lib/blog";
import { formatDate, getAuthorInitials } from "@/lib/blog";

// Charter on Apple devices, Sitka or Cambria on Windows, Georgia anywhere else: a reading
// serif with no font to download.
const SERIF = 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif';

function EssayChart({ chart }: { chart: BlogBarChart }) {
  const max = Math.max(...chart.rows.map((r) => r.value)) || 1;
  const valueCh = Math.max(...chart.rows.map((r) => String(r.display ?? r.value).length)) + 2;
  return (
    <figure className="my-10">
      <div className="text-[15px] font-semibold text-ink">{chart.title}</div>
      {chart.note && <div className="mt-0.5 text-[14px] text-muted">{chart.note}</div>}
      <ul className="mt-4 space-y-2" aria-hidden="true">
        {chart.rows.map((r) => (
          <li key={r.label} title={r.detail} className="grid grid-cols-[minmax(0,7rem)_1fr] items-center gap-3 sm:grid-cols-[minmax(0,9rem)_1fr]">
            <span className={`truncate text-[14px] ${r.emphasis ? "font-semibold text-ink" : "text-muted"}`}>{r.label}</span>
            <span className="block min-w-0" style={{ paddingRight: `${valueCh}ch` }}>
              <span className="relative block h-[18px]">
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px] bg-accent"
                  style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }}
                />
                <span
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2 text-[14px] tabular-nums ${r.emphasis ? "font-semibold text-ink" : "text-ink"}`}
                  style={{ left: `${Math.max(1, (r.value / max) * 100)}%` }}
                >
                  {r.display ?? r.value}
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="sr-only">
        <table>
          <caption>{chart.title}</caption>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td>{r.display ?? r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chart.caption && <figcaption className="mt-3 text-[14px] leading-relaxed text-muted">{chart.caption}</figcaption>}
    </figure>
  );
}

function EssayFunnel({ steps, caption }: { steps: BlogFunnelStep[]; caption?: string }) {
  return (
    <figure className="my-10">
      <ol className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.label}>
            <div className="text-[28px] font-bold leading-none tracking-tight text-ink tabular-nums">{s.value}</div>
            <div className="mt-1.5 text-[14px] leading-snug text-muted">{s.label}</div>
            {i > 0 && s.rate && <div className="mt-1 text-[13px] font-semibold text-accent-dark">{s.rate} of the step before</div>}
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-4 text-[14px] leading-relaxed text-muted">{caption}</figcaption>}
    </figure>
  );
}

function EssayImage({ img }: { img: BlogImage }) {
  return (
    <figure className="my-10">
      <Image
        src={img.src}
        alt={img.alt}
        width={img.width ?? 1200}
        height={img.height ?? 675}
        sizes="(min-width: 720px) 680px, 100vw"
        className="mx-auto h-auto w-full rounded-md border border-line"
        style={img.maxWidth ? { maxWidth: img.maxWidth } : undefined}
      />
      {img.caption && <figcaption className="mt-3 text-center text-[14px] leading-relaxed text-muted">{img.caption}</figcaption>}
    </figure>
  );
}

function EssayYouTube({ video }: { video: BlogYouTube }) {
  return (
    <figure className="my-10">
      <div className="aspect-video w-full overflow-hidden rounded-md bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
      <figcaption className="mt-3 text-center text-[14px] text-muted">{video.caption}</figcaption>
    </figure>
  );
}

function Block({ block }: { block: EssayBlock }) {
  if ("h2" in block)
    return (
      <h2 id={block.id} className="mt-12 mb-4 scroll-mt-6 text-[26px] font-bold leading-tight tracking-tight text-ink">
        {block.h2}
      </h2>
    );
  if ("p" in block) return <p className="my-6">{block.p}</p>;
  if ("quote" in block)
    return (
      <blockquote className="my-8 border-l-[3px] border-ink pl-5">
        <p className="text-[24px] italic leading-snug">&ldquo;{block.quote.text}&rdquo;</p>
        <footer className="mt-2 font-sans text-[14px] not-italic text-muted">{block.quote.who}</footer>
      </blockquote>
    );
  if ("chart" in block) return <div className="font-sans"><EssayChart chart={block.chart} /></div>;
  if ("funnel" in block)
    return (
      <div className="font-sans">
        <EssayFunnel steps={block.funnel.steps} caption={block.funnel.caption} />
      </div>
    );
  if ("image" in block) return <div className="font-sans"><EssayImage img={block.image} /></div>;
  return <div className="font-sans"><EssayYouTube video={block.youtube} /></div>;
}

export default function EssayArticle({ post, related }: { post: BlogPost; related: BlogPost[] }) {
  return (
    <article className="mx-auto max-w-[680px] pt-10 pb-16">
      {/* The sticky house bar would sit over the text while reading; on an essay it steps aside.
          The "Sponsored by" block at the top of the page stays, as sponsors are promised. */}
      <style>{`body:has(#essay) [role="complementary"][data-house-ad] { display: none; }`}</style>
      <header id="essay">
        <h1 className="text-[34px] font-bold leading-[1.15] tracking-tight text-ink sm:text-[40px]">{post.h1}</h1>
        {post.subtitle && (
          <p className="mt-3 text-[20px] leading-snug text-muted sm:text-[22px]">{post.subtitle}</p>
        )}
        <div className="mt-6 flex items-center gap-3 border-y border-line py-4 text-[14px]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-line font-bold text-accent-dark">
            {getAuthorInitials(post.author.name)}
          </span>
          <div>
            <div className="font-semibold text-ink">{post.author.name}</div>
            <div className="text-muted">
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {post.readingTime}
            </div>
          </div>
        </div>
      </header>

      <div className="mt-8 text-[19px] leading-[1.7] text-ink sm:text-[20px]" style={{ fontFamily: SERIF }}>
        {post.essay?.map((block, i) => <Block key={i} block={block} />)}
      </div>

      {post.cta && (
        <div className="mt-14 rounded-lg bg-surface px-6 py-8 text-center ring-1 ring-line">
          <div className="text-[22px] font-bold text-ink">{post.cta.title}</div>
          <p className="mx-auto mt-2 max-w-md text-[16px] leading-relaxed text-muted">{post.cta.text}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href={post.cta.primary.href} className="rounded-md bg-accent px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-accent-dark">
              {post.cta.primary.label}
            </Link>
            {post.cta.secondary && (
              <Link href={post.cta.secondary.href} className="rounded-md px-5 py-2.5 text-[15px] font-semibold text-ink ring-1 ring-line hover:bg-paper">
                {post.cta.secondary.label}
              </Link>
            )}
          </div>
        </div>
      )}

      {post.faqs.length > 0 && (
        <section id="faqs" className="mt-14">
          <h2 className="text-[22px] font-bold text-ink">{post.faqHeading ?? "Questions"}</h2>
          <dl className="mt-4 divide-y divide-line">
            {post.faqs.map((f) => (
              <div key={f.q} className="py-4">
                <dt className="font-semibold text-ink">{f.q}</dt>
                <dd className="mt-1 text-[16px] leading-relaxed text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <nav aria-label="More from the blog" className="mt-14 border-t border-line pt-6">
          <div className="text-[13px] font-semibold uppercase tracking-wider text-muted">More from the blog</div>
          <ul className="mt-3 space-y-4">
            {related.map((other) => (
              <li key={other.slug}>
                <Link href={`/blog/${other.slug}`} className="font-semibold text-ink hover:text-accent-dark">
                  {other.h1}
                </Link>
                <p className="text-[15px] text-muted">{other.summary}</p>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
