import { Suspense } from "react";
import Link from "next/link";
import { getPublishedPosts } from "@/lib/notion";
import { PostCard } from "@/components/PostCard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "記事一覧",
  description: "公開されているすべての記事一覧です。",
};

type QueryParams = Promise<{ page?: string; category?: string; tag?: string }>;

async function PostsView({ searchParams }: { searchParams: QueryParams }) {
  const { page, category, tag } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);
  const limit = 8;
  const rows = await getPublishedPosts();
  const catList = Array.from(new Set(rows.map((r) => r.category).filter((v): v is string => !!v)));
  const tagList = Array.from(new Set(rows.flatMap((r) => r.tags)));
  const hitRows = rows.filter((r) => (!category || r.category === category) && (!tag || r.tags.includes(tag)));
  const maxPage = Math.max(1, Math.ceil(hitRows.length / limit));
  const pagedRows = hitRows.slice((pageNum - 1) * limit, pageNum * limit);
  const pageLink = (n: number) => {
    const sp = new URLSearchParams({ page: String(n) });
    if (category) sp.set("category", category);
    if (tag) sp.set("tag", tag);
    return `/posts?${sp.toString()}`;
  };

  return (
    <>
      <div className="filter-panel">
        {catList.length > 0 && (
          <div className="filter-row">
            <span className="filter-label">カテゴリ:</span>
            <Link href="/posts" className={`filter-chip ${!category && !tag ? "is-active" : ""}`}>
              すべて
            </Link>
            {catList.map((c) => (
              <Link key={c} href={category === c ? "/posts" : `/posts?category=${encodeURIComponent(c)}`} className={`filter-chip ${category === c ? "is-active" : ""}`}>
                {c}
              </Link>
            ))}
          </div>
        )}
        {tagList.length > 0 && (
          <div className="filter-row">
            <span className="filter-label">タグ:</span>
            {tagList.map((t) => (
              <Link key={t} href={tag === t ? "/posts" : `/posts?tag=${encodeURIComponent(t)}`} className={`filter-chip ${tag === t ? "is-active" : ""}`}>
                #{t}
              </Link>
            ))}
          </div>
        )}
      </div>
      <ul className="post-grid">
        {pagedRows.map((r) => (
          <PostCard key={r.id} post={r} />
        ))}
      </ul>
      <nav className="pagination">
        {pageNum > 1 && (
          <Link href={pageLink(pageNum - 1)} className="btn-outline">
            ← 前へ
          </Link>
        )}
        <span>
          {pageNum} / {maxPage}
        </span>
        {pageNum < maxPage && (
          <Link href={pageLink(pageNum + 1)} className="btn-outline">
            次へ →
          </Link>
        )}
      </nav>
    </>
  );
}

export default function ListPage({ searchParams }: { searchParams: QueryParams }) {
  return (
    <main>
      <h1>記事一覧</h1>
      <Suspense fallback={<p>読み込み中...</p>}>
        <PostsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
