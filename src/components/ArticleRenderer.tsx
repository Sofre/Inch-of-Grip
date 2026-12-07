import type { CSSProperties } from "react";
import { formatArticleDate, type Article, type ArticleContentBlock } from "../data/articles";
import { normalizeArticlePresentation } from "../data/article-presentations";
import "../template-styling/article-styles/modern-magazine.css";
import "../template-styling/article-styles/technical-report.css";
import "../template-styling/article-styles/minimal-editorial.css";
import "../template-styling/article-styles/race-report.css";
import "./ArticleRenderer.css";

type ArticlePreview = Pick<Article, "title" | "content" | "coverImage" | "category" | "type" | "author"> & {
  createdAt: string;
  summary?: string;
  coverImageCredit?: string;
  publishedAt?: string | null;
  presentation?: Article["presentation"];
};

interface ArticleRendererProps {
  article: ArticlePreview;
  showBackLink?: boolean;
}

type ArticleCssProperties = CSSProperties & Record<
  `--article-${string}`,
  string
>;

function splitRows(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((row) => row.split("|").map((cell) => cell.trim()))
    .filter((row) => row.some(Boolean));
}

function renderTelemetry(text: string, key: string) {
  const data = splitRows(text)
    .map(([label, rawValue]) => ({ label, value: Number(rawValue) }))
    .filter((point) => point.label && Number.isFinite(point.value));
  if (!data.length) return null;

  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = data.map((point, index) => ({
    x: data.length === 1 ? 300 : 24 + index * 552 / (data.length - 1),
    y: 145 - (point.value - min) / range * 112,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <figure className="article-layout__telemetry" key={key}>
      <svg viewBox="0 0 600 180" role="img" aria-label="Telemetry values chart">
        <title>Telemetry values by sample</title>
        <path d="M24 145H576M24 89H576M24 33H576" className="telemetry-grid-line" />
        <polyline points={line} className="telemetry-line" />
        {points.map((point, index) => (
          <circle cx={point.x} cy={point.y} r="4" className="telemetry-point" key={index}>
            <title>{`${data[index].label}: ${data[index].value}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption>{data[0].label} → {data[data.length - 1].label} / {min}–{max}</figcaption>
    </figure>
  );
}

export function ArticleBlockView({ block, index }: { block: ArticleContentBlock; index: number }) {
  const key = `${block.type ?? "paragraph"}-${index}`;
  switch (block.type) {
    case "heading":
      return block.text ? <h2 key={key}>{block.text}</h2> : null;
    case "quote":
      return block.text ? <blockquote key={key}>{block.text}</blockquote> : null;
    case "image":
    case "technical-diagram":
      return block.src ? (
        <figure className={`article-layout__inline-image${block.type === "technical-diagram" ? " article-layout__diagram" : ""}`} key={key}>
          <img src={block.src} alt={block.alt ?? ""} loading="lazy" />
          {block.caption && <figcaption>{block.caption}</figcaption>}
          {block.credit && <figcaption>IMAGE CREDIT / {block.credit}</figcaption>}
        </figure>
      ) : null;
    case "image-text":
      return (
        <section className="article-layout__image-text" data-composition={block.composition ?? "image-left"} key={key}>
          {block.src && <figure><img src={block.src} alt={block.alt ?? ""} loading="lazy" />{block.caption && <figcaption>{block.caption}</figcaption>}{block.credit && <figcaption>IMAGE CREDIT / {block.credit}</figcaption>}</figure>}
          <div>{block.title && <h2>{block.title}</h2>}{block.text && <p>{block.text}</p>}</div>
        </section>
      );
    case "two-column":
      return (
        <section className="article-layout__two-column" key={key}>
          {block.title && <h2>{block.title}</h2>}
          <div><p>{block.text}</p><p>{block.secondText}</p></div>
        </section>
      );
    case "observation":
      return block.text ? <aside className="article-layout__observation" key={key}><span>ENGINEERING OBSERVATION / {String(index + 1).padStart(2, "0")}</span><p>{block.text}</p></aside> : null;
    case "image-gallery": {
      const images = splitRows(block.text ?? "").map(([src, caption, credit]) => ({ src, caption, credit })).filter((image) => image.src);
      return images.length ? (
        <div className="article-layout__gallery" data-composition={block.composition ?? "standard"} key={key}>
          {images.map((image, imageIndex) => (
            <figure key={`${image.src}-${imageIndex}`}>
              <img src={image.src} alt="" loading="lazy" />
              {image.caption && <figcaption>{image.caption}</figcaption>}
              {image.credit && <figcaption>IMAGE CREDIT / {image.credit}</figcaption>}
            </figure>
          ))}
        </div>
      ) : null;
    }
    case "data-table": {
      const rows = splitRows(block.text ?? "");
      if (!rows.length) return null;
      const [headings, ...body] = rows;
      return (
        <div className="article-layout__table-wrap" key={key}>
          <table>
            <thead><tr>{headings.map((cell, cellIndex) => <th key={`${cell}-${cellIndex}`}>{cell}</th>)}</tr></thead>
            <tbody>{body.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {headings.map((_, cellIndex) => <td key={cellIndex}>{row[cellIndex] ?? "—"}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      );
    }
    case "timeline": {
      const entries = splitRows(block.text ?? "");
      return entries.length ? (
        <ol className="article-layout__timeline" key={key}>
          {entries.map(([time, event], eventIndex) => (
            <li key={`${time}-${eventIndex}`}><time>{time}</time><span>{event}</span></li>
          ))}
        </ol>
      ) : null;
    }
    case "telemetry-chart":
      return renderTelemetry(block.text ?? "", key);
    default:
      return block.text ? <p key={key}>{block.text}</p> : null;
  }
}

export default function ArticleRenderer({ article, showBackLink = false }: ArticleRendererProps) {
  const presentation = normalizeArticlePresentation(article.presentation);
  const style = {
    "--article-accent": presentation.colors.accent,
    "--article-background": presentation.colors.background,
    "--article-surface": presentation.colors.surface,
    "--article-text": presentation.colors.text,
    "--article-secondary": presentation.colors.secondaryText,
    "--article-technical": presentation.colors.technical,
  } as ArticleCssProperties;
  const typeLabel = article.type === "motogp" ? "MOTOGP" : "FORMULA 1";

  return (
    <article
      className="article-layout"
      data-layout={presentation.layout}
      data-mode={presentation.mode}
      data-typography={presentation.typography}
      style={style}
    >
      {showBackLink && <a className="article-layout__back" href="/articles">← ALL ARTICLES</a>}
      <header className="article-layout__header">
        <div className="article-layout__eyebrow"><span>INCH OF GRIP</span><i />{typeLabel}<i />{article.category}</div>
        <h1>{article.title || "Your article headline"}</h1>
        <div className="article-layout__meta">
          <span>{formatArticleDate(article.publishedAt ?? article.createdAt)}</span>
          <span>BY {article.author || "AUTHOR"}</span>
        </div>
      </header>
      {article.coverImage ? (
        <figure className="article-layout__hero">
          <img src={article.coverImage} alt="" />
          <figcaption>{presentation.layout === "technical-report" ? "FIG. 01 / ARTICLE FEATURE IMAGE" : "INCH OF GRIP / THE JOURNAL"}</figcaption>
        </figure>
      ) : (
        <div className="article-layout__image-placeholder">ARTICLE IMAGE PREVIEW</div>
      )}
      {presentation.layout === "technical-report" && (
        <section className="article-layout__blueprint-data" aria-label="Article technical information">
          <span>REPORT / 01</span><span>DISCIPLINE / {typeLabel}</span><span>CLASSIFICATION / {article.category || "GENERAL"}</span>
        </section>
      )}
      {presentation.layout === "race-report" && (
        <section className="article-layout__race-strip" aria-label="Race report details">
          <span>RACE WEEKEND REPORT</span><span>{article.category || "EVENT DETAILS"}</span><span>{typeLabel}</span>
        </section>
      )}
      <div className="article-layout__body">
        {article.content.length
          ? article.content.map((block, index) => <ArticleBlockView block={block} index={index} key={block.id ?? `${block.type ?? "paragraph"}-${index}`} />)
          : <p className="article-layout__placeholder">Article content will appear here.</p>}
      </div>
      <footer className="article-layout__footer">INDEPENDENTLY DRIVEN. ALWAYS ON THE LIMIT.</footer>
    </article>
  );
}
