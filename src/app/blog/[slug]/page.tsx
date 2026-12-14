import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type BlogPost, getAllPosts, getPostBySlug, getRecentPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/seo";
import EssayArticle from "@/components/blog/EssayArticle";
import { essayOf } from "@/lib/essay";

// Every post is read in one layout, the essay (src/components/blog/EssayArticle.tsx); this page
// adds its metadata and structured data.

const absolute = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);

function shareImage(post: BlogPost) {
  return post.image
    ? { url: post.image, width: 1200, height: 630, alt: post.imageAlt }
    : { url: "/og.png", width: 1200, height: 630, alt: post.imageAlt };
}




interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found | Claude Coupons Blog",
    };
  }

  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.metaDescription,
    alternates: { canonical: url },
    keywords: post.keywords,
    openGraph: {
      type: "article",
      url,
      siteName: "Claude Coupons",
      title: post.title,
      description: post.metaDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      images: [shareImage(post)],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.metaDescription,
      images: [shareImage(post).url],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const articleUrl = `${SITE_URL}/blog/${post.slug}`;

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.h1,
      description: post.metaDescription,
      url: articleUrl,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": articleUrl,
      },
      image: absolute(shareImage(post).url),
      keywords: post.keywords.join(", "),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: {
        "@type": "Person",
        name: post.author.name,
        jobTitle: post.author.role,
        url: post.author.url || SITE_URL,
      },
      publisher: {
        "@type": "Organization",
        name: "Claude Coupons",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo-256.png`,
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: `${SITE_URL}/blog`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: post.h1,
          item: articleUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
    // A YouTube video the article plays, with its embed address.
    ...essayOf(post).map((block) => ("youtube" in block ? block.youtube : undefined)).flatMap((youtube) =>
      youtube
        ? [
            {
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: youtube.title,
              description: youtube.description,
              thumbnailUrl: [`https://i.ytimg.com/vi/${youtube.id}/hqdefault.jpg`],
              uploadDate: youtube.uploadDate,
              duration: youtube.duration,
              embedUrl: `https://www.youtube.com/embed/${youtube.id}`,
              url: `https://www.youtube.com/watch?v=${youtube.id}`,
            },
          ]
        : []
    ),
    // Every film the article plays, so each can surface in video results.
    ...essayOf(post).flatMap((block) =>
      ("videos" in block ? block.videos : []).map((video) => ({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: video.title,
        description: `${video.meta}. Made with KitCut from the prompt: ${video.prompt}`,
        thumbnailUrl: [absolute(video.poster)],
        uploadDate: video.uploadDate,
        duration: video.duration,
        contentUrl: video.src,
        url: video.pageUrl,
      }))
    ),
  ];
  const related = getRecentPosts(2, post.slug);

  return (
      <>
        {schemas.map((schema, index) => (
          <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        ))}
        <EssayArticle post={post} related={related} />
      </>
    );
}
