import { expect, test } from "@playwright/test";
import { wheelCategories } from "../src/data/wheelContent";

type CardFailure = {
  viewport: string;
  cardId: string;
  title: string;
  actionLength: number;
  conditionLength: number;
  promptFontSize: number;
  conditionFontSize: number | null;
  cardScrollHeight: number;
  cardClientHeight: number;
  contentScrollHeight: number;
  contentClientHeight: number;
  reasons: string[];
};

const TOTAL_CARDS = wheelCategories.reduce((sum, category) => sum + category.cards.length, 0);

const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844 },
  { name: "440x956", width: 440, height: 956 },
];

for (const viewport of VIEWPORTS) {
  test(`all ${TOTAL_CARDS} wheel cards fit without overlap at ${viewport.name}`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const page = await context.newPage();

    // Deterministic Math.random: cycles through categories 0..5 and picks the first undrawn card.
    await page.addInitScript(() => {
      let callCount = 0;
      const categoryCount = 6;
      Math.random = () => {
        const isCategoryPick = callCount % 2 === 0;
        const categoryIndex = Math.floor(callCount / 2) % categoryCount;
        callCount += 1;
        return isCategoryPick ? (categoryIndex + 0.1) / categoryCount : 0;
      };
    });

    await page.goto("/#wheel");

    const layout = page.getByTestId("wheel-game-layout");
    const centerButton = page.getByTestId("wheel-center-control");
    await expect(layout).toHaveAttribute("data-wheel-phase", "idle");

    const seenIds = new Set<string>();
    const failures: CardFailure[] = [];

    for (let i = 0; i < TOTAL_CARDS; i += 1) {
      await centerButton.click({ force: true });
      await expect(layout).toHaveAttribute("data-wheel-phase", "resultReady");

      // Wait one animation frame for fitPrompt useLayoutEffect + ResizeObserver to settle.
      await page.evaluate(
        () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      );

      const metrics = await page.evaluate(() => {
        const card = document.querySelector<HTMLElement>('[data-testid="wheel-result-card"]');
        const content = document.querySelector<HTMLElement>(".result-card-content");
        const category = document.querySelector<HTMLElement>(".result-category");
        const condition = document.querySelector<HTMLElement>(".result-condition");
        const prompt = document.querySelector<HTMLElement>(".result-prompt");
        const hint = document.querySelector<HTMLElement>(".result-hint");
        const header = document.querySelector<HTMLElement>(".wheel-site-header");
        const hub = document.querySelector<HTMLElement>('[data-testid="wheel-center-control"]');
        const rim = document.querySelector<SVGCircleElement>('[data-testid="wheel-outer-rim"]');
        if (!card || !content || !category || !prompt || !hint || !header || !hub || !rim) {
          throw new Error("Missing result card DOM elements");
        }

        const cardRect = card.getBoundingClientRect();
        const categoryRect = category.getBoundingClientRect();
        const conditionRect = condition?.getBoundingClientRect() ?? null;
        const promptRect = prompt.getBoundingClientRect();
        const hintRect = hint.getBoundingClientRect();
        const headerRect = header.getBoundingClientRect();
        const hubRect = hub.getBoundingClientRect();
        const rimBox = rim.getBBox();
        const rimMatrix = rim.getScreenCTM();
        if (!rimMatrix) throw new Error("Missing rim SVG transform matrix");
        const rimScale = Math.hypot(rimMatrix.a, rimMatrix.b);
        const rimCenter = new DOMPoint(
          rim.cx.baseVal.value,
          rim.cy.baseVal.value,
        ).matrixTransform(rimMatrix);
        const rimTop = rimCenter.y - (rimBox.width * rimScale) / 2;

        return {
          cardId: prompt.dataset.cardId ?? "",
          title: category.textContent ?? "",
          actionLength: (prompt.textContent ?? "").length,
          conditionLength: (condition?.textContent ?? "").length,
          promptFontSize: Number.parseFloat(getComputedStyle(prompt).fontSize),
          conditionFontSize: condition
            ? Number.parseFloat(getComputedStyle(condition).fontSize)
            : null,
          cardScrollHeight: card.scrollHeight,
          cardClientHeight: card.clientHeight,
          contentScrollHeight: content.scrollHeight,
          contentClientHeight: content.clientHeight,
          promptScrollHeight: prompt.scrollHeight,
          promptClientHeight: prompt.clientHeight,
          categoryBottom: categoryRect.bottom,
          conditionTop: conditionRect?.top ?? null,
          conditionBottom: conditionRect?.bottom ?? null,
          promptTop: promptRect.top,
          promptBottom: promptRect.bottom,
          hintTop: hintRect.top,
          headerBottom: headerRect.bottom,
          cardTop: cardRect.top,
          cardBottom: cardRect.bottom,
          hubTop: hubRect.top,
          rimTop,
        };
      });

      seenIds.add(metrics.cardId);

      const reasons: string[] = [];
      if (metrics.cardScrollHeight > metrics.cardClientHeight + 1) {
        reasons.push(
          `card.scrollHeight (${metrics.cardScrollHeight}) > card.clientHeight (${metrics.cardClientHeight})`,
        );
      }
      if (metrics.contentScrollHeight > metrics.contentClientHeight + 1) {
        reasons.push(
          `content.scrollHeight (${metrics.contentScrollHeight}) > content.clientHeight (${metrics.contentClientHeight})`,
        );
      }
      if (metrics.promptScrollHeight > metrics.promptClientHeight + 1) {
        reasons.push(
          `prompt.scrollHeight (${metrics.promptScrollHeight}) > prompt.clientHeight (${metrics.promptClientHeight})`,
        );
      }
      if (metrics.promptFontSize < 32) {
        reasons.push(`promptFontSize (${metrics.promptFontSize}px) < 32px`);
      }
      if (metrics.conditionFontSize !== null && metrics.conditionFontSize < 22) {
        reasons.push(`conditionFontSize (${metrics.conditionFontSize}px) < 22px`);
      }
      if (metrics.conditionTop !== null && metrics.categoryBottom > metrics.conditionTop + 0.5) {
        reasons.push(
          `category overlaps condition (${metrics.categoryBottom.toFixed(1)} > ${metrics.conditionTop.toFixed(1)})`,
        );
      }
      const abovePromptBottom = metrics.conditionBottom ?? metrics.categoryBottom;
      if (abovePromptBottom > metrics.promptTop + 0.5) {
        reasons.push(
          `header/condition overlaps prompt (${abovePromptBottom.toFixed(1)} > ${metrics.promptTop.toFixed(1)})`,
        );
      }
      if (metrics.promptBottom > metrics.hintTop + 0.5) {
        reasons.push(
          `prompt overlaps hint (${metrics.promptBottom.toFixed(1)} > ${metrics.hintTop.toFixed(1)})`,
        );
      }
      if (metrics.cardBottom > metrics.hubTop - 1) {
        reasons.push(
          `card overlaps center hub (${metrics.cardBottom.toFixed(1)} > ${metrics.hubTop.toFixed(1)})`,
        );
      }
      if (metrics.cardBottom > metrics.rimTop - 1) {
        reasons.push(
          `card overlaps wheel rim (${metrics.cardBottom.toFixed(1)} > ${metrics.rimTop.toFixed(1)})`,
        );
      }
      if (metrics.cardTop - metrics.headerBottom < 10.5) {
        reasons.push(
          `header gap too small (${(metrics.cardTop - metrics.headerBottom).toFixed(1)}px < 11px)`,
        );
      }

      if (reasons.length > 0) {
        failures.push({
          viewport: viewport.name,
          cardId: metrics.cardId,
          title: metrics.title,
          actionLength: metrics.actionLength,
          conditionLength: metrics.conditionLength,
          promptFontSize: metrics.promptFontSize,
          conditionFontSize: metrics.conditionFontSize,
          cardScrollHeight: metrics.cardScrollHeight,
          cardClientHeight: metrics.cardClientHeight,
          contentScrollHeight: metrics.contentScrollHeight,
          contentClientHeight: metrics.contentClientHeight,
          reasons,
        });
      }
    }

    await context.close();

    if (failures.length > 0) {
      console.log(`ALL-CARDS FAILURES (${viewport.name}):\n${JSON.stringify(failures, null, 2)}`);
    }

    expect(seenIds.size).toBe(TOTAL_CARDS);
    expect(failures).toEqual([]);
  });
}
