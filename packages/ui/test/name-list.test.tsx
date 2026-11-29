/*
 * NameList / formatList：按语言连接、人多时折叠、自定义折叠写法、“或”、“另外 N 人”按钮、renderName、英文。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NameList } from "../src/components/name-list/name-list";
import { formatList } from "../src/lib/format";
import { UIProvider } from "../src/lib/ui-provider";

afterEach(cleanup);

const PEOPLE = ["陆明远", "苏瑾瑜", "顾行健", "韩清晏", "许知微"];

describe("formatList", () => {
  it("中文顿号和“和”，人多时折叠", () => {
    expect(formatList(["陆明远"])).toBe("陆明远");
    expect(formatList(["陆明远", "苏瑾瑜"])).toBe("陆明远和苏瑾瑜");
    expect(formatList(PEOPLE.slice(0, 3))).toBe("陆明远、苏瑾瑜和顾行健");
    expect(formatList(PEOPLE, { max: 3 })).toBe("陆明远、苏瑾瑜和另外 3 人");
    expect(formatList(PEOPLE, { max: 5 })).toBe("陆明远、苏瑾瑜、顾行健、韩清晏和许知微");
    expect(formatList(PEOPLE, { max: 1 })).toBe("陆明远和另外 4 人");
    expect(formatList(["a", "b", "c"], { type: "disjunction" })).toBe("a、b或c");
    expect(formatList(["设计组", "前端组", "测试组"], { max: 2, rest: (n) => `另外 ${n} 个小组` })).toBe("设计组和另外 2 个小组");
  });

  it("英文", () => {
    expect(formatList(["Lu Mingyuan", "Su Jinyu", "Gu Xingjian", "Han Qingyan"], { max: 3, locale: "en-US" })).toBe("Lu Mingyuan, Su Jinyu, and 2 others");
    expect(formatList(["Lu Mingyuan", "Su Jinyu"], { max: 1, locale: "en-US" })).toBe("Lu Mingyuan and 1 other");
  });
});

describe("NameList", () => {
  it("文字和 formatList 一样；没有 onShowRest 时没有按钮", () => {
    const { container } = render(<NameList names={PEOPLE} max={3} />);
    expect(container.textContent).toBe("陆明远、苏瑾瑜和另外 3 人");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("另外 N 人是按钮，名称包含看得见的文字；参数是折叠掉的名字", () => {
    const onShowRest = vi.fn();
    render(<NameList names={PEOPLE} max={3} onShowRest={onShowRest} />);
    const more = screen.getByRole("button", { name: "查看另外 3 人" });
    expect(more.textContent).toBe("另外 3 人");
    fireEvent.click(more);
    expect(onShowRest).toHaveBeenCalledWith(["顾行健", "韩清晏", "许知微"]);
  });

  it("renderName；英文", () => {
    const { container } = render(
      <UIProvider locale="en-US">
        <NameList names={["Lu Mingyuan", "Su Jinyu", "Gu Xingjian"]} renderName={(n) => <strong>{n}</strong>} />
      </UIProvider>,
    );
    expect(container.textContent).toBe("Lu Mingyuan, Su Jinyu, and Gu Xingjian");
    expect([...container.querySelectorAll("strong")].map((s) => s.textContent)).toEqual(["Lu Mingyuan", "Su Jinyu", "Gu Xingjian"]);
  });
});
