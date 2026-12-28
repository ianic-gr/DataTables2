/**
 * docs/highlight.ts
 *
 * Syntax highlighting of the code blocks. Prism only splits the code into tokens; they are rendered as VNodes
 * (no v-html) and coloured by the `.token` rules in src/styles/docs.scss.
 */

import Prism from "prismjs";
import { h, type VNodeChild } from "vue";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";

export type CodeLang = "vue" | "ts" | "bash" | "json";

// <script setup lang="ts">: Prism reads script blocks as plain JavaScript by default
const markup = Prism.languages.markup as Prism.Grammar & { tag: { addInlined: (tag: string, lang: string) => void } };
markup.tag.addInlined("script", "typescript");

const grammars: Record<CodeLang, Prism.Grammar> = {
  vue: markup,
  ts: Prism.languages.typescript!,
  bash: Prism.languages.bash!,
  json: Prism.languages.json!,
};

/** The language of a code block, from its label and content. */
export function detectLang(code: string, label = ""): CodeLang {
  if (label === "terminal") {
    return "bash";
  }
  if (label.endsWith(".vue") || code.trimStart().startsWith("<")) {
    return "vue";
  }
  if (/^\s*(?:\{\s*["}]|\[)/.test(code)) {
    return "json";
  }
  return "ts";
}

function render(token: string | Prism.Token | Prism.TokenStream): VNodeChild {
  if (typeof token === "string") {
    return token;
  }
  if (Array.isArray(token)) {
    return token.map((child) => render(child));
  }

  return h("span", { class: ["token", token.type, token.alias] }, [render(token.content)]);
}

export function highlight(code: string, lang: CodeLang): VNodeChild {
  return render(Prism.tokenize(code, grammars[lang]));
}
