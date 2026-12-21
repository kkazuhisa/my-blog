import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getPublishedPosts } from "@/lib/notion";
import { NotionRenderer } from "@/components/NotionRenderer";
import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  try {
    const { slug } = await params;
    const article = await getPostBySlug(decodeURIComponent(slug));

    if (!article) {
      return { title: "記事が見つかりません" };
    }

    const description = article.description || `${article.title}についての記事です。`;
    const url = `${SITE_URL}/posts/${article.slug}`;

    return {
      title: article.title,
      description,
      alternates: {
        canonical: url,
      },
      openGraph: {
        title: article.title,
        description,
        type: "article",
        url,
        publishedTime: article.date || undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: article.title,
        description,
      },
    };
  } catch {
    return { title: "My Notion Blog" };
  }
}

async function ArticleBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getPostBySlug(decodeURIComponent(slug));
  if (!article) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    datePublished: article.date || undefined,
    image: article.coverImage ? [article.coverImage] : undefined,
    description: article.description || undefined,
  };

  return (
    <article className="post-article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1>{article.title}</h1>

      <div className="post-meta post-article-meta">
        {article.date && <time>{article.date}</time>}
        {article.category && (
          <Link href={`/posts?category=${encodeURIComponent(article.category)}`} className={`post-category post-category--${article.categoryColor}`}>
            {article.category}
          </Link>
        )}
        {article.tags.map((t) => (
          <Link key={t} href={`/posts?tag=${encodeURIComponent(t)}`} className="post-tag">
            #{t}
          </Link>
        ))}
      </div>

      {article.coverImage && <img src={article.coverImage} alt={article.title} className="post-article-cover" />}

      <NotionRenderer blocks={article.blocks} />

      {(article.prevPost || article.nextPost) && (
        <nav className="post-nav" aria-label="記事ナビゲーション">
          {article.prevPost ? (
            <Link href={`/posts/${article.prevPost.slug}`} className="post-nav-item post-nav-item--prev" title={article.prevPost.title}>
              <span className="post-nav-arrow">←</span>
              <span className="post-nav-title">{article.prevPost.title}</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="post-nav-center">
            <Link href="/posts" className="btn-outline">
              記事一覧へ戻る
            </Link>
          </div>

          {article.nextPost ? (
            <Link href={`/posts/${article.nextPost.slug}`} className="post-nav-item post-nav-item--next" title={article.nextPost.title}>
              <span className="post-nav-title">{article.nextPost.title}</span>
              <span className="post-nav-arrow">→</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}
    </article>
  );
}

export default function SinglePostPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p>読み込み中...</p>}>
      <ArticleBody params={params} />
    </Suspense>
  );
}
