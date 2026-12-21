import Link from "next/link";
import { getPublishedPosts, getCarouselSlides } from "@/lib/notion";
import { HeroCarousel } from "@/components/HeroCarousel";
import { PostCard } from "@/components/PostCard";

export default async function HomePage() {
  const [slides, allPosts] = await Promise.all([getCarouselSlides(), getPublishedPosts()]);

  const latestPosts = allPosts.slice(0, 4);

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "My Notion Blog",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
      <HeroCarousel slides={slides} />

      <section>
        <h2>最新の記事</h2>
        <ul className="post-grid">
          {latestPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ul>

        <div className="posts-more">
          <Link href="/posts" className="btn-outline">
            記事一覧を見る →
          </Link>
        </div>
      </section>
    </main>
  );
}
