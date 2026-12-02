import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev(16.4+)가 AGENTS.md 끝에 자기 안내 블록을 덧붙인다. 규칙 원본은 우리 AGENTS.md 하나이고,
  // dev 를 돌릴 때마다 작업 트리가 바뀌면 커밋 게이트에 걸리므로 끈다(asset-market-lab 에서 겪은 함정).
  agentRules: false,
};

export default nextConfig;
