import { GuideUpLink } from "@/components/guides/guide-up-link";
import { RenderFasterLink } from "@/components/guides/render-faster-link";
import type { Metadata } from "next";
import Image from "next/image";
import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRateCard } from "@/lib/rate-card";
import { BLOG_AUTHOR, BLOG_AUTHOR_BIO, BLOG_AUTHOR_ROLE, formatDate, getVisiblePost, visiblePosts } from "@/lib/blog";
import { blogContext } from "@/lib/blog/context";
import { starterOfferFor } from "@/lib/starter-offer";
import type { BlogContext, BlogPost, Block, Faq } from "@/lib/blog/types";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE, breadcrumbList, faqPage } from "@/lib/seo";
import { ArticleBody } from "@/components/blog/article-body";
import { BlogCta } from "@/components/blog/blog-cta";
import { MidCta } from "@/components/ui/mid-cta";
import { plainText } from "@/components/blog/rich-text";
import { PreferredSourceButton } from "@/components/seo/preferred-source";
import type { Currency } from "@/lib/money";
import { FaqList } from "@/components/ui/faq-list";

/**
 * One blog post. Statically generated from lib/blog.
 *
 * Only the posts visible on THIS build get a page (see showDrafts() in
 * lib/blog/index.ts). dynamicParams = false makes every other slug a 404, so
 * on the production deployment a draft does not exist at all, rather than
 * existing with a noindex tag.
 *
 * Rendered twice (owner, 18 Oct 2026: one currency per visitor): as
 * /blog/<slug> in rupees and /usd/blog/<slug> in dollars; proxy.ts rewrites
 * a visitor outside India to the second. The per-post opengraph-image route
 * exists only under /blog (it carries no price, and the proxy never rewrites
 * it).
 */
/** The mid-post line: the post's own, else matched to its topic. */
function midCtaFor(post: BlogPost): { text: string; href: string; label: string } {
  if (post.midCta) return post.midCta;
  const topic = `${post.slug} ${post.eyebrow} ${post.targetQueries.join(" ")}`.toLowerCase();
  const app = ["D5 Render", "Lumion", "Enscape", "Twinmotion", "Unreal Engine", "Blender", "3ds Max", "Revit", "V-Ray"].find((a) => topic.includes(a.toLowerCase()));
  return {
    text: app ? `Run ${app} on an RTX workstation from the laptop you own.` : "Run your heaviest scene on an RTX workstation from the laptop you own.",
    // The home page story is the top of the funnel (owner, 20 Dec 2026).
    href: "/",
    label: "See how it works",
  };
}

export function blogStaticParams() {
  return visiblePosts().map((p) => ({ slug: p.slug }));
}

/** Every word a reader sees in the article body, for wordCount and reading time. */
function articleWords(post: BlogPost, ctx: BlogContext): number {
  const texts: string[] = [post.answer(ctx)];
  for (const b of post.body(ctx)) {
    if (!b) continue;
    const blk = b as Block;
    if (blk.type === "p" || blk.type === "h2" || blk.type === "h3" || blk.type === "note") texts.push(blk.text);
    else if (blk.type === "ul" || blk.type === "ol") texts.push(...blk.items);
    else if (blk.type === "table") texts.push(...blk.head, ...blk.rows.flat());
    else if (blk.type === "spec") texts.push(...blk.rows.flat());
  }
  for (const f of post.faqs(ctx)) if (f) texts.push(f.q, f.a);
  return texts.map(plainText).join(" ").split(/\s+/).filter(Boolean).length;
}

/** The post's description in the page's currency. */
function describe(post: BlogPost, currency: Currency): string {
  return currency === "USD" && post.descriptionUsd ? post.descriptionUsd : post.description;
}

export function blogMetadata(slug: string, currency: Currency): Metadata {
  const post = getVisiblePost(slug);
  if (!post) return { title: "Page not found" };
  const url = `/blog/${post.slug}`;
  const description = describe(post, currency);
  return {
    title: post.absoluteTitle ? { absolute: post.absoluteTitle } : (post.metaTitle ?? post.title),
    description,
    keywords: post.targetQueries,
    alternates: { canonical: url },
    // Drafts are noindex on every build that shows them (preview, local).
    // On production they are not built at all.
    ...(post.draft ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      // Explicit, because a page-level openGraph without `images` drops the
      // file-based one (see OG_IMAGE in lib/seo.ts). This is the per-post
      // card from ./opengraph-image.tsx.
      images: post.ogImage
        ? [{ url: post.ogImage, width: 1200, height: 630, alt: post.hero.alt }]
        : [{ url: `${url}/opengraph-image`, width: 1200, height: 630, alt: post.title }],
      title: post.title,
      description,
      url: `${SITE}${url}`,
      type: "article",
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified ?? post.datePublished,
      authors: [BLOG_AUTHOR],
    },
  };
}

export default async function BlogPostView({ slug, currency }: { slug: string; currency: Currency }) {
  const post = getVisiblePost(slug);
  if (!post) notFound();

  const rateCard = await getRateCard();
  const ctx = blogContext(rateCard, currency);
  const answer = post.answer(ctx);
  const faqs = post.faqs(ctx).filter((f): f is Faq => Boolean(f));
  const words = articleWords(post, ctx);
  const minutes = Math.max(1, Math.round(words / 220));
  const url = `${SITE}/blog/${post.slug}`;

  const posting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: describe(post, currency),
    image: [`${SITE}${post.hero.src}`, `${url}/opengraph-image`],
    datePublished: post.datePublished,
    dateModified: post.dateModified ?? post.datePublished,
    inLanguage: "en-IN",
    wordCount: words,
    keywords: post.targetQueries.join(", "),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    author: {
      "@type": "Person",
      name: BLOG_AUTHOR,
      jobTitle: BLOG_AUTHOR_ROLE,
      url: `${SITE}/about`,
      worksFor: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Coreframe Cloud" },
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "Coreframe Cloud",
      logo: { "@type": "ImageObject", url: `${SITE}/icon.png` },
    },
  };

  return (
    <div className="relative min-h-screen text-ink">
      <JsonLd data={posting} />
      <JsonLd
        data={breadcrumbList([
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      {faqs.length ? <JsonLd data={faqPage(faqs)} /> : null}

      {post.draft ? (
        <div className="bg-ink px-5 py-2.5 text-center font-medium text-[12px] tracking-[0.08em] text-white uppercase">
          Draft, not published. Visible on preview builds only, and not indexed.
        </div>
      ) : null}

      <section
        className="cf-section cf-pagehero px-5"
        style={
          post.pageHeroBg
            ? {
                background: `linear-gradient(100deg in oklch, rgb(11 13 17 / 0.96) 0%, rgb(11 13 17 / 0.9) 55%, rgb(11 13 17 / 0.8) 100%), url("${post.pageHeroBg}") center 30% / cover no-repeat, var(--color-night)`,
              }
            : undefined
        }
      >
        <div className="cf-col">
              <nav aria-label="Breadcrumb" className="mb-6 tabular-nums text-[13px] tracking-[0.04em] text-ink-3">
                <Link href="/blog" className="hover:text-ink">
                  Blog
                </Link>
                <span aria-hidden> / </span>
                <span>{post.eyebrow}</span>
              </nav>
          
              <h1 className="cf-display">{post.title}</h1>
          
              {/* 13 px (phone rule, 31 Oct 2026) and the "Updated" date when the post has one
                  (site review, 23 Dec 2026): readers and answer engines both look for how fresh a page is. */}
              <p className="mt-5 tabular-nums text-[13px] leading-6 tracking-[0.04em] text-ink-3">
                {BLOG_AUTHOR}, {BLOG_AUTHOR_ROLE} · <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
                {post.dateModified && post.dateModified.slice(0, 10) !== post.datePublished.slice(0, 10) ? (
                  <>
                    {" "}· Updated <time dateTime={post.dateModified}>{formatDate(post.dateModified)}</time>
                  </>
                ) : null}{" "}
                · {minutes} min read
              </p>
        </div>
      </section>
      <main className="cf-section px-5">
        <article className="cf-col">
          <figure>
            <ViewTransition name={`blog-hero-${post.slug}`} share="cf-morph">
            <Image
              src={post.hero.src}
              alt={post.hero.alt}
              width={post.hero.width}
              height={post.hero.height}
              priority
              sizes="(max-width: 720px) 100vw, 680px"
              className="h-auto w-full rounded-cf border border-rule bg-paper-2"
            />
            </ViewTransition>
            {post.hero.caption ? (
              <figcaption className="mt-2.5 text-[13px] leading-5 text-ink-3">{post.hero.caption}</figcaption>
            ) : null}
            {post.credit ? <p className="mt-1.5 text-[12px] leading-5 text-ink-3">{post.credit}</p> : null}
          </figure>

          <p className="cf-lead mt-8 text-ink">{plainText(answer)}</p>

          {(() => {
            // A way forward mid-post, before the third section (or the second
            // when the post has only two). Owner approved 30 Nov 2026.
            const blocks = post.body(ctx).filter((b): b is Block => Boolean(b));
            const h2s = blocks.map((b, i) => (b.type === "h2" ? i : -1)).filter((i) => i > 0);
            const at = h2s[1] ?? h2s[0] ?? -1;
            const mid = midCtaFor(post);
            if (at < 0) return <ArticleBody blocks={blocks} />;
            return (
              <>
                <ArticleBody blocks={blocks.slice(0, at)} />
                <MidCta {...mid} cta={`to_home_blog_mid:${post.slug}`.slice(0, 40)} />
                <ArticleBody blocks={blocks.slice(at)} />
              </>
            );
          })()}

          {faqs.length ? (
            <section className="mt-16 border-t border-rule pt-10">
              <h2 className="cf-section-title">Questions</h2>
              <FaqList items={faqs} openFirst heading className="mt-6" />
            </section>
          ) : null}

          <BlogCta
            ctx={ctx}
            cta={`to_home_blog:${post.slug}`.slice(0, 40)}
            starter={starterOfferFor(rateCard?.starter_offer, currency)}
            currency={currency}
          />

          {/* Author note (owner, 27 Dec 2026): a named person, for readers and for search. */}
          <aside className="mt-14 border-t border-rule pt-8" aria-label="About the author">
            <p className="cf-eyebrow mb-2">About the author</p>
            <p className="text-[15px] leading-6 text-ink-2">
              <Link href="/about" className="font-semibold text-ink hover:underline">{BLOG_AUTHOR}</Link>, {BLOG_AUTHOR_ROLE}. {BLOG_AUTHOR_BIO.replace(`${BLOG_AUTHOR} is `, "").replace(/^the/, "The")}
            </p>
          </aside>

          <nav className="mt-10 border-t border-rule pt-8" aria-label="Related pages">
            <GuideUpLink path={`/blog/${post.slug}`} className="mb-4 text-ink" />
            <RenderFasterLink path={`/blog/${post.slug}`} className="mb-4 text-ink" />
            <p className="cf-eyebrow mb-4">Related</p>
            <ul className="space-y-1">
              {post.related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="inline-flex min-h-[44px] items-center text-blue hover:underline">
                    {r.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Owner, 16 Nov 2026: one quiet "preferred source" link per post. */}
          <div className="mt-10 border-t border-rule pt-8">
            <PreferredSourceButton />
          </div>
        </article>
      </main>
    </div>
  );
}
