import { expect, test } from "bun:test";
import { svgoOptimizer } from "astro/config";

// The css-select override only covers SVGO 4.1.0. Recheck bun audit on SVGO updates
// and remove the override once SVGO resolves domutils >=4.1.0 on its own.
test("SVG optimization keeps visible descendants and scopes styles to matching elements", async () => {
  const optimizer = svgoOptimizer({ plugins: ["removeHiddenElems", "inlineStyles"] });
  const svg = [
    "<svg><style>g > circle{display:none} g > rect{fill:red}</style>",
    '<g visibility="hidden"><circle visibility="visible" r="2"/>',
    '<rect visibility="visible" width="5" height="5"/></g>',
    '<circle r="3"/></svg>',
  ].join("");

  const result = await optimizer.optimize(svg, "icon.svg");
  expect(result).not.toContain('r="2"');
  expect(result).toContain('<circle r="3"');
  expect(result).toMatch(/<rect\b[^>]*style="fill:red"/);
});
