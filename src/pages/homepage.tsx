import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { championships, getLatestChampionship, type ChampionshipSport } from "../data/championships";
import { ModelBoundary } from "../components/ModelBoundary";
import StaticModelFallback from "../components/StaticModelFallback";
import { fetchArticles, formatArticleDate, type Article } from "../data/articles";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/manrope/600.css";
import "../template-styling/editorial-theme.css";
import "../template-styling/editorial-motion.css";
import "./homepage.css";

const VehicleScene = lazy(() => import("../components/VehicleScene"));
type NavigationSection = "home" | "f1" | "motogp" | "about";

function ModelStage({ sport, season }: { sport: ChampionshipSport; season: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const championship = championships.find((item) => item.sport === sport && item.season === season)
    ?? championships.find((item) => item.sport === sport)
    ?? championships[0];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined") {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stageRef}
      className={`model-stage model-stage--${sport}`}
      role="region"
      aria-label={`${championship.title} vehicle presentation`}
    >
      <div className="stage-grain" aria-hidden="true" />
      <div className="stage-beam stage-beam--one" aria-hidden="true" />
      <div className="stage-beam stage-beam--two" aria-hidden="true" />
      <div className="stage-orbit" aria-hidden="true" />
      <div className="stage-floor" aria-hidden="true" />

      <div className="model-editorial-copy" key={`copy-${championship.id}`}>
        <div className="intro-eyebrow">
          <span>THE PURSUIT OF SPEED</span>
        </div>
        <h1>BUILT ON<br /><em>EVERY</em> INCH.</h1>
        <p>An independent motorsport journal, looking closer at every detail behind performance.</p>
      </div>

      <div className="model-mount" key={`model-${championship.id}`}>
        {championship.model.path ? (
          isNearViewport ? (
            <ModelBoundary
              key={championship.id}
              fallback={<StaticModelFallback />}
            >
              <Suspense fallback={<StaticModelFallback loading />}>
                <VehicleScene championship={championship} />
              </Suspense>
            </ModelBoundary>
          ) : (
            <StaticModelFallback loading />
          )
        ) : (
          <StaticModelFallback />
        )}
      </div>

    </div>
  );
}

export default function Homepage() {
  const [selectedSport, setSelectedSport] = useState<ChampionshipSport>("f1");
  const [recentArticles, setRecentArticles] = useState<Article[]>([]);
  const [articlesError, setArticlesError] = useState("");
  const [activeNavigation, setActiveNavigation] = useState<NavigationSection>("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const pageRef = useRef<HTMLElement>(null);
  const championship = getLatestChampionship(selectedSport) ?? championships[0];
  const themeStyle = {
    "--champion-accent": championship.accent,
    "--champion-accent-soft": championship.accentSoft,
  } as CSSProperties & Record<"--champion-accent" | "--champion-accent-soft", string>;

  useEffect(() => {
    let active = true;
    setArticlesError("");
    setRecentArticles([]);
    fetchArticles("published", selectedSport)
      .then((articles) => {
        if (active) setRecentArticles(articles.slice(0, 3));
      })
      .catch((error: unknown) => {
        if (active) {
          setArticlesError(error instanceof Error ? error.message : "Recent articles could not be loaded.");
        }
      });
    return () => {
      active = false;
    };
  }, [selectedSport]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", updateScrollState, { passive: true });
    updateScrollState();
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const sections = page.querySelectorAll<HTMLElement>(".editorial-reveal");
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || typeof IntersectionObserver === "undefined"
    ) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  function chooseSport(sport: ChampionshipSport) {
    setSelectedSport(sport);
    setActiveNavigation(sport);
  }

  function navigateTo(section: NavigationSection) {
    if (section === "f1" || section === "motogp") chooseSport(section);
    else setActiveNavigation(section);
    setIsMenuOpen(false);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) {
      setSearchMessage("Enter a topic to search this page.");
      return;
    }

    const match = Array.from(pageRef.current?.querySelectorAll<HTMLElement>("section") ?? [])
      .find((section) => section.textContent?.toLocaleLowerCase().includes(query));
    if (!match) {
      setSearchMessage("No matching homepage content.");
      return;
    }

    setSearchMessage("");
    setIsSearchOpen(false);
    match.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <main id="top" ref={pageRef} className="home-page editorial-theme" data-theme="light" style={themeStyle}>
      <section className="homepage-hero" id="machines" aria-label="Motorsport vehicle showcase">
        <ModelStage sport={championship.sport} season={championship.season} />
        <header className={`site-header${isScrolled ? " is-compact" : ""}${isMenuOpen ? " menu-open" : ""}`}>
          <div className="wordmark">
            <button
              className="wordmark-symbol"
              type="button"
              aria-label={`Switch to ${selectedSport === "f1" ? "MotoGP" : "Formula 1"}`}
              onClick={() => chooseSport(selectedSport === "f1" ? "motogp" : "f1")}
            >
              {selectedSport === "f1" ? "F1" : "MGP"}
            </button>
            <a className="wordmark-copy" href="#top" aria-label="Inch of Grip home">INCH <i>OF</i> GRIP</a>
          </div>
          <nav className={`main-nav${isMenuOpen ? " is-open" : ""}`} id="home-navigation" aria-label="Main navigation">
            <a
              href="#top"
              className={activeNavigation === "home" ? "nav-link is-active" : "nav-link"}
              aria-current={activeNavigation === "home" ? "location" : undefined}
              onClick={() => navigateTo("home")}
            ><span className="nav-index">00</span>HOME</a>
            <a
              href="#machines"
              className={activeNavigation === "f1" ? "nav-link is-active" : "nav-link"}
              aria-current={activeNavigation === "f1" ? "location" : undefined}
              onClick={() => navigateTo("f1")}
            ><span className="nav-index">01</span>FORMULA 1</a>
            <a
              href="#machines"
              className={activeNavigation === "motogp" ? "nav-link is-active" : "nav-link"}
              aria-current={activeNavigation === "motogp" ? "location" : undefined}
              onClick={() => navigateTo("motogp")}
            ><span className="nav-index">02</span>MOTOGP</a>
            <a
              href="#about"
              className={activeNavigation === "about" ? "nav-link is-active" : "nav-link"}
              aria-current={activeNavigation === "about" ? "location" : undefined}
              onClick={() => navigateTo("about")}
            ><span className="nav-index">03</span>ABOUT</a>
            <a
              href="/admin"
              className="nav-link nav-link--writer"
              onClick={() => setIsMenuOpen(false)}
            ><span className="nav-index">04</span>ADMIN PANEL</a>
          </nav>
          <div className="header-actions">
            {isSearchOpen && (
              <form className="site-search" role="search" onSubmit={submitSearch}>
                <label className="visually-hidden" htmlFor="homepage-search">Search homepage</label>
                <input
                  autoFocus
                  id="homepage-search"
                  type="search"
                  value={searchQuery}
                  placeholder="Search this page"
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSearchMessage("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setIsSearchOpen(false);
                  }}
                />
                <button type="submit" className="search-submit">GO</button>
              </form>
            )}
            <button
              className="search-toggle"
              type="button"
              aria-label={isSearchOpen ? "Close search" : "Search this page"}
              aria-expanded={isSearchOpen}
              onClick={() => {
                setIsSearchOpen((open) => !open);
                setSearchMessage("");
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                <circle cx="8.7" cy="8.7" r="5.6" />
                <path d="m13 13 4 4" />
              </svg>
            </button>
            <button
              className="mobile-menu-toggle"
              type="button"
              aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={isMenuOpen}
              aria-controls="home-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </header>
        <p className="search-message" role="status" aria-live="polite">{searchMessage}</p>
      </section>

      <section className="recent-articles-section editorial-reveal" id="latest-articles" aria-labelledby="latest-articles-heading">
        <div className="section-index"><span>01</span><i /> FRESH FROM THE JOURNAL</div>
        <div className="recent-articles-heading">
          <h2 id="latest-articles-heading">LATEST<br /><em>STORIES.</em></h2>
          <a href={`/articles?type=${selectedSport}`}>ALL {selectedSport === "f1" ? "FORMULA 1" : "MOTOGP"} ARTICLES <span>↗</span></a>
        </div>
        {articlesError ? (
          <p className="recent-articles-message" role="status">{articlesError}</p>
        ) : recentArticles.length ? (
          <div className="recent-articles-grid">
            {recentArticles.map((article, index) => (
              <a className="recent-article-card" href={`/articles/${encodeURIComponent(article.slug)}`} key={article.slug}>
                <img src={article.coverImage} alt="" loading="lazy" />
                <div className="recent-article-copy">
                  <span>{article.category} <i /> {formatArticleDate(article.publishedAt ?? article.createdAt)}</span>
                  <h3>{article.title}</h3>
                  <p>{article.content.find((block) => block.text)?.text ?? "Read the latest from Inch of Grip."}</p>
                  <b>0{index + 1} <i>READ STORY ↗</i></b>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <p className="recent-articles-message">No articles published yet. Check back soon.</p>
        )}
      </section>

      <section className="about-section editorial-reveal" id="about">
        <div className="section-index"><span>02</span><i /> THE JOURNAL</div>
        <div className="about-grid">
          <h2>MORE THAN<br />A MATTER OF<br /><em>OPINION.</em></h2>
          <div className="about-copy">
            <p className="about-lead">INCH OF GRIP is an independent motorsport journal built on opinions, with every take checked against the facts behind it.</p>
            <p>We look at the whole picture: every input from the driver to the nut on the wheel, previous track records, engineering, politics and the mindset of the organizations around them.</p>
            <p>Each of those details matters. We bring them together to get as close as possible to the most realistic, well-grounded view of the sport.</p>
            <span className="about-signoff">EVERY INPUT. EVERY INCH.</span>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#top"><span className="wordmark-symbol">IOG</span><span className="wordmark-copy">INCH <i>OF</i> GRIP</span></a>
        <span>INDEPENDENTLY DRIVEN. ALWAYS ON THE LIMIT.</span>
        <span>© INCH OF GRIP — 2026</span>
      </footer>
    </main>
  );
}
