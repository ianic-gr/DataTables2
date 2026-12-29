const SAFE_PROTOCOLS = new Set(["http", "https", "mailto", "tel"]);

/** `true` for relative URLs and for http(s), mailto and tel links. */
export function isSafeUrl(url: unknown): boolean {
  // Browsers ignore whitespace and control characters here, so "java\nscript:" still runs. Drop them before checking.
  const normalized = String(url).replace(/[\s\p{Cc}]/gu, "");
  const protocol = /^([^/?#:]*):/.exec(normalized)?.[1];

  return protocol === undefined || SAFE_PROTOCOLS.has(protocol.toLowerCase());
}

/** Returns the props without their `href` when it could run a script, e.g. `javascript:` or `data:` URLs from row data. */
export function safeLinkProps<T extends Record<string, unknown>>(props: T): T {
  if (props.href === undefined || props.href === null || isSafeUrl(props.href)) {
    return props;
  }

  return { ...props, href: undefined };
}
