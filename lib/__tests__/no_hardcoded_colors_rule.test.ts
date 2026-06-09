// Unit test for the local ESLint rule that guards the #373 theming cleanup.
import { RuleTester } from "eslint";
import { afterAll, describe, it } from "vitest";
// @ts-expect-error — plain ESM rule module, no types
import plugin from "../../eslint-rules/no-hardcoded-colors.mjs";

// RuleTester drives the cases through its own describe/it; point those at vitest.
RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const rule = plugin.rules["no-hardcoded-colors"];
const ruleTester = new RuleTester();

ruleTester.run("local/no-hardcoded-colors", rule, {
  valid: [
    // token references
    "const s = { color: tokens.text.primary, background: tokens.accent.tint };",
    // white on dark surfaces is allowed
    'const s = { color: "#fff" };',
    'const s = { color: "#ffffff" };',
    // black shadows / scrims are allowed
    'const s = { boxShadow: "0 1px 4px rgba(0,0,0,0.07)" };',
    'const s = { background: "rgba(0, 0, 0, 0.45)" };',
    // CSS var refs are fine
    'const s = { background: "var(--paper)" };',
  ],
  invalid: [
    { code: 'const s = { color: "#a83929" };', errors: [{ messageId: "hardcoded" }] },
    { code: 'const s = { color: "#abc" };', errors: [{ messageId: "hardcoded" }] },
    {
      code: 'const s = { background: "rgba(185, 28, 28, 0.08)" };',
      errors: [{ messageId: "hardcoded" }],
    },
    // hex embedded in a compound value (border) is still caught
    { code: 'const s = { border: "1px solid #fde68a" };', errors: [{ messageId: "hardcoded" }] },
    // template literal branch
    { code: "const s = { border: `1px solid #fde68a` };", errors: [{ messageId: "hardcoded" }] },
  ],
});
