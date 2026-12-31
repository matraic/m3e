import { expect, test } from "@playwright/test";
import type { TestCase, TestResult } from "@playwright/test/reporter";

import { coverageAttachment, type CoverageFunctions } from "./coverage-data";
import BrowserCoverageReporter from "./coverage-reporter";

test("coverage is merged by component and consumed attachments are released", () => {
  const reporter = new BrowserCoverageReporter();
  const component = (name: string) =>
    ({ location: { file: `C:\\project\\test\\${name}\\example.spec.ts` } }) as TestCase;
  const result = (functions: CoverageFunctions) =>
    ({
      attachments: [
        { name: coverageAttachment, body: Buffer.from(JSON.stringify(functions)), contentType: "application/json" },
        { name: "other", body: Buffer.from("keep"), contentType: "text/plain" },
      ],
    }) as TestResult;
  const first = result([
    {
      functionName: "example",
      isBlockCoverage: true,
      ranges: [
        { startOffset: 0, endOffset: 100, count: 2 },
        { startOffset: 20, endOffset: 40, count: 0 },
      ],
    },
  ]);
  const second = result([
    {
      functionName: "example",
      isBlockCoverage: true,
      ranges: [{ startOffset: 0, endOffset: 100, count: 1 }],
    },
  ]);
  const other = result([
    {
      functionName: "example",
      isBlockCoverage: true,
      ranges: [{ startOffset: 0, endOffset: 100, count: 5 }],
    },
  ]);

  reporter.onTestEnd(component("button"), first);
  reporter.onTestEnd(component("slider"), other);
  reporter.onTestEnd(component("button"), second);

  expect(reporter["data"].get("button")).toEqual([
    {
      functionName: "example",
      isBlockCoverage: true,
      ranges: [
        { startOffset: 0, endOffset: 100, count: 3 },
        { startOffset: 20, endOffset: 40, count: 1 },
      ],
    },
  ]);
  expect(reporter["data"].get("slider")?.[0].ranges[0].count).toBe(5);
  expect(first.attachments[0].body).toBeUndefined();
  expect(second.attachments[0].body).toBeUndefined();
  expect(first.attachments[1].body?.toString()).toBe("keep");
});
