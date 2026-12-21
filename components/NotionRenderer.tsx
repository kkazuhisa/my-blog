import React from "react";

const COLOR_MAP: Record<string, React.CSSProperties> = {
  gray: { color: "#787774" },
  brown: { color: "#9f6b53" },
  orange: { color: "#d9730d" },
  yellow: { color: "#cb912f" },
  green: { color: "#448361" },
  blue: { color: "#337ea9" },
  purple: { color: "#9065b0" },
  pink: { color: "#c14c8a" },
  red: { color: "#d44c47" },
  gray_background: { backgroundColor: "#f1f1ef", padding: "2px 4px", borderRadius: "3px" },
  brown_background: { backgroundColor: "#ffb18131", padding: "2px 4px", borderRadius: "3px" },
  orange_background: { backgroundColor: "#fbecdd", padding: "2px 4px", borderRadius: "3px" },
  yellow_background: { backgroundColor: "#fbf3db", padding: "2px 4px", borderRadius: "3px" },
  green_background: { backgroundColor: "#edf3ec", padding: "2px 4px", borderRadius: "3px" },
  blue_background: { backgroundColor: "#439bff3d", padding: "2px 4px", borderRadius: "3px" },
  purple_background: { backgroundColor: "#f6f3f9", padding: "2px 4px", borderRadius: "3px" },
  pink_background: { backgroundColor: "#faf1f5", padding: "2px 4px", borderRadius: "3px" },
  red_background: { backgroundColor: "#fdebec", padding: "2px 4px", borderRadius: "3px" },
};

function RichText({ items }: { items?: any[] }) {
  if (!items || items.length === 0) return null;

  return (
    <>
      {items.map((item, idx) => {
        const { bold, italic, strikethrough, underline, code, color } = item.annotations ?? {};
        const style: React.CSSProperties = {
          ...(color && color !== "default" ? COLOR_MAP[color] : {}),
          fontWeight: bold ? "bold" : undefined,
          fontStyle: italic ? "italic" : undefined,
          textDecoration: [underline ? "underline" : "", strikethrough ? "line-through" : ""].filter(Boolean).join(" ") || undefined,
        };

        let content: React.ReactNode = item.plain_text;
        if (code) {
          content = <code style={{ backgroundColor: "#f3f4f6", padding: "2px 5px", borderRadius: "4px" }}>{content}</code>;
        }
        if (item.href) {
          content = (
            <a href={item.href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", color: "#2563eb" }}>
              {content}
            </a>
          );
        }

        return (
          <span key={idx} style={style}>
            {content}
          </span>
        );
      })}
    </>
  );
}
// 連続するリストアイテムを1つの配列にまとめるヘルパー関数
function groupListBlocks(blocks: any[]) {
  const grouped: any[] = [];

  for (const block of blocks) {
    const last = grouped[grouped.length - 1];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      // 直前の要素も同じ種類のリストなら同じグループに追加
      if (last && last.type === `${block.type}_group`) {
        last.items.push(block);
      } else {
        grouped.push({
          id: `group-${block.id}`,
          type: `${block.type}_group`,
          items: [block],
        });
      }
    } else {
      grouped.push(block);
    }
  }

  return grouped;
}

export function NotionRenderer({ blocks }: { blocks?: any[] }) {
  if (!blocks || blocks.length === 0) {
    return <p style={{ color: "#888" }}>本文ブロックが空です</p>;
  }

  // 描画前にリストをグループ化する
  const groupedBlocks = groupListBlocks(blocks);

  return (
    <div style={{ lineHeight: 1.8 }}>
      {groupedBlocks.map((block) => {
        const { id, type } = block;
        const val = block[type];

        switch (type) {
          // 箇条書きリスト（<ul>）
          case "bulleted_list_item_group":
            return (
              <ul
                key={id}
                style={{
                  listStyleType: "disc",
                  paddingLeft: "1.5em",
                  margin: "0.8em 0",
                }}
              >
                {block.items.map((item: any) => (
                  <li key={item.id} style={{ margin: "0.2em 0" }}>
                    <RichText items={item.bulleted_list_item.rich_text} />
                  </li>
                ))}
              </ul>
            );

          // 番号付きリスト（<ol>）
          case "numbered_list_item_group":
            return (
              <ol
                key={id}
                style={{
                  listStyleType: "decimal",
                  paddingLeft: "1.5em",
                  margin: "0.8em 0",
                }}
              >
                {block.items.map((item: any) => (
                  <li key={item.id} style={{ margin: "0.2em 0" }}>
                    <RichText items={item.numbered_list_item.rich_text} />
                  </li>
                ))}
              </ol>
            );

          case "paragraph":
            return (
              <p key={id} style={{ margin: "0.8em 0", minHeight: "1em" }}>
                <RichText items={val.rich_text} />
              </p>
            );
          case "heading_1":
            return (
              <h1 key={id}>
                <RichText items={val.rich_text} />
              </h1>
            );
          case "heading_2":
            return (
              <h2 key={id}>
                <RichText items={val.rich_text} />
              </h2>
            );
          case "heading_3":
            return (
              <h3 key={id}>
                <RichText items={val.rich_text} />
              </h3>
            );
          case "heading_4":
            return (
              <h4 key={id}>
                <RichText items={val.rich_text} />
              </h4>
            );
          case "to_do":
            return (
              <div key={id} style={{ display: "flex", alignItems: "center", gap: "0.5em", margin: "0.4em 0" }}>
                <input type="checkbox" checked={val.checked} readOnly />
                <span style={{ textDecoration: val.checked ? "line-through" : "none" }}>
                  <RichText items={val.rich_text} />
                </span>
              </div>
            );
          case "quote":
            return (
              <blockquote key={id} style={{ borderLeft: "4px solid #ccc", paddingLeft: "1em", margin: "1em 0" }}>
                <RichText items={val.rich_text} />
              </blockquote>
            );
          case "callout":
            return (
              <div key={id} style={{ padding: "1em", borderRadius: "6px", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", margin: "1em 0" }}>
                {val.icon?.emoji && <span style={{ marginRight: "0.5em" }}>{val.icon.emoji}</span>}
                <RichText items={val.rich_text} />
              </div>
            );
          case "code": {
            const rawCode = val.rich_text?.map((t: any) => t.plain_text).join("") ?? "";
            if (val.language === "html") {
              return <div key={id} style={{ margin: "1em 0" }} dangerouslySetInnerHTML={{ __html: rawCode }} />;
            }
            return (
              <pre
                key={id}
                style={{
                  backgroundColor: "#1e293b",
                  color: "#f8fafc",
                  padding: "1em",
                  borderRadius: "6px",
                  overflowX: "auto",
                  margin: "1em 0",
                  fontSize: "0.9em",
                }}
              >
                {val.language && <div style={{ fontSize: "0.75em", color: "#94a3b8", marginBottom: "0.5em" }}>{val.language}</div>}
                <code>{rawCode}</code>
              </pre>
            );
          }
          case "image": {
            const src = val.type === "external" ? val.external.url : val.file.url;
            return <img key={id} src={src} alt="" style={{ maxWidth: "100%", margin: "1em 0" }} />;
          }
          case "table": {
            const rows = block.children ?? [];
            const hasColHeader = val.has_column_header;
            const hasRowHeader = val.has_row_header;

            return (
              <div key={id} className="notion-table-wrap">
                <table className="notion-table">
                  <tbody>
                    {rows.map((row: any, rowIndex: number) => {
                      const cells: any[][] = row.table_row?.cells ?? [];
                      return (
                        <tr key={row.id}>
                          {cells.map((cell, cellIndex) => {
                            const isHeader = (hasColHeader && rowIndex === 0) || (hasRowHeader && cellIndex === 0);
                            const Tag = isHeader ? "th" : "td";
                            return (
                              <Tag key={cellIndex}>
                                <RichText items={cell} />
                              </Tag>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          }
          case "divider":
            return <hr key={id} style={{ margin: "1.5em 0" }} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
