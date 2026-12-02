import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// 단위 테스트. tsconfig 의 "@/*" → ./src/* 를 똑같이 매핑한다.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // 기본은 node 환경(순수 함수). DOM 이 필요한 테스트는 파일 상단에 `// @vitest-environment jsdom` 으로 지정한다
    // (jsdom·Testing Library 는 2026-12-02 에 들였다. 예: src/components/support-dialog.test.tsx).
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
