import { paperContent } from "@shared/paper-content";

export interface DocumentSection {
  id: string;
  title: string;
  content: string;
  level: number;
}

// Build sections from the ordered blocks: each heading starts a new section,
// and following paragraphs/list items become its content until the next heading.
export function extractDocumentSections(): DocumentSection[] {
  const sections: DocumentSection[] = [];
  let current: DocumentSection | null = null;

  for (const block of paperContent.blocks) {
    if (block.t === "h") {
      current = {
        id: block.id ?? "",
        title: block.text,
        level: block.level ?? 1,
        content: "",
      };
      sections.push(current);
    } else if (current) {
      const prefix = block.t === "li" ? "\n- " : "\n";
      current.content += prefix + block.text;
    }
  }

  return sections.map((s) => ({ ...s, content: s.content.trim() }));
}

// Full plain-text of the entire book.
export function getFullDocumentContent(): string {
  return paperContent.blocks
    .map((b) => {
      if (b.t === "h") return `\n\n${"#".repeat(b.level ?? 1)} ${b.text}`;
      if (b.t === "li") return `- ${b.text}`;
      return b.text;
    })
    .join("\n");
}

// A compact outline (all headings) — useful as a lightweight map of the book.
export function getDocumentOutline(): string {
  return paperContent.blocks
    .filter((b) => b.t === "h")
    .map((b) => `${"  ".repeat((b.level ?? 1) - 1)}- ${b.text}`)
    .join("\n");
}

// Cache derived sections once.
let cachedSections: DocumentSection[] | null = null;
function sections(): DocumentSection[] {
  if (!cachedSections) cachedSections = extractDocumentSections();
  return cachedSections;
}

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "of", "to", "in", "on", "for", "is", "are",
  "was", "were", "be", "been", "this", "that", "these", "those", "it", "its", "as",
  "at", "by", "with", "from", "what", "why", "how", "does", "do", "can", "you",
  "explain", "tell", "me", "about", "which", "who", "whom", "there", "their",
]);

function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

// Return the outline plus the full text of the sections most relevant to the query.
// Keeps the AI prompt focused and affordable instead of stuffing the whole book.
export function getRelevantContent(query: string, maxSections = 12): string {
  const outline = getDocumentOutline();
  const secs = sections();
  const terms = keywords(query);

  let chosen: DocumentSection[];
  if (terms.length === 0) {
    chosen = secs.slice(0, maxSections);
  } else {
    const scored = secs.map((s) => {
      const hay = (s.title + " " + s.content).toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (s.title.toLowerCase().includes(t)) score += 3;
        if (hay.includes(t)) score += 1;
      }
      return { s, score };
    });
    chosen = scored
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, maxSections)
      .map((x) => x.s);
    if (chosen.length === 0) chosen = secs.slice(0, maxSections);
  }

  const body = chosen
    .filter((s) => s.content.length > 0 || s.level <= 2)
    .map((s) => `## ${s.title}\n${s.content}`)
    .join("\n\n");

  return `BOOK OUTLINE (full table of contents):\n${outline}\n\nMOST RELEVANT SECTIONS:\n${body}`;
}
