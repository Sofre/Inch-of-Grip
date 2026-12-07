import { useEffect, useState } from "react";
import { deleteArticle, fetchArticles, type Article } from "../data/articles";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/manrope/600.css";
import "../template-styling/editorial-theme.css";
import "./admin-dashboard.css";

export default function AdminDashboard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loadError, setLoadError] = useState("");
  const [deletingSlug, setDeletingSlug] = useState("");

  useEffect(() => {
    let active = true;
    fetchArticles()
      .then((items) => {
        if (active) setArticles(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Articles could not be loaded.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = articles.filter((article) => article.status === "published").length;
  const draftCount = articles.filter((article) => article.status === "draft").length;

  async function removeArticle(article: Article) {
    if (!window.confirm(`Permanently delete "${article.title}"?`)) return;
    setDeletingSlug(article.slug);
    setLoadError("");
    try {
      await deleteArticle(article.slug);
      setArticles((current) => current.filter((item) => item.slug !== article.slug));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Article could not be deleted.");
    } finally {
      setDeletingSlug("");
    }
  }

  return (
    <main className="admin-page editorial-theme" data-theme="light">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/">INCH <i>OF</i> GRIP</a>
        <span className="admin-sidebar-label">WORKSPACE</span>
        <a className="admin-side-link is-current" href="/admin"><span>▦</span> Dashboard</a>
        <a className="admin-side-link" href="/articles"><span>▤</span> Articles</a>
        <a className="admin-side-link" href="/admin/articles/new"><span>＋</span> Write article</a>
        <a className="admin-side-link admin-side-home" href="/"><span>↗</span> View website</a>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <span>EDITORIAL / CONTROL PANEL</span>
          <a href="/">VISIT JOURNAL ↗</a>
        </header>
        <div className="admin-content">
          <div className="admin-welcome">
            <div>
              <span className="admin-kicker">YOUR WORKSPACE</span>
              <h1>Dashboard<span>.</span></h1>
              <p>Manage your stories and keep the journal moving.</p>
            </div>
            <a className="admin-primary-action" href="/admin/articles/new"><span>＋</span> WRITE AN ARTICLE</a>
          </div>

          <div className="admin-stats" aria-label="Article statistics">
            <div className="admin-stat-card"><span>ALL ARTICLES</span><strong>{articles.length}</strong><i>IN THE JOURNAL</i></div>
            <div className="admin-stat-card"><span>PUBLISHED</span><strong>{publishedCount}</strong><i>LIVE STORIES</i></div>
            <div className="admin-stat-card"><span>DRAFTS</span><strong>{draftCount}</strong><i>IN PROGRESS</i></div>
          </div>

          <div className="admin-section-heading">
            <div><span className="admin-kicker">QUICK ACCESS</span><h2>What would you like to do?</h2></div>
          </div>
          <div className="admin-cards">
            <a className="admin-action-card admin-action-card--write" href="/admin/articles/new">
              <span className="admin-card-icon">＋</span><span className="admin-card-kicker">CONTENT / 01</span>
              <strong>Write an article</strong><p>Start a new story, add an image, and publish it to the journal.</p>
              <span className="admin-card-link">OPEN EDITOR <b>↗</b></span>
            </a>
            <a className="admin-action-card" href="/articles">
              <span className="admin-card-icon">▤</span><span className="admin-card-kicker">LIBRARY / 02</span>
              <strong>Browse articles</strong><p>See the latest published stories as your readers see them.</p>
              <span className="admin-card-link">VIEW JOURNAL <b>↗</b></span>
            </a>
            <a className="admin-action-card" href="/#about">
              <span className="admin-card-icon">⌂</span><span className="admin-card-kicker">WEBSITE / 03</span>
              <strong>Visit homepage</strong><p>Return to the front page and its latest article highlights.</p>
              <span className="admin-card-link">OPEN HOMEPAGE <b>↗</b></span>
            </a>
          </div>

          {loadError && <p className="admin-error" role="alert">{loadError}</p>}
          <section className="admin-recent" aria-labelledby="admin-recent-heading">
            <div className="admin-section-heading"><div><span className="admin-kicker">CONTENT OVERVIEW</span><h2 id="admin-recent-heading">Recently updated</h2></div><a href="/articles">VIEW PUBLIC ARTICLES ↗</a></div>
            {articles.length > 0 ? (
              <div className="admin-article-list">
                {articles.map((article) => (
                  <div className="admin-article-row" key={article.slug}>
                    <span className={`admin-status-dot admin-status-dot--${article.status}`} aria-hidden="true" />
                    <strong>{article.title}</strong>
                    <span>{article.type === "motogp" ? "MOTOGP" : "FORMULA 1"} / {article.category}</span>
                    <small>{article.status.toUpperCase()}</small>
                    <div className="admin-article-actions">
                      <a href={`/admin/articles/${encodeURIComponent(article.slug)}/edit`}>EDIT</a>
                      <button type="button" disabled={deletingSlug === article.slug} onClick={() => void removeArticle(article)}>
                        {deletingSlug === article.slug ? "DELETING…" : "DELETE"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : !loadError ? (
              <p className="admin-empty">Your articles will appear here after you save or publish them.</p>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}
