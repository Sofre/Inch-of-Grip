import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { formatArticleDate, type Article, type ArticleContentBlock } from "../data/articles";
import { normalizeArticlePresentation } from "../data/article-presentations";
import { ArticleBlockView } from "./ArticleRenderer";
import "./DigitalMagazine.css";

type MagazineArticle = Pick<
  Article,
  "title" | "content" | "coverImage" | "category" | "type" | "author" | "createdAt"
> & {
  summary?: string;
  coverImageCredit?: string;
  publishedAt?: string | null;
  presentation?: Article["presentation"];
};

interface DigitalMagazineProps {
  article: MagazineArticle;
  showBackLink?: boolean;
  preview?: boolean;
}

type MagazineCssProperties = CSSProperties & Record<`--magazine-${string}`, string>;

function blockLabel(block: ArticleContentBlock, index: number): string {
  return block.title?.trim()
    || (block.type === "heading" ? block.text?.trim() : "")
    || (block.type === "image-text" ? block.title?.trim() : "")
    || `Section ${String(index + 1).padStart(2, "0")}`;
}

function readingTime(article: MagazineArticle): number {
  const text = [
    article.summary ?? "",
    ...article.content.map((block) => `${block.title ?? ""} ${block.text ?? ""} ${block.secondText ?? ""}`),
  ].join(" ");
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 220));
}

export default function DigitalMagazine({
  article,
  showBackLink = false,
  preview = false,
}: DigitalMagazineProps) {
  const presentation = normalizeArticlePresentation(article.presentation);
  const magazine = presentation.magazine;
  const spreadCount = Math.max(1, Math.ceil(article.content.length / 2));
  const [spread, setSpread] = useState(magazine.coverEnabled ? -1 : 0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const readingMinutes = useMemo(() => readingTime(article), [article]);
  const progress = spread < 0 ? 0 : Math.min(100, ((spread + 1) / spreadCount) * 100);
  const vars = {
    "--magazine-accent": presentation.colors.accent,
    "--magazine-background": presentation.colors.background,
    "--magazine-surface": presentation.colors.surface,
    "--magazine-text": presentation.colors.text,
    "--magazine-secondary": presentation.colors.secondaryText,
    "--magazine-technical": presentation.colors.technical,
    "--magazine-columns": magazine.heroProportion === "55-45" ? "1.1fr .9fr" : "1fr 1fr",
  } as MagazineCssProperties;

  useEffect(() => {
    setSpread(magazine.coverEnabled ? -1 : 0);
  }, [magazine.coverEnabled]);

  useEffect(() => {
    if (preview) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSpread((current) => Math.min(spreadCount - 1, current < 0 ? 0 : current + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSpread((current) => Math.max(magazine.coverEnabled ? -1 : 0, current - 1));
      } else if (event.key.toLowerCase() === "f") {
        setIsFullscreen((current) => !current);
      } else if (event.key === "Escape") {
        setIsFullscreen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [magazine.coverEnabled, preview, spreadCount]);

  const currentPages = spread >= 0
    ? article.content.slice(spread * 2, spread * 2 + 2)
    : [];
  const pageIndices = spread >= 0 ? [spread * 2, spread * 2 + 1] : [];
  const typeLabel = article.type === "motogp" ? "MOTOGP" : "FORMULA 1";

  return (
    <main
      className={`digital-magazine${isFullscreen ? " is-fullscreen" : ""}${preview ? " is-preview" : ""}${spread === -1 && magazine.coverEnabled ? " is-on-cover" : ""}`}
      data-mode={presentation.mode}
      data-typography={presentation.typography}
      data-image-side={magazine.heroImageSide}
      data-proportion={magazine.heroProportion}
      style={vars}
    >
      {!preview && <div className="digital-magazine__progress" role="progressbar" aria-label="Magazine reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{ width: `${progress}%` }} /></div>}
      <header className="digital-magazine__toolbar">
        {showBackLink ? <a href="/articles">← JOURNAL</a> : <a href="/" aria-label="Inch of Grip home">INCH <i>OF</i> GRIP</a>}
        <span>DIGITAL ISSUE / {magazine.issueNumber}</span>
        {!preview && <button type="button" onClick={() => setIsFullscreen((current) => !current)} aria-pressed={isFullscreen}>{isFullscreen ? "EXIT FULLSCREEN" : "FULLSCREEN"} <b>⤢</b></button>}
      </header>

      {spread === -1 && magazine.coverEnabled ? (
        <section className="magazine-cover" aria-label="Magazine cover">
          <figure className="magazine-cover__photograph">
            {article.coverImage ? <img src={article.coverImage} alt="" /> : <div className="magazine-cover__empty">MOTORSPORT / THE JOURNAL</div>}
            {article.coverImageCredit && <figcaption>PHOTO / {article.coverImageCredit}</figcaption>}
          </figure>
          <div className="magazine-cover__copy">
            <div className="magazine-cover__brand"><span>INCH <i>OF</i> GRIP</span><small>INDEPENDENT MOTORSPORT JOURNAL</small></div>
            <div className="magazine-cover__issue"><span>ISSUE</span><strong>{magazine.issueNumber}</strong></div>
            <p className="magazine-cover__category">{typeLabel} / {article.category}</p>
            <h1>{article.title || "Your headline goes here"}</h1>
            <p className="magazine-cover__summary">{article.summary || "A closer look at every detail behind performance."}</p>
            <div className="magazine-cover__byline"><span>{article.author || "AUTHOR"} / {formatArticleDate(article.publishedAt ?? article.createdAt)}</span><span>{readingMinutes} MIN READ</span></div>
            <button type="button" className="magazine-open-button" onClick={() => setSpread(0)}>OPEN THE ISSUE <span>→</span></button>
          </div>
        </section>
      ) : (
        <>
          <nav className="magazine-contents" aria-label="Table of contents">
            <details>
              <summary>CONTENTS <span>{article.content.length} PAGES</span></summary>
              <ol>
                {article.content.map((block, index) => (
                  <li key={block.id ?? index}>
                    <button type="button" onClick={() => setSpread(Math.floor(index / 2))}>
                      <span>{String(index + 1).padStart(2, "0")}</span>{blockLabel(block, index)}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          </nav>
          <section className="magazine-spread" aria-label={`Magazine spread ${spread + 1} of ${spreadCount}`} key={spread}>
            {currentPages.map((block, index) => {
              const pageIndex = pageIndices[index];
              return (
                <article className="magazine-page" data-composition={block.composition ?? "standard"} key={block.id ?? pageIndex}>
                  <header className="magazine-page__running-head"><span>INCH OF GRIP / {typeLabel}</span><span>{magazine.issueNumber} / {String(pageIndex + 1).padStart(2, "0")}</span></header>
                  <div className="magazine-page__content">
                    <ArticleBlockView block={block} index={pageIndex} />
                  </div>
                  <footer className="magazine-page__number"><span>INCH OF GRIP — {magazine.issueNumber}</span><b>{String(pageIndex + 1).padStart(2, "0")}</b></footer>
                </article>
              );
            })}
            {currentPages.length === 1 && <article className="magazine-page magazine-page--empty"><span>INCH OF GRIP / END OF SPREAD</span></article>}
            {!currentPages.length && <article className="magazine-page magazine-page--empty"><span>ADD MAGAZINE PAGES IN THE EDITORIAL DESK</span></article>}
          </section>
          <div className="magazine-navigation">
            <button type="button" disabled={spread <= (magazine.coverEnabled ? -1 : 0)} onClick={() => setSpread((current) => Math.max(magazine.coverEnabled ? -1 : 0, current - 1))}>← PREVIOUS</button>
            <span>{spread < 0 ? "COVER" : `SPREAD ${spread + 1} / ${spreadCount}`}</span>
            <button type="button" disabled={spread >= spreadCount - 1} onClick={() => setSpread((current) => Math.min(spreadCount - 1, current + 1))}>NEXT →</button>
          </div>
        </>
      )}
      {!preview && <footer className="digital-magazine__footer">INCH OF GRIP <i>—</i> EVERY INPUT. EVERY INCH.</footer>}
    </main>
  );
}
