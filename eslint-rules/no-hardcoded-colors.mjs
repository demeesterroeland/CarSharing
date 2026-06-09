/**
 * ESLint rule: no-hardcoded-colors
 *
 * Inline literal colors (`#hex`, `rgb()/rgba()`, `hsl()/hsla()`) do NOT
 * re-resolve when the theme swaps via `data-theme`, so they stay fixed across
 * the paper/mono themes (see #373). This rule flags such literals so authors
 * reach for the `tokens.*` helpers (`@/lib/theme-tokens`) or a CSS `var(--…)`
 * instead.
 *
 * Allowlisted (theme-agnostic by design):
 *   - `#fff` / `#ffffff` — white text on fixed-dark surfaces (buttons, banners)
 *   - `rgb(0,0,0,…)` / `rgba(0,0,0,…)` — black shadows and modal scrims
 *
 * Genuinely intentional one-offs (PWA themeColor metadata, per-theme imperative
 * branches) should carry an inline `// eslint-disable-next-line
 * local/no-hardcoded-colors` with a reason.
 */

const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const COLOR_FN = /\b(?:rgba?|hsla?)\([^)]*\)/gi;

function offenders(str) {
  const found = [];
  for (const m of str.matchAll(HEX)) {
    const v = m[0].toLowerCase();
    if (v !== "#fff" && v !== "#ffffff") found.push(m[0]);
  }
  for (const m of str.matchAll(COLOR_FN)) {
    const compact = m[0].replace(/\s+/g, "").toLowerCase();
    // Allow pure-black shadows/scrims: rgb(0,0,0) / rgba(0,0,0,…)
    if (!/^rgba?\(0,0,0[,)]/.test(compact)) found.push(m[0]);
  }
  return found;
}

function check(context, node, str) {
  if (typeof str !== "string") return;
  const bad = offenders(str);
  if (bad.length > 0) {
    context.report({
      node,
      messageId: "hardcoded",
      data: { colors: bad.join(", ") },
    });
  }
}

const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow hardcoded colors in source; use theme tokens (@/lib/theme-tokens) or CSS vars so they swap with the theme.",
    },
    schema: [],
    messages: {
      hardcoded:
        "Hardcoded color {{colors}} won't follow the theme. Use a tokens.* value or a var(--…) instead.",
    },
  },
  create(context) {
    return {
      Literal(node) {
        check(context, node, node.value);
      },
      TemplateElement(node) {
        check(context, node, node.value && node.value.cooked);
      },
    };
  },
};

export default {
  rules: { "no-hardcoded-colors": rule },
};
