import type { Metadata } from "next";
import Link from "next/link";
import { getAboutPage } from "@/lib/notion";
import { NotionRenderer } from "@/components/NotionRenderer";

export const metadata: Metadata = {
  title: "このサイトについて",
  description: "My Notion Blogの運営目的やプロフィールについての紹介ページです。",
};

export default async function AboutPage() {
  const about = await getAboutPage();

  return (
    <main>
      <article className="post-article">
        <h1>{about?.title ?? "このサイトについて"}</h1>

        {about?.coverImage && <img src={about.coverImage} alt={about.title} className="post-article-cover" />}

        {about ? (
          <NotionRenderer blocks={about.blocks} />
        ) : (
          <p>
            <code>.env.local</code> に <code>NOTION_ABOUT_PAGE_ID</code> を設定すると、Notionページの内容が表示されます。
          </p>
        )}

        <div className="posts-more">
          <Link href="/" className="btn-outline">
            ← トップページへ戻る
          </Link>
        </div>
      </article>
    </main>
  );
}
