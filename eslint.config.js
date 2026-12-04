import vuetify from "eslint-config-vuetify";

export default vuetify(
  {
    ts: true,
  },
  {
    name: "project/style",
    // Match the existing code style: double quotes, semicolons, parenthesized arrow params
    rules: {
      "@stylistic/quotes": ["error", "double", { avoidEscape: true }],
      "@stylistic/semi": ["error", "always"],
      "@stylistic/member-delimiter-style": [
        "error",
        {
          multiline: { delimiter: "semi", requireLast: true },
          singleline: { delimiter: "semi", requireLast: false },
        },
      ],
      "@stylistic/arrow-parens": ["error", "always"],
      "@stylistic/space-before-function-paren": [
        "error",
        { anonymous: "always", named: "never", asyncArrow: "always" },
      ],
      "antfu/top-level-function": "off",
      "@typescript-eslint/member-ordering": "off",
      // These suggested rewrites are not behavior-equivalent in this codebase
      "unicorn/prefer-number-properties": "off", // global isNaN coerces, Number.isNaN does not
      "unicorn/prefer-structured-clone": "off", // structuredClone throws where JSON cloning drops
      "unicorn/prefer-math-trunc": "off", // `| 0` is intentional 32-bit wraparound
      "unicorn/no-array-for-each": "off",
      "unicorn/no-array-sort": "off",
      "unicorn/no-for-loop": "off",
      "unicorn/no-object-as-default-parameter": "off",
      "unicorn/no-this-outside-of-class": "off", // Vue render functions use `this`
      "unicorn/prefer-includes-over-repeated-comparisons": "off",
    },
  },
  {
    name: "project/vue",
    files: ["**/*.vue"],
    rules: {
      // Alphabetical ordering would move props across `v-bind` spreads, which changes precedence
      "vue/attributes-order": ["error", { alphabetical: false }],
    },
  },
  {
    // Vendored jsPDF font file
    ignores: ["src/assets/fonts/**"],
  },
);
