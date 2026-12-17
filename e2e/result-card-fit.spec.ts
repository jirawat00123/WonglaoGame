import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { wheelCategories } from "../src/data/wheelContent";
import { getWheelResultPresentation } from "../src/game/wheelResultPresentation";

type FitRow = {
  cardId: string;
  category: string;
  viewport: string;
  characterCount: number;
  fontSize: number | string;
  status: "PASS" | "FAIL";
  winnerGap: number | string;
  centerGap: number | string;
  detail: string;
};

function graphemeCount(value: string): number {
  return Array.from(new Intl.Segmenter("th", { granularity: "grapheme" }).segment(value)).length;
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

test("all 72 Group cards fit within the iOS result frame at the required viewport", async ({
  page,
}, testInfo) => {
  test.setTimeout(360_000);
  const viewport = testInfo.project.use.viewport as { width: number; height: number };
  const viewportLabel = `${viewport.width}×${viewport.height}`;
  const rows: FitRow[] = [];
  const cards = wheelCategories.flatMap((category) =>
    category.cards.map((card) => ({ category, card })),
  );

  expect(wheelCategories).toHaveLength(6);
  expect(cards).toHaveLength(72);

  for (const { category, card } of cards) {
    const presentation = getWheelResultPresentation(card);
    const characterCount =
      graphemeCount(presentation.title) +
      graphemeCount(presentation.condition ?? "") +
      graphemeCount(presentation.action);

    try {
      await page.goto(`/?e2eCardId=${encodeURIComponent(card.id)}#wheel`, {
        waitUntil: "domcontentloaded",
      });

      const layout = page.getByTestId("wheel-game-layout");
      const prompt = page.locator(".result-prompt");
      const frame = page.getByTestId("wheel-result-card");
      await expect(layout).toHaveAttribute("data-wheel-phase", "resultReady", {
        timeout: 8_000,
      });
      await expect(frame).toBeVisible();
      await expect(prompt).toHaveAttribute("data-fit-status", /pass|fail/, {
        timeout: 8_000,
      });

      const metrics = await page.evaluate(() => {
        const frameElement = document.querySelector<HTMLElement>(
          '[data-testid="wheel-result-card"]',
        );
        const promptElement = document.querySelector<HTMLElement>(".result-prompt");
        const layoutElement = document.querySelector<HTMLElement>(
          '[data-testid="wheel-game-layout"]',
        );
        const winnerElement = layoutElement?.querySelector<HTMLElement>(
          ".wheel-winner-icon-layer",
        );
        const centerElement = layoutElement?.querySelector<HTMLElement>(
          ".wheel-center-control",
        );
        const headerElement = document.querySelector<HTMLElement>(".wheel-site-header");
        if (
          !frameElement ||
          !promptElement ||
          !layoutElement ||
          !winnerElement ||
          !centerElement ||
          !headerElement
        ) {
          throw new Error("Required result frame, winner icon, center button, or header is missing.");
        }

        const frameRect = frameElement.getBoundingClientRect();
        const winnerRect = winnerElement.getBoundingClientRect();
        const centerRect = centerElement.getBoundingClientRect();
        const headerRect = headerElement.getBoundingClientRect();
        const frameStyle = getComputedStyle(frameElement);
        const inner = {
          left:
            frameRect.left +
            (Number.parseFloat(frameStyle.borderLeftWidth) || 0) +
            (Number.parseFloat(frameStyle.paddingLeft) || 0),
          right:
            frameRect.right -
            (Number.parseFloat(frameStyle.borderRightWidth) || 0) -
            (Number.parseFloat(frameStyle.paddingRight) || 0),
          top:
            frameRect.top +
            (Number.parseFloat(frameStyle.borderTopWidth) || 0) +
            (Number.parseFloat(frameStyle.paddingTop) || 0),
          bottom:
            frameRect.bottom -
            (Number.parseFloat(frameStyle.borderBottomWidth) || 0) -
            (Number.parseFloat(frameStyle.paddingBottom) || 0),
        };
        const textBlocks = Array.from(
          frameElement.querySelectorAll<HTMLElement>(
            ".result-category, .result-condition, .result-prompt, .result-hint",
          ),
        );
        let textInsideFrame = true;
        const blockRects: DOMRect[][] = [];

        for (const block of textBlocks) {
          const range = document.createRange();
          range.selectNodeContents(block);
          const rects = Array.from(range.getClientRects()).filter(
            (rect) => rect.width > 0 && rect.height > 0,
          );
          if (block.textContent?.trim() && rects.length === 0) textInsideFrame = false;
          for (const rect of rects) {
            if (
              rect.left < inner.left - 0.75 ||
              rect.right > inner.right + 0.75 ||
              rect.top < inner.top - 0.75 ||
              rect.bottom > inner.bottom + 0.75
            ) {
              textInsideFrame = false;
            }
          }
          blockRects.push(rects);
        }

        const overlapPairs: string[] = [];
        for (let index = 0; index < blockRects.length - 1; index += 1) {
          const current = blockRects[index] ?? [];
          const next = blockRects[index + 1] ?? [];
          for (const currentRect of current) {
            for (const nextRect of next) {
              const horizontalOverlap =
                Math.min(currentRect.right, nextRect.right) -
                Math.max(currentRect.left, nextRect.left);
              const verticalOverlap =
                Math.min(currentRect.bottom, nextRect.bottom) -
                Math.max(currentRect.top, nextRect.top);
              if (horizontalOverlap > 0.75 && verticalOverlap > 0.75) {
                overlapPairs.push(
                  `${textBlocks[index]?.className} / ${textBlocks[index + 1]?.className}`,
                );
              }
            }
          }
        }
        const textBlocksOverlap = overlapPairs.length > 0;

        const layoutStyle = getComputedStyle(layoutElement);
        return {
          fitStatus: promptElement.dataset.fitStatus ?? "missing",
          fontSize: Number(promptElement.dataset.fitFontSize ?? promptElement.style.fontSize),
          promptText: promptElement.textContent ?? "",
          titleText: frameElement.querySelector(".result-category")?.textContent ?? "",
          conditionText: frameElement.querySelector(".result-condition")?.textContent ?? "",
          hintText: frameElement.querySelector(".result-hint")?.textContent ?? "",
          winnerGap: winnerRect.top - frameRect.bottom,
          centerGap: centerRect.top - frameRect.bottom,
          headerGap: frameRect.top - headerRect.bottom,
          textInsideFrame,
          textBlocksOverlap,
          overlapPairs,
          frameHeight: frameRect.height,
          safeTop: Number(layoutElement.dataset.resultCardSafeTop ?? 0),
          safeBottom: Number(layoutElement.dataset.resultCardSafeBottom ?? 0),
          declaredBottom: Number.parseFloat(
            layoutStyle.getPropertyValue("--result-card-bottom"),
          ),
        };
      });

      const exactText =
        metrics.titleText === presentation.title &&
        metrics.conditionText === (presentation.condition ?? "") &&
        metrics.promptText === presentation.action &&
        metrics.hintText === "แตะที่ว่างเพื่อกลับ";
      const pass =
        metrics.fitStatus === "pass" &&
        metrics.fontSize >= 32 &&
        metrics.fontSize <= 64 &&
        metrics.fontSize % 2 === 0 &&
        metrics.winnerGap >= 7.99 &&
        metrics.centerGap >= 7.99 &&
        metrics.headerGap >= 7.99 &&
        metrics.textInsideFrame &&
        !metrics.textBlocksOverlap &&
        exactText;

      const details = [
        metrics.fitStatus !== "pass" ? "text did not fit" : "",
        metrics.fontSize < 32 || metrics.fontSize > 64 ? "font outside 32–64px" : "",
        metrics.winnerGap < 7.99 ? "less than 8px from winner icon" : "",
        metrics.centerGap < 7.99 ? "less than 8px from center button" : "",
        metrics.headerGap < 7.99 ? "less than 8px from header" : "",
        !metrics.textInsideFrame ? "text outside frame inner bounds" : "",
        metrics.textBlocksOverlap ? `text blocks overlap: ${metrics.overlapPairs.join(", ")}` : "",
        !exactText ? "rendered text differs from source" : "",
      ].filter(Boolean);

      rows.push({
        cardId: card.id,
        category: category.label,
        viewport: viewportLabel,
        characterCount,
        fontSize: metrics.fontSize,
        status: pass ? "PASS" : "FAIL",
        winnerGap: metrics.winnerGap.toFixed(2),
        centerGap: metrics.centerGap.toFixed(2),
        detail: details.join("; "),
      });
    } catch (error) {
      rows.push({
        cardId: card.id,
        category: category.label,
        viewport: viewportLabel,
        characterCount,
        fontSize: "N/A",
        status: "FAIL",
        winnerGap: "N/A",
        centerGap: "N/A",
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const header = [
    "Card ID",
    "Category",
    "Viewport",
    "Character Count (Title+Condition+Action)",
    "Font Size (px)",
    "Status",
    "Winner Clearance (px)",
    "Center Clearance (px)",
    "Failure Detail",
  ];
  const report = [
    header.map(csvCell).join(","),
    ...rows.map((row) =>
      [
        row.cardId,
        row.category,
        row.viewport,
        row.characterCount,
        row.fontSize,
        row.status,
        row.winnerGap,
        row.centerGap,
        row.detail,
      ]
        .map(csvCell)
        .join(","),
    ),
  ].join("\n");

  const reportPath = resolve(
    process.cwd(),
    "test-results",
    `result-card-fit-${testInfo.project.name}.csv`,
  );
  await mkdir(dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `\uFEFF${report}\n`, "utf8");
  await testInfo.attach("result-card-fit-72-cards.csv", {
    path: reportPath,
    contentType: "text/csv",
  });

  const failures = rows.filter((row) => row.status !== "PASS");
  console.info(
    `[Result Card Fit] ${testInfo.project.name}: ${rows.length} cards; ${rows.length - failures.length} PASS; ${failures.length} FAIL; report: ${reportPath}`,
  );
  expect(rows).toHaveLength(72);
  expect(failures, failures.slice(0, 20).map((row) => `${row.cardId}: ${row.detail}`).join("\n")).toEqual([]);
});
