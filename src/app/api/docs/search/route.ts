import { source } from "@/lib/source";
import { createFromSource } from "fumadocs-core/search/server";

export const { GET } = createFromSource(source, {
  // Support both English and Chinese languages
  localeMap: {
    en: "english",
    zh: "english", // Use english tokenizer for Chinese until better Chinese support is available
  },
});
