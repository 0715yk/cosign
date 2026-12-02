// @vitest-environment jsdom
// 사고(2026-12-02): 응원 뒤 "닫기" 버튼으로 닫으면 다시 열어도 완료 화면이 남아 재응원이 막혔다
// (worklog/2026-12-02-support-dialog-reopen.md). 열 때마다 응원 화면부터 시작하는지 지킨다.
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SAMPLE_RAPPERS } from "@/lib/domain/sample-data";
import { SupportDialog } from "./support-dialog";

const support = vi.fn(async () => ({ id: "s", rapperHandle: "jay-k", fan: "f", amount: 5, at: "t", supporterNo: 4 }));
vi.mock("@/store/ledger-store", () => ({
  useLedgerStore: (select: (s: { support: typeof support }) => unknown) => select({ support }),
}));

afterEach(cleanup);

describe("SupportDialog", () => {
  it.each(["닫기 버튼", "Esc"])("응원 → %s 로 닫기 → 다시 열면 응원 화면", async (how) => {
    const user = userEvent.setup();
    render(<SupportDialog rapper={SAMPLE_RAPPERS[0]} work={SAMPLE_RAPPERS[0].works[0]} nextNo={4} already={false} />);

    await user.click(screen.getByRole("button", { name: /이 곡 응원하기/ }));
    await user.click(screen.getByRole("button", { name: "응원하기" }));
    expect(await screen.findByText("사인이 남았습니다")).toBeTruthy();

    if (how === "Esc") await user.keyboard("{Escape}");
    else await user.click(screen.getAllByRole("button", { name: "닫기" }).find((b) => !b.querySelector("svg"))!);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: /이 곡 응원하기/ }));
    expect(screen.getByRole("button", { name: "응원하기" })).toBeTruthy();
    expect(screen.queryByText("사인이 남았습니다")).toBeNull();
  });

  it("이미 서포터면 번호가 그대로라고 안내한다", async () => {
    const user = userEvent.setup();
    render(<SupportDialog rapper={SAMPLE_RAPPERS[0]} work={SAMPLE_RAPPERS[0].works[0]} nextNo={4} already />);
    await user.click(screen.getByRole("button", { name: /이 곡 응원하기/ }));
    expect(screen.getByRole("dialog").textContent).toContain("이미 제이케이의 4번째 서포터");
  });
});
