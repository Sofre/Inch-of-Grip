import type { ArticlePresentation } from "./article-presentations";

export type ArticleStatus = "draft" | "published";
export type ArticleType = "f1" | "motogp";
export type ArticleBlockType =
  | "paragraph"
  | "heading"
  | "quote"
  | "image"
  | "image-text"
  | "two-column"
  | "image-gallery"
  | "technical-diagram"
  | "observation"
  | "data-table"
  | "timeline"
  | "telemetry-chart";
export type ArticleComposition =
  | "standard"
  | "image-left"
  | "image-right"
  | "full-bleed"
  | "two-column"
  | "cinematic";

export interface ArticleContentBlock {
  type?: ArticleBlockType | string;
  text?: string;
  src?: string;
  alt?: string;
  caption?: string;
  credit?: string;
  id?: string;
  title?: string;
  secondText?: string;
  composition?: ArticleComposition;
}

export interface Article {
  title: string;
  slug: string;
  content: ArticleContentBlock[];
  coverImage: string;
  coverImageCredit?: string;
  summary?: string;
  category: string;
  type: ArticleType;
  presentation?: ArticlePresentation;
  tags: string[];
  status: ArticleStatus;
  author: string;
  createdAt: string;
  publishedAt: string | null;
}

export interface ArticlePayload {
  title: string;
  slug: string;
  content: ArticleContentBlock[];
  coverImage: string;
  coverImageCredit: string;
  summary: string;
  category: string;
  type: ArticleType;
  tags: string[];
  status: ArticleStatus;
  author: string;
  createdAt?: string;
  publishedAt: string | null;
  presentation: ArticlePresentation;
}

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

export async function fetchArticles(status?: ArticleStatus, type?: ArticleType): Promise<Article[]> {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (type) query.set("type", type);
  const search = query.toString();
  const suffix = search ? `?${search}` : "";
  const response = await fetch(`${API_URL}/articles${suffix}`);
  if (!response.ok) {
    throw new Error(`Articles could not be loaded (${response.status}).`);
  }
  return response.json() as Promise<Article[]>;
}

export async function fetchArticle(slug: string): Promise<Article> {
  const response = await fetch(`${API_URL}/articles/${encodeURIComponent(slug)}`);
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "This article could not be found."
        : `Article could not be loaded (${response.status}).`,
    );
  }
  return response.json() as Promise<Article>;
}

export async function saveArticle(
  payload: ArticlePayload,
  existingSlug?: string,
): Promise<Article> {
  const response = await fetch(
    existingSlug
      ? `${API_URL}/articles/${encodeURIComponent(existingSlug)}`
      : `${API_URL}/articles`,
    {
      method: existingSlug ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(parseApiError(detail) || `Article could not be saved (${response.status}).`);
  }
  return response.json() as Promise<Article>;
}

export async function deleteArticle(slug: string): Promise<void> {
  const response = await fetch(`${API_URL}/articles/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(parseApiError(detail) || `Article could not be deleted (${response.status}).`);
  }
}

function parseApiError(body: string): string {
  if (!body.trim()) return "";
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object"
      && parsed !== null
      && "message" in parsed
    ) {
      const { message } = parsed;
      return Array.isArray(message)
        ? message.join(", ")
        : typeof message === "string" ? message : "";
    }
    return "";
  } catch (error) {
    if (error instanceof SyntaxError) return "";
    throw error;
  }
}

export function formatArticleDate(date: string): string {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "Recently published"
    : new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}
