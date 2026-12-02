# 플랫폼별로 무엇을 어디서 읽는가

팀원이 쓰는 에이전트가 달라도 같은 규칙·스킬·게이트가 적용되게 한다. 2026-11-11 에 각 플랫폼 문서로 확인했다.
플랫폼이 경로를 바꾸면 이 표와 `scripts/sync-agents.sh` 를 같은 커밋에서 고친다.

| | 규칙 | 스킬 | 서브에이전트 |
|---|---|---|---|
| Claude Code | `CLAUDE.md` → `AGENTS.md` | `.claude/skills` (생성 사본) | `.claude/agents` (생성 사본) |
| Cursor | `AGENTS.md` | `.agents/skills` | `.claude/agents` (호환 경로로 읽는다) |
| Codex | `AGENTS.md` | `.agents/skills` | `.codex/agents/*.toml` (`.agents/agents/` 를 가리키는 포인터) |
| 그 밖(Copilot 등) | `AGENTS.md` | `AGENTS.md` §7 색인을 보고 파일을 직접 연다 | 없음 — `scripts/review-prompt.sh` 출력을 새 컨텍스트에 넘긴다 |

## git 훅은 플랫폼과 무관하다

게이트(`.githooks/`)는 에이전트가 아니라 git 이 실행한다. 어떤 에이전트로 커밋하든, 사람이 터미널이나 GUI 로 커밋하든
`core.hooksPath` 가 `.githooks` 로 설정된 클론에서는 똑같이 돈다. 설정은 클론마다 한 번, `초기 세팅` 명령으로 한다(`AGENTS.md` §1).
새로 클론한 환경(클라우드에서 도는 에이전트 포함)은 이 설정이 없으므로 `scripts/check.sh` 가 실패하며 알려 준다.

## 알려진 차이

- Cursor 는 `.agents/skills` 와 `.claude/skills` 를 둘 다 읽는다. 사본이라 내용은 같지만 같은 스킬이 두 번 보일 수 있다.
  Claude Code 가 `.claude/skills` 만 읽기 때문에 사본을 없앨 수 없다.
- Cursor 의 서브에이전트는 `.cursor/agents` 가 `.claude/agents` 보다 우선한다. 같은 이름을 `.cursor/agents` 에 만들지 않는다.
- Codex 의 `.codex/agents/*.toml` 은 문서로만 확인했고 이 저장소에서 실행해 보지 않았다. 처음 쓰는 사람이 확인하고 이 줄을 고친다.
- reviewer 모델 등급을 플랫폼별 모델로 옮기는 표는 `models.md` 에 있다. 기준일과 갱신 절차도 그 파일에 있다.
  Astra 를 쓸 수 없는 요금제면 Sol 로 검수하고 `models.md` 의 규칙대로 그 사실을 사용자에게 알린다.
