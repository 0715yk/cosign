import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

// 웹 접근성: jsx-a11y recommended 를 전부 error 로 올린다(처음부터 0 위반으로 시작해 회귀를 막는다).
// jsx-a11y 플러그인은 eslint-config-next 가 이미 등록하므로 규칙만 덮어쓴다.
const a11yRules = {
  ...Object.fromEntries(Object.keys(jsxA11y.flatConfigs.recommended.rules).map((rule) => [rule, "error"])),
  // jsx-a11y 에서 폐기된 규칙. control-has-associated-label 이 대신한다.
  "jsx-a11y/label-has-for": "off",
};

const eslintConfig = [
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "build/**", "next-env.d.ts", "scripts/**", "_workspace/**"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    files: ["src/**/*.tsx", "src/**/*.jsx"],
    rules: {
      ...a11yRules,
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
];

export default eslintConfig;
