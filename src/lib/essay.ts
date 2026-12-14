// Every blog post is read in one layout, the essay (src/components/blog/EssayArticle.tsx). A post
// written as an essay brings its blocks in reading order; a post written in sections (the older
// posts) is turned into the same blocks here, in the order the sections always showed them.
import type { BlogPost, BlogPostSection, EssayBlock } from "@/lib/blog";

function sectionBlocks(section: BlogPostSection): EssayBlock[] {
  const out: EssayBlock[] = [{ h2: section.h2, id: section.id }];
  if (section.lead) out.push({ p: section.lead });
  if (section.quote) out.push({ quote: section.quote });
  section.body?.forEach((p) => out.push({ p }));
  if (section.bullets) out.push({ list: section.bullets });
  if (section.stats) out.push({ list: section.stats.map((s) => ({ strong: s.value, text: s.label })) });
  if (section.points) out.push({ list: section.points.map((p) => ({ strong: p.title, text: p.text })) });
  if (section.funnel) out.push({ funnel: section.funnel });
  section.charts?.forEach((chart) => out.push({ chart }));
  if (section.youtube) out.push({ youtube: section.youtube });
  if (section.videos) out.push({ videos: section.videos });
  if (section.table) out.push({ table: section.table });
  if (section.callout) out.push({ note: { title: section.callout.title, text: section.callout.text } });
  if (section.steps)
    out.push({ list: section.steps, ordered: true, title: section.stepsTitle ?? "How to claim your free 7-day pass" });
  section.bodyAfter?.forEach((p) => out.push({ p }));
  section.images?.forEach((image) => out.push({ image }));
  if (section.cta) out.push({ cta: section.cta });
  section.subsections?.forEach((sub) => {
    out.push({ h3: sub.h3 });
    sub.body.forEach((p) => out.push({ p }));
    if (sub.bullets) out.push({ list: sub.bullets });
    if (sub.callout) out.push({ note: { title: sub.callout.title, text: sub.callout.text } });
    sub.images?.forEach((image) => out.push({ image }));
  });
  return out;
}

/** The post as essay blocks, in reading order. */
export function essayOf(post: BlogPost): EssayBlock[] {
  if (post.essay?.length) return post.essay;
  return post.sections.flatMap(sectionBlocks);
}
