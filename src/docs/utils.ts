/**
 * docs/utils.ts
 *
 * Helpers of the documentation app. Not part of the library.
 */

/** "My heading: Title" → "my-heading-title" */
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .join("-");
