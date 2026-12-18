/**
 * docs/markdown.ts
 *
 * Minimal Markdown parser for CHANGELOG.md: headings, paragraphs and bullet lists.
 * Inline formatting (`code`, **bold**, [links](url)) is rendered by DocsText.
 * It returns plain blocks, so pages render them with templates instead of v-html.
 */

export type MarkdownBlock
  = | { type: "heading"; level: number; text: string }
    | { type: "paragraph"; text: string }
    | { type: "list"; items: string[] };

export function parseMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] | null = null;

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
    if (list) {
      blocks.push({ type: "list", items: list });
      list = null;
    }
  };

  for (const rawLine of source.split("\n")) {
    const line = rawLine.trimEnd();
    const heading = /^(#{1,6})\s+(\S.*)$/.exec(line);
    const item = /^\s*[-*]\s+(\S.*)$/.exec(line);

    if (heading) {
      flush();
      blocks.push({ type: "heading", level: heading[1]!.length, text: heading[2]! });
    } else if (item) {
      if (paragraph.length > 0) {
        flush();
      }
      (list ??= []).push(item[1]!);
    } else if (!line.trim()) {
      flush();
    } else if (list && /^\s+/.test(rawLine)) {
      // Continuation of the previous list item
      list[list.length - 1] += ` ${line.trim()}`;
    } else {
      if (list) {
        flush();
      }
      paragraph.push(line.trim());
    }
  }

  flush();
  return blocks;
}

/** One release section of the changelog: its heading and the blocks under it. */
export interface ChangelogRelease {
  title: string;
  version: string;
  date: string;
  blocks: MarkdownBlock[];
}

/** Splits a Keep-a-Changelog document into its intro and one entry per `## ` release. Brackets around the version are dropped. */
export function parseChangelog(source: string) {
  const intro: MarkdownBlock[] = [];
  const releases: ChangelogRelease[] = [];

  for (const block of parseMarkdown(source)) {
    if (block.type === "heading" && block.level === 1) {
      continue;
    }

    if (block.type === "heading" && block.level === 2) {
      // "[1.0.3] - 2026-12-18", "1.0.3 - 2026-12-18" or "[Unreleased]"
      const [rawVersion = block.text, date = ""] = block.text.split(/\s+-\s+/, 2);
      const version = rawVersion.replace(/^\[(.*)\]$/, "$1");
      releases.push({ title: block.text, version, date, blocks: [] });
    } else if (releases.length > 0) {
      releases.at(-1)!.blocks.push(block);
    } else {
      intro.push(block);
    }
  }

  return { intro, releases };
}
