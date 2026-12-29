import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Link from "@/components/datatables/cellRendererFrameworks/Link.vue";
import { isSafeUrl, safeLinkProps } from "@/utils/safeLinkProps";

describe("isSafeUrl", () => {
  it.each(["https://example.com", "HTTP://example.com", "mailto:a@b.c", "tel:+30210", "/cars/1", "cars?t=10:30", "//cdn.example.com", "#top", ""])(
    "allows %j",
    (url) => expect(isSafeUrl(url)).toBe(true),
  );

  it.each(["javascript:alert(1)", "JavaScript:alert(1)", "  javascript:alert(1)", "java\nscript:alert(1)", "\u0001javascript:alert(1)", "javascript\t:alert(1)", "data:text/html,x", "vbscript:x"])(
    "rejects %j",
    (url) => expect(isSafeUrl(url)).toBe(false),
  );
});

describe("safeLinkProps", () => {
  it("drops only an unsafe href", () => {
    expect(safeLinkProps({ href: "javascript:alert(1)", text: "x" })).toEqual({ href: undefined, text: "x" });

    const safe = { href: "/cars", text: "x" };
    expect(safeLinkProps(safe)).toBe(safe);
  });

  it("DTLink renders no href for a javascript: URL", () => {
    const link = mount(Link, { props: { options: { href: "javascript:alert(1)", text: "Audi" } } }).find("a");
    expect(link.attributes("href")).toBeUndefined();
    expect(link.text()).toBe("Audi");
  });
});
