import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import ArticleRenderer from "../components/ArticleRenderer";
import DigitalMagazine from "../components/DigitalMagazine";
import {
  articleLayouts,
  articlePalettes,
  articleTypographies,
  colorsForPalette,
  createArticlePresentation,
  isArticlePalette,
  isArticleTypography,
  normalizeArticlePresentation,
  type ArticlePresentation,
} from "../data/article-presentations";
import {
  fetchArticle,
  formatArticleDate,
  saveArticle,
  type Article,
  type ArticleBlockType,
  type ArticleComposition,
  type ArticleContentBlock,
  type ArticlePayload,
  type ArticleType,
} from "../data/articles";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/manrope/600.css";
import "../template-styling/editorial-theme.css";
import "./article-editor.css";

interface ArticleForm {
  title: string;
  slug: string;
  content: ArticleContentBlock[];
  coverImage: string;
  category: string;
  type: ArticleType;
  tags: string;
  author: string;
  summary: string;
  coverImageCredit: string;
  presentation: ArticlePresentation;
}

const blockTypes: Array<{ value: ArticleBlockType; label: string }> = [
  { value: "paragraph", label: "Paragraph" },
  { value: "heading", label: "Section heading" },
  { value: "quote", label: "Pull quote" },
  { value: "image", label: "Image" },
  { value: "image-text", label: "Image + text" },
  { value: "two-column", label: "Two-column text" },
  { value: "image-gallery", label: "Image gallery" },
  { value: "technical-diagram", label: "Technical diagram" },
  { value: "observation", label: "Engineering observation" },
  { value: "data-table", label: "Data table" },
  { value: "timeline", label: "Race timeline" },
  { value: "telemetry-chart", label: "Telemetry chart" },
];
const compositions: Array<{ value: ArticleComposition; label: string }> = [
  { value: "standard", label: "Standard page" },
  { value: "image-left", label: "Image left / text right" },
  { value: "image-right", label: "Image right / text left" },
  { value: "full-bleed", label: "Full-width photography" },
  { value: "two-column", label: "Two-column text" },
  { value: "cinematic", label: "Cinematic image" },
];
let nextBlockId = 0;

function createSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseEditSlug(): string | null {
  const match = window.location.pathname.match(/^\/admin\/articles\/([^/]+)\/edit\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function initialForm(): ArticleForm {
  return {
    title: "",
    slug: "",
    content: [{ type: "paragraph", text: "" }],
    coverImage: "",
    category: "",
    type: "f1",
    tags: "",
    author: "admin",
    summary: "",
    coverImageCredit: "",
    presentation: createArticlePresentation(),
  };
}

function toForm(article: Article): ArticleForm {
  return {
    title: article.title,
    slug: article.slug,
    content: article.content.length
      ? article.content.map((block) => ({ ...block, id: block.id ?? `block-${++nextBlockId}` }))
      : [createBlock("paragraph")],
    coverImage: article.coverImage,
    category: article.category,
    type: article.type ?? "f1",
    tags: article.tags.join(", "),
    author: article.author,
    summary: article.summary ?? "",
    coverImageCredit: article.coverImageCredit ?? "",
    presentation: normalizeArticlePresentation(article.presentation),
  };
}

function createBlock(type: ArticleBlockType): ArticleContentBlock {
  const base = { id: `block-${Date.now()}-${++nextBlockId}`, type };
  if (type === "image" || type === "technical-diagram") return { ...base, src: "", alt: "", caption: "", credit: "" };
  if (type === "image-text") return { ...base, title: "", text: "", src: "", alt: "", caption: "", credit: "", composition: "image-left" };
  if (type === "two-column") return { ...base, title: "", text: "", secondText: "", composition: "two-column" };
  if (type === "image-gallery") return { ...base, text: "" };
  if (type === "data-table") return { ...base, text: "Metric | Value\nExample | 0.0" };
  if (type === "timeline") return { ...base, text: "Lap 1 | Describe the key moment" };
  if (type === "telemetry-chart") return { ...base, text: "Sample | Value\nLap 1 | 25.3\nLap 2 | 27.1" };
  return { ...base, text: "" };
}

export default function ArticleEditor() {
  const editSlug = parseEditSlug();
  const [form, setForm] = useState<ArticleForm>(initialForm);
  const [originalSlug, setOriginalSlug] = useState(editSlug);
  const isEditing = Boolean(originalSlug);
  const [originalPublishedAt, setOriginalPublishedAt] = useState<string | null>(null);
  const [slugWasEdited, setSlugWasEdited] = useState(Boolean(editSlug));
  const [isLoading, setIsLoading] = useState(Boolean(editSlug));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState<"success" | "error">("success");
  const [savedSlug, setSavedSlug] = useState("");
  const [previewSize, setPreviewSize] = useState<"desktop" | "tablet" | "mobile">("desktop");

  useEffect(() => {
    if (!editSlug) return;
    let active = true;
    fetchArticle(editSlug)
      .then((article) => {
        if (!active) return;
        setForm(toForm(article));
        setOriginalPublishedAt(article.publishedAt);
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(error instanceof Error ? error.message : "Article could not be loaded.");
          setMessageKind("error");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editSlug]);

  function updateTextField(field: "title" | "slug" | "coverImage" | "coverImageCredit" | "summary" | "category" | "tags" | "author", value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "title" && !slugWasEdited ? { slug: createSlug(value) } : {}),
    }));
  }

  function updatePresentation(patch: Partial<ArticlePresentation>) {
    setForm((current) => ({
      ...current,
      presentation: { ...current.presentation, ...patch },
    }));
  }

  function updateMagazine(patch: Partial<ArticlePresentation["magazine"]>) {
    setForm((current) => ({
      ...current,
      presentation: {
        ...current.presentation,
        magazine: { ...current.presentation.magazine, ...patch },
      },
    }));
  }

  function updateColor(field: keyof ArticlePresentation["colors"], value: string) {
    setForm((current) => ({
      ...current,
      presentation: {
        ...current.presentation,
        colors: { ...current.presentation.colors, [field]: value },
      },
    }));
  }

  function updateBlock(index: number, patch: Partial<ArticleContentBlock>) {
    setForm((current) => ({
      ...current,
      content: current.content.map((block, blockIndex) =>
        blockIndex === index ? { ...block, ...patch } : block,
      ),
    }));
  }

  function replaceBlock(index: number, block: ArticleContentBlock) {
    setForm((current) => ({
      ...current,
      content: current.content.map((item, blockIndex) => blockIndex === index ? block : item),
    }));
  }

  function moveBlock(from: number, to: number) {
    setForm((current) => {
      if (to < 0 || to >= current.content.length || from === to) return current;
      const content = [...current.content];
      const [moved] = content.splice(from, 1);
      content.splice(to, 0, moved);
      return { ...current, content };
    });
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, targetIndex: number) {
    event.preventDefault();
    const sourceIndex = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(sourceIndex)) moveBlock(sourceIndex, targetIndex);
  }

  function addBlock(type: ArticleBlockType) {
    setForm((current) => ({ ...current, content: [...current.content, createBlock(type)] }));
  }

  async function submitArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const status = submitter instanceof HTMLButtonElement && submitter.value === "published"
      ? "published"
      : "draft";
    setIsSaving(true);
    setMessage("");

    const now = new Date().toISOString();
    const payload: ArticlePayload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      content: form.content.filter((block) =>
        block.type === "image" || block.type === "technical-diagram"
          ? Boolean(block.src?.trim())
          : block.type === "image-text"
            ? Boolean(block.text?.trim() || block.src?.trim())
            : Boolean(block.text?.trim() || block.secondText?.trim() || block.title?.trim()),
      ),
      coverImage: form.coverImage.trim(),
      coverImageCredit: form.coverImageCredit.trim(),
      summary: form.summary.trim(),
      category: form.category.trim(),
      type: form.type,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      status,
      author: form.author.trim(),
      ...(originalSlug ? {} : { createdAt: now }),
      publishedAt: status === "published" ? originalPublishedAt ?? now : null,
      presentation: form.presentation,
    };

    try {
      const article = await saveArticle(payload, originalSlug ?? undefined);
      setOriginalSlug(article.slug);
      setOriginalPublishedAt(article.publishedAt);
      window.history.replaceState(null, "", `/admin/articles/${encodeURIComponent(article.slug)}/edit`);
      setSavedSlug(article.slug);
      setMessage(status === "draft" ? "Draft saved." : "Article published.");
      setMessageKind("success");
    } catch (error) {
      setMessage(error instanceof TypeError
        ? "Could not reach the API. Make sure the NestJS backend and database are running."
        : error instanceof Error ? error.message : "Article could not be saved.");
      setMessageKind("error");
    } finally {
      setIsSaving(false);
    }
  }

  const previewArticle: Article = {
    ...form,
    content: form.content,
    tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    status: "draft",
    coverImageCredit: form.coverImageCredit,
    summary: form.summary,
    createdAt: new Date().toISOString(),
    publishedAt: null,
  };

  return (
    <main className="article-editor-page editorial-theme" data-theme="light">
      <header className="writer-header">
        <a className="writer-wordmark" href="/" aria-label="Inch of Grip home">INCH <i>OF</i> GRIP</a>
        <span className="writer-header-label">EDITORIAL DESK / {isEditing ? "EDIT ARTICLE" : "NEW ARTICLE"}</span>
        <a className="writer-back-link" href="/admin">BACK TO DASHBOARD</a>
      </header>

      {isLoading ? <p className="editor-loading">Loading article…</p> : (
        <section className="writer-layout writer-layout--builder">
          <form className="article-form" onSubmit={submitArticle}>
            <div className="article-form-heading">
              <div><span className="writer-kicker">CONTENT / {isEditing ? "EDIT" : "001"}</span><h2>{isEditing ? "Edit article" : "New article"}</h2></div>
              <span className="draft-indicator"><i /> {isEditing ? "SAVED ARTICLE" : "UNSAVED"}</span>
            </div>

            <label className="editor-field editor-field--title">
              <span>Headline <b>*</b></span>
              <input required maxLength={180} value={form.title} onChange={(event) => updateTextField("title", event.target.value)} placeholder="Understanding Aerodynamics" />
            </label>

            {form.presentation.layout === "modern-magazine" && (
              <label className="editor-field">
                <span>Magazine subtitle / introduction</span>
                <textarea maxLength={500} rows={2} value={form.summary} onChange={(event) => updateTextField("summary", event.target.value)} placeholder="A short introduction to open this issue…" />
              </label>
            )}

            <label className="editor-field">
              <span>Article URL <b>*</b></span>
              <div className="slug-input">
                <span>/articles/</span>
                <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." value={form.slug} onChange={(event) => { setSlugWasEdited(true); updateTextField("slug", createSlug(event.target.value)); }} placeholder="understanding-aerodynamics" />
              </div>
            </label>

            <div className="editor-field-row">
              <label className="editor-field">
                <span>Article type <b>*</b></span>
                <select required value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value === "motogp" ? "motogp" : "f1" }))}>
                  <option value="f1">Formula 1</option><option value="motogp">MotoGP</option>
                </select>
              </label>
              <label className="editor-field">
                <span>Category <b>*</b></span>
                <input required value={form.category} onChange={(event) => updateTextField("category", event.target.value)} placeholder="Engineering" />
              </label>
              <label className="editor-field">
                <span>Author <b>*</b></span>
                <input required value={form.author} onChange={(event) => updateTextField("author", event.target.value)} placeholder="admin" />
              </label>
            </div>

            <fieldset className="editor-field layout-picker">
              <legend>01 / Select article layout</legend>
              <div className="layout-options">
                {articleLayouts.map((layout, index) => (
                  <button
                    type="button"
                    className="layout-option"
                    aria-pressed={form.presentation.layout === layout.value}
                    key={layout.value}
                    onClick={() => updatePresentation(createArticlePresentation(layout.value))}
                  >
                    <span className={`layout-thumbnail layout-thumbnail--${layout.value}`} aria-hidden="true"><i /><b /><em /></span>
                    <strong>0{index + 1} / {layout.label}</strong><small>{layout.description}</small>
                  </button>
                ))}
              </div>
            </fieldset>

            {form.presentation.layout === "modern-magazine" && (
              <fieldset className="editor-field magazine-settings">
                <legend>02 / Magazine cover and hero</legend>
                <label className="magazine-cover-toggle">
                  <input type="checkbox" checked={form.presentation.magazine.coverEnabled} onChange={(event) => updateMagazine({ coverEnabled: event.target.checked })} />
                  <span>Show a dedicated magazine cover</span>
                </label>
                <div className="editor-field-row">
                  <label className="editor-field">
                    <span>Hero image position</span>
                    <select value={form.presentation.magazine.heroImageSide} onChange={(event) => updateMagazine({ heroImageSide: event.target.value === "right" ? "right" : "left" })}>
                      <option value="left">Image on the left</option><option value="right">Image on the right</option>
                    </select>
                  </label>
                  <label className="editor-field">
                    <span>Hero proportions</span>
                    <select value={form.presentation.magazine.heroProportion} onChange={(event) => updateMagazine({ heroProportion: event.target.value === "50-50" ? "50-50" : "55-45" })}>
                      <option value="50-50">Equal / 50–50</option><option value="55-45">Wide image / 55–45</option>
                    </select>
                  </label>
                  <label className="editor-field">
                    <span>Issue number</span>
                    <input maxLength={16} value={form.presentation.magazine.issueNumber} onChange={(event) => updateMagazine({ issueNumber: event.target.value })} placeholder="01" />
                  </label>
                </div>
              </fieldset>
            )}

            <fieldset className="editor-field presentation-controls">
              <legend>{form.presentation.layout === "modern-magazine" ? "03" : "02"} / Presentation settings</legend>
              <div className="editor-field-row">
                <label className="editor-field">
                  <span>Color palette</span>
                  <select
                    value={form.presentation.palette}
                    onChange={(event) => {
                      if (!isArticlePalette(event.target.value)) return;
                      const palette = event.target.value;
                      updatePresentation({ palette, colors: colorsForPalette(palette, form.presentation.mode) });
                    }}
                  >
                    {articlePalettes.map((palette) => <option value={palette.value} key={palette.value}>{palette.label}</option>)}
                  </select>
                </label>
                <label className="editor-field">
                  <span>Palette mode</span>
                  <select
                    value={form.presentation.mode}
                    onChange={(event) => {
                      const mode = event.target.value === "dark" ? "dark" : "light";
                      updatePresentation({ mode, colors: colorsForPalette(form.presentation.palette, mode) });
                    }}
                  ><option value="light">Light</option><option value="dark">Dark</option></select>
                </label>
                <label className="editor-field">
                  <span>Typography</span>
                  <select value={form.presentation.typography} onChange={(event) => {
                    if (isArticleTypography(event.target.value)) updatePresentation({ typography: event.target.value });
                  }}>
                    {articleTypographies.map((typography) => <option value={typography.value} key={typography.value}>{typography.label}</option>)}
                  </select>
                </label>
              </div>
              <div className="article-color-controls">
                {([
                  ["accent", "Accent"],
                  ["background", "Background"],
                  ["surface", "Surface"],
                  ["text", "Primary text"],
                  ["secondaryText", "Secondary text"],
                  ["technical", "Technical labels"],
                ] as const).map(([field, label]) => (
                  <label className="article-color-field" key={field}>
                    <span>{label}</span>
                    <input type="color" value={form.presentation.colors[field]} onChange={(event) => updateColor(field, event.target.value)} aria-label={label} />
                    <code>{form.presentation.colors[field]}</code>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="editor-field">
              <span>Cover image URL <b>*</b></span>
              <input required type="url" value={form.coverImage} onChange={(event) => updateTextField("coverImage", event.target.value)} placeholder="https://images.unsplash.com/photo-..." />
              <small>Use a publicly accessible image URL, including https://.</small>
            </label>
            <label className="editor-field">
              <span>Cover photo credit</span>
              <input maxLength={300} value={form.coverImageCredit} onChange={(event) => updateTextField("coverImageCredit", event.target.value)} placeholder="Photographer / agency" />
            </label>
            <label className="editor-field">
              <span>Tags <small>Separate with commas</small></span>
              <input value={form.tags} onChange={(event) => updateTextField("tags", event.target.value)} placeholder="aerodynamics, motorsport" />
            </label>

            <fieldset className="editor-field content-editor">
              <legend>{form.presentation.layout === "modern-magazine" ? "04 / Magazine pages and spreads" : "03 / Article content"}</legend>
              <div className="content-block-toolbar">
                <span>{form.presentation.layout === "modern-magazine" ? "Each block is a page. Ordered pages are paired into facing spreads." : "Drag blocks to reorder"}</span>
                {blockTypes.map((block) => <button type="button" key={block.value} onClick={() => addBlock(block.value)}>＋ {block.label}</button>)}
              </div>
              <div className="content-block-list">
                {form.content.map((block, index) => (
                  <div
                    className="content-block-card"
                    key={block.id ?? `${block.type ?? "paragraph"}-${index}`}
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData("text/plain", String(index))}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => handleDrop(event, index)}
                  >
                    <div className="content-block-heading">
                      <span className="content-block-drag" aria-label="Drag to reorder">⠿ {String(index + 1).padStart(2, "0")}</span>
                      <select aria-label={`Block ${index + 1} type`} value={block.type ?? "paragraph"} onChange={(event) => {
                        const nextType = blockTypes.find((item) => item.value === event.target.value)?.value ?? "paragraph";
                        replaceBlock(index, createBlock(nextType));
                      }}>
                        {blockTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                      </select>
                      <button type="button" onClick={() => moveBlock(index, index - 1)} disabled={index === 0} aria-label={`Move block ${index + 1} up`}>↑</button>
                      <button type="button" onClick={() => moveBlock(index, index + 1)} disabled={index === form.content.length - 1} aria-label={`Move block ${index + 1} down`}>↓</button>
                      <button type="button" onClick={() => setForm((current) => ({ ...current, content: current.content.filter((_, blockIndex) => blockIndex !== index) }))} aria-label={`Remove block ${index + 1}`}>×</button>
                    </div>
                    {form.presentation.layout === "modern-magazine" && (
                      <label className="editor-field composition-field">
                        <span>Page composition</span>
                        <select value={block.composition ?? "standard"} onChange={(event) => {
                          const composition = compositions.find((item) => item.value === event.target.value)?.value ?? "standard";
                          updateBlock(index, { composition });
                        }}>
                          {compositions.map((composition) => <option value={composition.value} key={composition.value}>{composition.label}</option>)}
                        </select>
                      </label>
                    )}
                    {block.type === "image" || block.type === "technical-diagram" ? (
                      <div className="content-image-fields">
                        <input aria-label="Inline image URL" type="url" placeholder="https://example.com/image.jpg" value={block.src ?? ""} onChange={(event) => updateBlock(index, { src: event.target.value })} />
                        <input aria-label="Image alt text" placeholder="Image description" value={block.alt ?? ""} onChange={(event) => updateBlock(index, { alt: event.target.value })} />
                        <input aria-label="Image caption" placeholder="Caption / diagram annotation" value={block.caption ?? ""} onChange={(event) => updateBlock(index, { caption: event.target.value })} />
                        <input aria-label="Image credit" placeholder="Image credit" value={block.credit ?? ""} onChange={(event) => updateBlock(index, { credit: event.target.value })} />
                      </div>
                    ) : block.type === "image-text" ? (
                      <div className="content-image-fields">
                        <input aria-label="Section heading" placeholder="Section heading" value={block.title ?? ""} onChange={(event) => updateBlock(index, { title: event.target.value })} />
                        <input aria-label="Section image URL" type="url" placeholder="https://example.com/image.jpg" value={block.src ?? ""} onChange={(event) => updateBlock(index, { src: event.target.value })} />
                        <input aria-label="Image alt text" placeholder="Image description" value={block.alt ?? ""} onChange={(event) => updateBlock(index, { alt: event.target.value })} />
                        <textarea aria-label="Section text" rows={4} placeholder="Write the paired editorial text…" value={block.text ?? ""} onChange={(event) => updateBlock(index, { text: event.target.value })} />
                        <input aria-label="Image caption" placeholder="Caption" value={block.caption ?? ""} onChange={(event) => updateBlock(index, { caption: event.target.value })} />
                        <input aria-label="Image credit" placeholder="Image credit" value={block.credit ?? ""} onChange={(event) => updateBlock(index, { credit: event.target.value })} />
                      </div>
                    ) : block.type === "two-column" ? (
                      <div className="content-image-fields">
                        <input aria-label="Spread heading" placeholder="Optional section heading" value={block.title ?? ""} onChange={(event) => updateBlock(index, { title: event.target.value })} />
                        <textarea aria-label="Left editorial column" rows={5} placeholder="Left column text" value={block.text ?? ""} onChange={(event) => updateBlock(index, { text: event.target.value })} />
                        <textarea aria-label="Right editorial column" rows={5} placeholder="Right column text" value={block.secondText ?? ""} onChange={(event) => updateBlock(index, { secondText: event.target.value })} />
                      </div>
                    ) : block.type === "image-gallery" ? (
                      <>
                        <textarea aria-label="Gallery images" rows={5} placeholder={"Image URL | caption | credit\nhttps://example.com/1.jpg | Turn-in | Photographer"} value={block.text ?? ""} onChange={(event) => updateBlock(index, { text: event.target.value })} />
                        <small>One image per line. Separate URL, caption and credit with |.</small>
                      </>
                    ) : (
                      <>
                        <textarea
                          aria-label={`${blockTypes.find((item) => item.value === block.type)?.label ?? "Paragraph"} content`}
                          rows={block.type === "paragraph" ? 5 : 3}
                          value={block.text ?? ""}
                          onChange={(event) => updateBlock(index, { text: event.target.value })}
                          placeholder={block.type === "data-table" ? "Metric | Value\nSector 1 | 28.4" : block.type === "timeline" ? "Lap 1 | Key moment" : block.type === "telemetry-chart" ? "Sample | Value\nLap 1 | 25.3" : "Write this content block…"}
                        />
                        {(block.type === "data-table" || block.type === "timeline" || block.type === "telemetry-chart") && <small>Use one row per line and separate columns with |. Telemetry values must be numeric.</small>}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>

            <section className="article-preview" aria-label="Live article preview">
              <div className="article-preview-heading">
                <div><span className="writer-kicker">04 / LIVE PREVIEW</span><h3>Presentation preview</h3></div>
                <div className="article-preview-sizes">
                  {(["desktop", "tablet", "mobile"] as const).map((size) => (
                    <button type="button" key={size} aria-pressed={previewSize === size} onClick={() => setPreviewSize(size)}>{size.toUpperCase()}</button>
                  ))}
                </div>
              </div>
              <div className={`article-preview-frame article-preview-frame--${previewSize}`}>
                {form.presentation.layout === "modern-magazine"
                  ? <DigitalMagazine article={previewArticle} preview />
                  : <ArticleRenderer article={previewArticle} />}
              </div>
            </section>

            <div className="editor-submit-row">
              <p className="editor-feedback" role="status" aria-live="polite" data-kind={messageKind}>
                {message}{savedSlug && <> <span>URL slug: {savedSlug}</span></>}
              </p>
              <div className="editor-actions">
                <button className="editor-button editor-button--draft" type="submit" value="draft" disabled={isSaving}>{isSaving ? "SAVING..." : "SAVE DRAFT"}</button>
                <button className="editor-button editor-button--publish" type="submit" value="published" disabled={isSaving}>{isSaving ? "SAVING..." : "PUBLISH ARTICLE"}</button>
              </div>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
