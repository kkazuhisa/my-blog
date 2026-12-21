import Link from "next/link";
import type { PostMeta } from "@/lib/notion";

export function PostCard({ post }: { post?: PostMeta }) {
  if (!post) return null;

  return (
    <li className="post-card">
      <Link href={`/posts/${post.slug}`}>
        {post.coverImage ? (
          <img src={post.coverImage} alt={post.title} className="post-card-thumb" />
        ) : (
          <div className="post-card-noimg" aria-label="画像なし">
            NO IMG
          </div>
        )}

        <div className="post-card-body">
          <div className="post-meta">
            {post.date && <time>{post.date}</time>}
            {post.category && <span className={`post-category post-category--${post.categoryColor}`}>{post.category}</span>}
          </div>
          <p className="post-card-title">{post.title}</p>
          {post.tags?.length > 0 && (
            <div className="post-tags">
              {post.tags.map((tag) => (
                <span key={tag} className="post-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </li>
  );
}
