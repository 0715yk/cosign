# CLAUDE.md

@AGENTS.md

규칙의 원본은 `AGENTS.md` 다. 이 파일에는 규칙을 적지 않고, Claude Code 에서만 다른 사실만 적는다.

## Claude Code 전용

- Claude Code 는 스킬을 `.claude/skills`, 서브에이전트를 `.claude/agents` 에서 읽는다. 둘 다 생성물이다(`AGENTS.md` §8).
- `author`·`reviewer` 서브에이전트는 Agent 도구로 호출한다(절차는 `review-loop` 스킬).
- `.claude/settings.json` 이 `.env` 읽기를 막는다. 개인 설정은 `.claude/settings.local.json` 에 두며 커밋하지 않는다(gitignore).
