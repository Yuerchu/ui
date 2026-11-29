/*
 * DropZone / FileTrigger：选择文件、按类型过滤（MIME、通配、扩展名）、单选只取第一个。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DropZone } from "../src/components/drop-zone/drop-zone";

afterEach(cleanup);

const file = (name: string, type: string) => new File(["x"], name, { type });

function choose(container: HTMLElement, files: File[]) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}

describe("DropZone", () => {
  it("按 MIME 类型过滤，拒绝的文件交给 onReject", () => {
    let ok: string[] = [];
    let bad: string[] = [];
    const { container } = render(
      <DropZone
        acceptedFileTypes={["image/png"]}
        allowsMultiple
        onSelect={(f) => (ok = f.map((x) => x.name))}
        onReject={(f) => (bad = f.map((x) => x.name))}
      />,
    );
    choose(container, [file("a.png", "image/png"), file("b.pdf", "application/pdf")]);
    expect(ok).toEqual(["a.png"]);
    expect(bad).toEqual(["b.pdf"]);
  });

  it("通配和扩展名", () => {
    let ok: string[] = [];
    const { container } = render(
      <DropZone acceptedFileTypes={["image/*", ".pdf"]} allowsMultiple onSelect={(f) => (ok = f.map((x) => x.name))} />,
    );
    choose(container, [file("a.jpg", "image/jpeg"), file("doc.PDF", ""), file("x.zip", "application/zip")]);
    expect(ok).toEqual(["a.jpg", "doc.PDF"]);
  });

  it("不允许多选时只取第一个", () => {
    let ok: string[] = [];
    const { container } = render(<DropZone onSelect={(f) => (ok = f.map((x) => x.name))} />);
    choose(container, [file("1.txt", "text/plain"), file("2.txt", "text/plain")]);
    expect(ok).toEqual(["1.txt"]);
  });
});

describe("DropZone 大小和数量", () => {
  const sized = (name: string, bytes: number) => new File([new Uint8Array(bytes)], name, { type: "text/plain" });

  it("超过 maxSize 的文件被拒绝（size），其余照收", () => {
    let ok: string[] = [];
    const rejected: [string[], string][] = [];
    const { container } = render(
      <DropZone allowsMultiple maxSize={100} onSelect={(f) => (ok = f.map((x) => x.name))} onReject={(f, r) => rejected.push([f.map((x) => x.name), r])} />,
    );
    choose(container, [sized("small.txt", 50), sized("big.txt", 101), sized("edge.txt", 100)]);
    expect(ok).toEqual(["small.txt", "edge.txt"]);
    expect(rejected).toEqual([[["big.txt"], "size"]]);
  });

  it("超过 maxFiles 的被拒绝（count）；类型、大小、数量依次过滤", () => {
    let ok: string[] = [];
    const rejected: [string[], string][] = [];
    const { container } = render(
      <DropZone
        allowsMultiple
        maxFiles={2}
        maxSize={100}
        acceptedFileTypes={["text/plain"]}
        onSelect={(f) => (ok = f.map((x) => x.name))}
        onReject={(f, r) => rejected.push([f.map((x) => x.name), r])}
      />,
    );
    choose(container, [sized("1.txt", 10), new File(["x"], "a.png", { type: "image/png" }), sized("big.txt", 500), sized("2.txt", 10), sized("3.txt", 10)]);
    expect(ok).toEqual(["1.txt", "2.txt"]);
    expect(rejected).toEqual([
      [["a.png"], "type"],
      [["big.txt"], "size"],
      [["3.txt"], "count"],
    ]);
  });

  it("maxFiles 为 0（名额用完）时全部拒绝，不调用 onSelect", () => {
    let called = false;
    let reason = "";
    const { container } = render(<DropZone allowsMultiple maxFiles={0} onSelect={() => (called = true)} onReject={(_, r) => (reason = r)} />);
    choose(container, [sized("1.txt", 10)]);
    expect(called).toBe(false);
    expect(reason).toBe("count");
  });
});
