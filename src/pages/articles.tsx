import { useEffect, useState } from "react";
import { fetchArticle, fetchArticles, formatArticleDate, type Article, type ArticleType } from "../data/articles";
import ArticleRenderer from "../components/ArticleRenderer";
import DigitalMagazine from "../components/DigitalMagazine";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/manrope/600.css";
import "../template-styling/editorial-theme.css";
import "./articles.css";

export default function ArticlesPage() {
  const slug = window.location.pathname.replace(/^\/articles\/?/, "");
  const requestedType = new URLSearchParams(window.location.search).get("type");
  const selectedType: ArticleType | "all" =
    requestedType === "f1" || requestedType === "motogp" ? requestedType : "all";
  const [articles, setArticles] = useState<Article[]>([]);
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const request = slug
      ? fetchArticle(decodeURIComponent(slug)).then((item) => {
        if (item.status !== "published") throw new Error("This article could not be found.");
        if (active) setArticle(item);
      })
      : fetchArticles("published", selectedType === "all" ? undefined : selectedType).then((items) => {
        if (active) setArticles(items);
      });
    request
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Articles could not be loaded.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, selectedType]);

  if (
    slug
    && article
    && (article.presentation?.layout ?? "modern-magazine") === "modern-magazine"
  ) {
    return <DigitalMagazine article={article} showBackLink />;
  }

  return (
    <main className="articles-page editorial-theme" data-theme="light">
      <header className="articles-header">
        <a className="articles-brand" href="/">INCH <i>OF</i> GRIP</a>
        <span>THE JOURNAL / STORIES</span>
        <a href="/">BACK TO HOME</a>
      </header>
      {slug && article ? (
        <ArticleRenderer article={article} showBackLink />
      ) : !slug ? (
        <section className="articles-index">
          <div className="articles-intro"><span className="articles-kicker">INDEPENDENTLY DRIVEN. ALWAYS ON THE LIMIT.</span><h1>THE<br /><em>JOURNAL.</em></h1><p>Stories, analysis and opinion from every inch of motorsport.</p></div>
          <nav className="article-type-filter" aria-label="Filter stories by championship">
            <a href="/articles" aria-current={selectedType === "all" ? "page" : undefined}>ALL STORIES</a>
            <a href="/articles?type=f1" aria-current={selectedType === "f1" ? "page" : undefined}>FORMULA 1</a>
            <a href="/articles?type=motogp" aria-current={selectedType === "motogp" ? "page" : undefined}>MOTOGP</a>
          </nav>
          {isLoading ? <p className="articles-state">Loading articles…</p> : error ? <p className="articles-state articles-state--error" role="alert">{error}</p> : articles.length ? (
            <div className="articles-grid">
              {articles.map((item) => (
                <a className="article-card" href={`/articles/${encodeURIComponent(item.slug)}`} key={item.slug}>
                  <img src={item.coverImage} alt="" loading="lazy" />
                  <div className="article-card-copy">
                    <span className="article-card-category">{item.type === "motogp" ? "MOTOGP" : "FORMULA 1"} / {item.category}</span>
                    <h2>{item.title}</h2>
                    <p>{item.summary || item.content.find((block) => block.text)?.text || "Read the latest from Inch of Grip."}</p>
                    <span className="article-card-meta">{formatArticleDate(item.publishedAt ?? item.createdAt)} <b>READ STORY ↗</b></span>
                  </div>
                </a>
              ))}
            </div>
          ) : <p className="articles-state">No stories published yet. Check back soon.</p>}
        </section>
      ) : isLoading ? <p className="articles-state">Loading article…</p> : error ? <p className="articles-state articles-state--error" role="alert">{error}</p> : null}
      <footer className="articles-footer"><a href="/">INCH <i>OF</i> GRIP</a><span>EVERY INPUT. EVERY INCH.</span></footer>
    </main>
  );
}
