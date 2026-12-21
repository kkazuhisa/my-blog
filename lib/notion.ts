import { Client } from "@notionhq/client";
import { cacheLife } from "next/cache";
import type { CarouselSlide } from "@/components/HeroCarousel";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

export interface PostMeta {
  id: string;
  title: string;
  slug: string;
  coverImage: string | null;
  date: string;
  category: string | null;
  categoryColor: string;
  tags: string[];
  description: string;
}

function extractCoverUrl(page: any): string | null {
  const pageCover = page.cover?.external?.url ?? page.cover?.file?.url;
  const propFile = page.properties?.Cover?.files?.[0];
  const propCover = propFile?.external?.url ?? propFile?.file?.url;
  return pageCover ?? propCover ?? null;
}

export async function getPublishedPosts(): Promise<PostMeta[]> {
  "use cache";
  cacheLife("minutes");

  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID!;

  const res = await notion.dataSources.query({
    data_source_id: dataSourceId,
    filter: {
      property: "Published",
      checkbox: { equals: true },
    },
    sorts: [
      {
        property: "Date",
        direction: "descending",
      },
    ],
  });

  return res.results.map((page: any) => {
    const titleProp = page.properties?.Title ?? page.properties?.["名前"] ?? page.properties?.Name;

    const rawSlug = page.properties?.Slug?.rich_text?.[0]?.plain_text ?? page.properties?.slug?.rich_text?.[0]?.plain_text ?? page.id;

    const rawDate = page.properties?.Date?.date?.start ?? page.created_time;
    const formattedDate = rawDate ? rawDate.slice(0, 10) : "";

    const category = page.properties?.Category?.select?.name ?? null;
    const categoryColor = page.properties?.Category?.select?.color ?? "default";
    const tags = page.properties?.Tags?.multi_select?.map((t: any) => t.name) ?? [];
    const description = page.properties?.Description?.rich_text?.[0]?.plain_text ?? "";

    return {
      id: page.id,
      title: titleProp?.title?.[0]?.plain_text ?? "無題",
      slug: rawSlug.trim(),
      coverImage: extractCoverUrl(page),
      date: formattedDate,
      category,
      categoryColor,
      tags,
      description,
    };
  });
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");

  const posts = await getPublishedPosts();
  const index = posts.findIndex((p) => p.slug.trim().toLowerCase() === slug.trim().toLowerCase());
  if (index === -1) return null;

  const target = posts[index];
  const prevPost = index > 0 ? posts[index - 1] : null;
  const nextPost = index < posts.length - 1 ? posts[index + 1] : null;

  const blockRes = await notion.blocks.children.list({
    block_id: target.id,
  });

  const blocksWithChildren = await Promise.all(
    blockRes.results.map(async (block: any) => {
      if (block.type === "table" && block.has_children) {
        const rowRes = await notion.blocks.children.list({
          block_id: block.id,
        });
        return { ...block, children: rowRes.results };
      }
      return block;
    }),
  );

  return {
    ...target,
    blocks: blocksWithChildren,
    prevPost,
    nextPost,
  };
}

export async function getCarouselSlides(): Promise<CarouselSlide[]> {
  "use cache";
  cacheLife("minutes");

  const dataSourceId = process.env.NOTION_CAROUSEL_DATA_SOURCE_ID;
  if (!dataSourceId) return [];

  const res = await notion.dataSources.query({
    data_source_id: dataSourceId,
    filter: {
      property: "Published",
      checkbox: { equals: true },
    },
    sorts: [
      {
        property: "Order",
        direction: "ascending",
      },
    ],
  });

  return res.results.map((page: any) => {
    const titleProp = page.properties?.Title ?? page.properties?.["名前"] ?? page.properties?.Name;

    const propFile = page.properties?.Image?.files?.[0];
    const image = propFile?.file?.url ?? propFile?.external?.url ?? page.cover?.file?.url ?? page.cover?.external?.url ?? "";

    return {
      id: page.id,
      title: titleProp?.title?.[0]?.plain_text ?? "",
      image,
      link: page.properties?.Link?.url ?? "",
    };
  });
}

export async function getAboutPage() {
  "use cache";
  cacheLife("minutes");

  const pageId = process.env.NOTION_ABOUT_PAGE_ID;
  if (!pageId) return null;

  const [page, blockRes] = await Promise.all([notion.pages.retrieve({ page_id: pageId }) as Promise<any>, notion.blocks.children.list({ block_id: pageId })]);

  const titleProp = page.properties?.title ?? page.properties?.Title ?? page.properties?.["名前"] ?? page.properties?.Name;

  const blocksWithChildren = await Promise.all(
    blockRes.results.map(async (block: any) => {
      if (block.type === "table" && block.has_children) {
        const rowRes = await notion.blocks.children.list({
          block_id: block.id,
        });
        return { ...block, children: rowRes.results };
      }
      return block;
    }),
  );

  return {
    title: titleProp?.title?.[0]?.plain_text ?? "このサイトについて",
    coverImage: extractCoverUrl(page),
    blocks: blocksWithChildren,
  };
}
