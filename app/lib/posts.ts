import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import html from "remark-html";
import fs from "fs";
import path from "path";

export interface MarginNote {
  id: string;
  label?: string;
  html: string;
}

export interface Post {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  length: number;
  readTime: string;
  marginNotes: MarginNote[];
  draft?: boolean;
}

// Function to calculate reading time (assuming 200 words per minute)
function calculateReadingTime(content: string): string {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes} min read`;
}

// Function to generate excerpt from content
function generateExcerpt(content: string, maxLength: number = 210): string {
  const plainText = content
    // Remove footnote definitions
    .replace(/^\[\^[^\]]+\]:.*$/gm, "")
    // Remove inline margin notes ^[...], ^{...} and footnote refs [^1]
    .replace(/\^\[[^\]]*\]/g, "")
    .replace(/\^\{[^}]*\}/g, "")
    .replace(/\[\^[^\]]+\]/g, "")
    // Replace markdown links [label](url) with label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove remaining markdown syntax
    .replace(/[#*`_~\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plainText.length > maxLength
    ? plainText.substring(0, maxLength).trimEnd() + "..."
    : plainText;
}

function formatBareUrlLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length === 0) return host;
    const tail = segments[segments.length - 1];
    const preview =
      tail.length > 28 ? `${tail.slice(0, 26)}…` : tail;
    return `${host}/${preview}`;
  } catch {
    return url;
  }
}

function tidyMarginNoteHtml(rawHtml: string): string {
  // Strip remark footnote backref links and wrapping <p> tags
  let cleaned = rawHtml
    .replace(/\s*<a[^>]*data-footnote-backref[^>]*>[\s\S]*?<\/a>/g, "")
    .trim();

  // Unwrap single/multiple <p> tags into phrasing-safe breaks so margin notes are valid inside <p>
  cleaned = cleaned
    .replace(/^<p>/, "")
    .replace(/<\/p>$/, "")
    .replace(/<\/p>\s*<p>/g, "<br /><br />");

  // Shorten bare URL link text for cleaner margin readability while keeping full href
  cleaned = cleaned.replace(
    /<a([^>]*href="([^"]+)"[^>]*)>([^<]+)<\/a>/g,
    (match, attrs, href, text) => {
      const trimmedText = text.trim();
      if (trimmedText === href || /^https?:\/\//.test(trimmedText)) {
        const pretty = formatBareUrlLabel(href);
        return `<a${attrs} target="_blank" rel="noopener noreferrer" title="${href}">${pretty}</a>`;
      }
      return `<a${attrs} target="_blank" rel="noopener noreferrer">${text}</a>`;
    },
  );

  return cleaned.trim();
}

/**
 * Supports three ways to write margin notes in markdown:
 *  1. Standard GFM footnotes: [^1] ... [^1]: note text
 *  2. Inline numbered margin notes: ^[note text]
 *  3. Inline unnumbered margin notes: ^{note text}
 */
async function markdownToHtmlWithMarginNotes(markdown: string): Promise<string> {
  const unnumberedKeys = new Set<string>();
  const extraDefs: string[] = [];
  let inlineCounter = 0;

  // Convert inline ^[note] and ^{note} into synthetic footnote references
  let preprocessed = markdown.replace(
    /(?<!\\)\^(\[([^\]]+)\]|\{([^}]+)\})/g,
    (_match, _group, bracketText, braceText) => {
      inlineCounter += 1;
      const key = `mn-inline-${inlineCounter}`;
      const noteText = (bracketText ?? braceText ?? "").trim();
      if (braceText !== undefined) {
        unnumberedKeys.add(key);
      }
      extraDefs.push(`[^${key}]: ${noteText}`);
      return `[^${key}]`;
    },
  );

  if (extraDefs.length > 0) {
    preprocessed = `${preprocessed}\n\n${extraDefs.join("\n")}\n`;
  }

  const result = await remark()
    .use(remarkGfm)
    .use(html, { sanitize: false })
    .process(preprocessed);

  let rendered = result.toString();

  // Extract rendered footnote bodies from remark-gfm's footnotes section
  const footnoteSectionRegex =
    /<section[^>]*data-footnotes[^>]*>[\s\S]*?<\/section>/;
  const sectionMatch = rendered.match(footnoteSectionRegex);

  if (!sectionMatch) {
    return rendered;
  }

  const notesByKey = new Map<string, string>();
  const liRegex = /<li\s+id="([^"]+)">([\s\S]*?)<\/li>/g;
  let liMatch: RegExpExecArray | null;
  while ((liMatch = liRegex.exec(sectionMatch[0])) !== null) {
    const rawId = liMatch[1];
    // Normalize remark-html double prefix: user-content-user-content-fn-X -> X
    const key = rawId.replace(/^(?:user-content-)*fn-/, "");
    notesByKey.set(key, tidyMarginNoteHtml(liMatch[2]));
  }

  // Remove the bottom footnotes section now that notes live in the right margin
  rendered = rendered.replace(footnoteSectionRegex, "").trim();

  // Replace inline superscript footnote refs with Tufte-style margin note anchors
  let displayNum = 0;
  let uid = 0;
  const supRegex =
    /<sup>\s*<a[^>]*href="#(?:user-content-)*fn-([^"]+)"[^>]*data-footnote-ref[^>]*>[\s\S]*?<\/a>\s*<\/sup>/g;

  rendered = rendered.replace(supRegex, (_match, key: string) => {
    const bodyHtml = notesByKey.get(key);
    if (!bodyHtml) return "";

    uid += 1;
    const inputId = `mn-toggle-${uid}`;
    const isUnnumbered = unnumberedKeys.has(key);

    if (isUnnumbered) {
      return `<span class="margin-note-anchor"><label for="${inputId}" class="margin-note-toggle margin-note-toggle--symbol" aria-label="Toggle margin note">&#8224;</label><input type="checkbox" id="${inputId}" class="margin-note-checkbox" /><span class="margin-note" role="note"><span class="margin-note-body">${bodyHtml}</span></span></span>`;
    }

    displayNum += 1;
    return `<span class="margin-note-anchor"><label for="${inputId}" class="margin-note-toggle" aria-label="Toggle margin note ${displayNum}">${displayNum}</label><input type="checkbox" id="${inputId}" class="margin-note-checkbox" /><span class="margin-note" role="note"><span class="margin-note-num">${displayNum}</span><span class="margin-note-body">${bodyHtml}</span></span></span>`;
  });

  return rendered;
}

export const posts: Record<
  string,
  Omit<Post, "content" | "length" | "excerpt" | "readTime" | "marginNotes">
> = {
  "ooda-loop-failure-in-government": {
    id: "ooda-loop-failure-in-government",
    title: "Thinking in OODA loops",
    date: "2025-07-30",
  },
  "infinite-earth": {
    id: "infinite-earth",
    title: "The infinite earth",
    date: "2025-05-07",
  },
  "evals-and-vibes": {
    id: "evals-and-vibes",
    title: "Why vibes are everything",
    date: "2025-04-13",
  },

  "money-and-naval-power": {
    id: "money-and-naval-power",
    title: "Money and Naval Power",
    date: "2025-04-11",
  },
  "about-the-name": {
    id: "about-the-name",
    title: "About the name",
    date: "2025-04-11",
  },
  "seeing-china": {
    id: "seeing-china",
    title: "Seeing China for a week",
    date: "2025-10-21",
  },
  "malama-model": {
    id: "malama-model",
    title: "Training my own LLM from scratch",
    date: "2026-11-29",
    draft: true,
  },
};

async function parseFrontmatterNotes(
  rawNotes: unknown,
): Promise<MarginNote[]> {
  if (!Array.isArray(rawNotes)) return [];
  const parsed: MarginNote[] = [];

  for (let i = 0; i < rawNotes.length; i += 1) {
    const item = rawNotes[i];
    const text =
      typeof item === "string"
        ? item
        : item && typeof item === "object" && "text" in item
          ? String((item as { text: unknown }).text)
          : "";
    if (!text.trim()) continue;
    const label =
      item && typeof item === "object" && "label" in item
        ? String((item as { label: unknown }).label)
        : undefined;
    const rendered = await remark()
      .use(remarkGfm)
      .use(html, { sanitize: false })
      .process(text);
    parsed.push({
      id: `fm-note-${i + 1}`,
      label,
      html: tidyMarginNoteHtml(rendered.toString()),
    });
  }

  return parsed;
}

export async function getPost(id: string): Promise<Post | null> {
  try {
    const post = posts[id];
    if (!post) return null;

    const fullPath = path.join(process.cwd(), "content/posts", `${id}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { content, data } = matter(fileContents);
    const htmlContent = await markdownToHtmlWithMarginNotes(content);
    const marginNotes = await parseFrontmatterNotes(data?.notes);
    const length = content.split(/\s+/).filter(Boolean).length;
    const excerpt = generateExcerpt(content);
    const readTime = calculateReadingTime(content);

    return {
      ...post,
      content: htmlContent,
      length,
      excerpt,
      readTime,
      marginNotes,
    };
  } catch (error) {
    console.error(`Error loading post ${id}:`, error);
    return null;
  }
}

export async function getAllPosts(
  options: { includeDrafts?: boolean } = {},
): Promise<Post[]> {
  const { includeDrafts = false } = options;
  const postIds = Object.keys(posts).filter(
    (id) => includeDrafts || !posts[id].draft,
  );
  const postPromises = postIds.map(getPost);
  const allPosts = await Promise.all(postPromises);
  return allPosts
    .filter((post): post is Post => post !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
