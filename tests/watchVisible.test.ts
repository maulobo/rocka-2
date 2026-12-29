import { afterEach, expect, test, vi } from "vitest";
import { watchVisible } from "../src/lib/watchVisible";

afterEach(() => vi.unstubAllGlobals());

test("si llegan varios avisos juntos, vale el último", () => {
  let notify!: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof notify) {
        notify = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  const seen: boolean[] = [];
  const stop = watchVisible(document.body, (visible) => seen.push(visible));
  notify([{ isIntersecting: false }, { isIntersecting: true }]);
  notify([{ isIntersecting: true }, { isIntersecting: false }]);
  expect(seen).toEqual([true, false]);
  stop();
  expect(disconnect).toHaveBeenCalledOnce();
});
