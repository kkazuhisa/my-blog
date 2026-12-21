import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPostBySlug } from "@/lib/notion";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  const heading = post?.title ?? "My Notion Blog";
  const badge = post?.category ?? "";

  const fontData = await readFile(join(process.cwd(), "assets/NotoSansJP-Bold.woff"));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: "#6b564c",
        padding: 36,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f4f2",
          borderRadius: 20,
          padding: "48px 56px",
          border: "2px solid #dfd6d0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {badge && (
            <span
              style={{
                backgroundColor: "#78350f",
                color: "#ffffff",
                fontSize: 24,
                padding: "6px 20px",
                borderRadius: 999,
              }}
            >
              {badge}
            </span>
          )}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: heading.length > 35 ? 44 : 54,
            fontWeight: 700,
            color: "#1f2937",
            lineHeight: 1.35,
          }}
        >
          {heading}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            fontSize: 26,
            fontWeight: 700,
            color: "#78350f",
          }}
        >
          My Notion Blog
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Noto Sans JP",
          data: fontData,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
