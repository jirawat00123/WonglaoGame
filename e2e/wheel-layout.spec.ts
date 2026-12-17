import { expect, test, type Page } from "@playwright/test";

type WheelMetrics = {
  viewportWidth: number;
  viewportHeight: number;
  phase: string;
  yRatio: number;
  rimWidth: number;
  rimGeometryWidth: number;
  rimWidthRatio: number;
  svgWidth: number;
  rotorWidth: number;
  rimScreenScale: number;
  buttonWidth: number;
  buttonHeight: number;
  centerDelta: number;
  centerHitTargetsButton: boolean;
  layoutPointerEvents: string;
  originalIconRadii: number[];
  groupTransform: string;
  stageTransform: string;
  groupWidth: number;
  stageWidth: number;
  innerHeight: number;
  documentClientHeight: number;
  visualViewportOffsetTop: number;
  visualViewportScale: number;
  groupTop: string;
  groupClassName: string;
};

async function readWheelMetrics(page: Page) {
  return page.evaluate((): WheelMetrics => {
    const getElement = <T extends Element>(selector: string): T => {
      const element = document.querySelector<T>(selector);
      if (!element) throw new Error(`Missing wheel test element: ${selector}`);
      return element;
    };

    const button = getElement<HTMLButtonElement>('[data-testid="wheel-center-control"]');
    const ring = getElement<SVGCircleElement>('[data-testid="wheel-center-ring"]');
    const rim = getElement<SVGCircleElement>('[data-testid="wheel-outer-rim"]');
    const layout = getElement<HTMLElement>('[data-testid="wheel-game-layout"]');
    const group = getElement<HTMLElement>('[data-testid="wheel-transform-group"]');
    const stage = getElement<HTMLElement>(".wheel-stage");
    const rotor = getElement<HTMLElement>(".wheel-rotor");
    const svg = getElement<SVGSVGElement>(".wheel-face");

    const buttonRect = button.getBoundingClientRect();
    const ringRect = ring.getBoundingClientRect();
    const rimRect = rim.getBoundingClientRect();
    const groupRect = group.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const rotorRect = rotor.getBoundingClientRect();
    const svgRect = svg.getBoundingClientRect();
    const rimBox = rim.getBBox();
    const rimMatrix = rim.getScreenCTM();
    if (!rimMatrix) throw new Error("Wheel outer rim has no SVG screen transform matrix");
    const rimScreenScale = Math.hypot(rimMatrix.a, rimMatrix.b);
    const rimGeometryWidth = rimBox.width * rimScreenScale;
    const ringMatrix = ring.getScreenCTM();
    if (!ringMatrix) throw new Error("Wheel centre ring has no SVG screen transform matrix");
    const ringCenter = new DOMPoint(
      ring.cx.baseVal.value,
      ring.cy.baseVal.value,
    ).matrixTransform(ringMatrix);
    const ringCenterX = ringCenter.x;
    const ringCenterY = ringCenter.y;
    const buttonCenterX = buttonRect.left + buttonRect.width / 2;
    const buttonCenterY = buttonRect.top + buttonRect.height / 2;
    const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const hitElement = document.elementFromPoint(ringCenterX, ringCenterY);
    const originalIcons = [...document.querySelectorAll<SVGGElement>(".wheel-category-original-icon")];
    const originalIconRadii = originalIcons.map((icon) => {
      const matrix = icon.getScreenCTM();
      if (!matrix) throw new Error("Original wheel icon has no screen transform matrix");
      const anchor = new DOMPoint(16, 16).matrixTransform(matrix);
      return Math.hypot(anchor.x - ringCenterX, anchor.y - ringCenterY);
    });

    return {
      viewportWidth,
      viewportHeight,
      phase: layout.dataset.wheelPhase ?? "",
      yRatio: ringCenterY / viewportHeight,
      rimWidth: rimRect.width,
      rimGeometryWidth,
      rimWidthRatio: rimGeometryWidth / viewportWidth,
      svgWidth: svgRect.width,
      rotorWidth: rotorRect.width,
      rimScreenScale,
      buttonWidth: buttonRect.width,
      buttonHeight: buttonRect.height,
      centerDelta: Math.hypot(buttonCenterX - ringCenterX, buttonCenterY - ringCenterY),
      centerHitTargetsButton: hitElement === button || button.contains(hitElement),
      layoutPointerEvents: getComputedStyle(layout).pointerEvents,
      originalIconRadii,
      groupTransform: getComputedStyle(group).transform,
      stageTransform: getComputedStyle(stage).transform,
      groupWidth: groupRect.width,
      stageWidth: stageRect.width,
      innerHeight: window.innerHeight,
      documentClientHeight: document.documentElement.clientHeight,
      visualViewportOffsetTop: window.visualViewport?.offsetTop ?? 0,
      visualViewportScale: window.visualViewport?.scale ?? 1,
      groupTop: getComputedStyle(group).top,
      groupClassName: group.className,
    };
  });
}

async function readWinnerClearances(page: Page) {
  return page.evaluate(() => {
    const overlay = document.querySelector<HTMLElement>('[data-testid="wheel-winner-icon-overlay"]');
    const button = document.querySelector<HTMLButtonElement>('[data-testid="wheel-center-control"]');
    const frame = document.querySelector<HTMLElement>('[data-testid="wheel-result-card"]');
    if (!overlay || !button || !frame) throw new Error("Winner overlay, center button, or result frame is missing");

    const icon = overlay.getBoundingClientRect();
    const hub = button.getBoundingClientRect();
    const card = frame.getBoundingClientRect();
    const iconCenterX = icon.left + icon.width / 2;
    const iconCenterY = icon.top + icon.height / 2;
    const hubCenterX = hub.left + hub.width / 2;
    const hubCenterY = hub.top + hub.height / 2;
    const centerDistance = Math.hypot(iconCenterX - hubCenterX, iconCenterY - hubCenterY);
    const iconHalfDiagonal = Math.hypot(icon.width, icon.height) / 2;
    const hubRadius = Math.max(hub.width, hub.height) / 2;
    const horizontalGap = Math.max(0, card.left - icon.right, icon.left - card.right);
    const verticalGap = Math.max(0, card.top - icon.bottom, icon.top - card.bottom);

    return {
      iconWidth: icon.width,
      centerToCenterDistance: centerDistance,
      conservativeHubClearance: centerDistance - iconHalfDiagonal - hubRadius,
      frameClearance: Math.hypot(horizontalGap, verticalGap),
    };
  });
}

function expectNormalWheel(metrics: WheelMetrics) {
  expect(Math.abs(metrics.yRatio - 0.53)).toBeLessThanOrEqual(0.01);
  expect(Math.abs(metrics.rimWidthRatio - 0.76)).toBeLessThanOrEqual(0.01);
  expect(metrics.centerDelta).toBeLessThanOrEqual(1);
  expect(metrics.buttonWidth).toBeGreaterThanOrEqual(52);
  expect(metrics.buttonHeight).toBeGreaterThanOrEqual(52);
}

function expectResultWheel(metrics: WheelMetrics, normalRimWidth: number) {
  expect(Math.abs(metrics.yRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(metrics.centerDelta).toBeLessThanOrEqual(1);
  expect(metrics.buttonWidth).toBeGreaterThanOrEqual(52);
  expect(metrics.buttonHeight).toBeGreaterThanOrEqual(52);
  expect(metrics.rimGeometryWidth / normalRimWidth).toBeCloseTo(0.78 / 0.53, 2);
}

test("WebKit wheel center, reveal position, tap target, and sequential return stay aligned", async ({ page }) => {
  await page.goto("/#wheel");

  const layout = page.getByTestId("wheel-game-layout");
  const centerButton = page.getByTestId("wheel-center-control");
  const resultGroup = page.getByTestId("wheel-result-group");

  await expect(layout).toHaveAttribute("data-wheel-phase", "idle");
  await expect(centerButton).toBeEnabled();

  const beforeSpin = await readWheelMetrics(page);
  expectNormalWheel(beforeSpin);
  expect(beforeSpin.phase).toBe("idle");
  expect(beforeSpin.centerHitTargetsButton).toBe(true);
  expect(beforeSpin.originalIconRadii).toHaveLength(6);
  expect(Math.max(...beforeSpin.originalIconRadii) - Math.min(...beforeSpin.originalIconRadii)).toBeLessThanOrEqual(1);

  // A real touch at the visible SVG hub center must hit the same HTML button.
  await page.touchscreen.tap(
    beforeSpin.viewportWidth / 2,
    beforeSpin.viewportHeight * 0.53,
  );

  await expect(layout).toHaveAttribute("data-wheel-phase", "resultZoomed", {
    timeout: 20_000,
  });
  await expect(resultGroup).toBeVisible();
  await expect(centerButton).toBeEnabled();

  const revealed = await readWheelMetrics(page);
  console.log("WebKit reveal geometry", { beforeSpin, revealed });
  expectResultWheel(revealed, beforeSpin.rimGeometryWidth);
  expect(revealed.centerHitTargetsButton).toBe(true);

  const winnerClearances = await readWinnerClearances(page);
  expect(winnerClearances.iconWidth).toBeCloseTo(44, 0);
  expect(winnerClearances.conservativeHubClearance).toBeGreaterThanOrEqual(8);
  expect(winnerClearances.frameClearance).toBeGreaterThanOrEqual(8);

  // The frame fades while the wheel is still at the reveal position.
  await page.touchscreen.tap(6, revealed.viewportHeight - 6);
  await expect(layout).toHaveAttribute("data-wheel-phase", "fadeOut");
  await expect(resultGroup).toHaveClass(/is-fading/);
  await expect
    .poll(
      () => resultGroup.evaluate((element) => Number.parseFloat(getComputedStyle(element).opacity)),
      { timeout: 200 },
    )
    .toBeLessThan(1);

  const fadeSample = await resultGroup.evaluate((element) => {
    const opacityTransition = element
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === "opacity" &&
          animation.playState === "running",
      );
    const progress = opacityTransition?.effect?.getComputedTiming().progress ?? null;
    return {
      opacity: Number.parseFloat(getComputedStyle(element).opacity),
      progress,
      isRunning: opacityTransition !== undefined,
    };
  });
  expect(fadeSample.isRunning).toBe(true);
  expect(fadeSample.progress).not.toBeNull();
  expect(fadeSample.progress ?? 1).toBeLessThan(1);
  expect(fadeSample.opacity).toBeLessThan(1);
  expect(fadeSample.opacity).toBeGreaterThan(0);
  const fadeMetrics = await readWheelMetrics(page);
  expect(Math.abs(fadeMetrics.yRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(fadeMetrics.layoutPointerEvents).toBe("none");
  await expect(centerButton).toBeDisabled();

  await expect(layout).toHaveAttribute("data-wheel-phase", "zoomOut", {
    timeout: 5_000,
  });
  await expect(layout).toHaveAttribute("data-wheel-phase", "idle", {
    timeout: 10_000,
  });

  const afterZoomOut = await readWheelMetrics(page);
  console.log("WebKit wheel after zoom-out", afterZoomOut);
  expectNormalWheel(afterZoomOut);
  expect(afterZoomOut.centerHitTargetsButton).toBe(true);
  expect(afterZoomOut.originalIconRadii).toHaveLength(6);
  expect(Math.max(...afterZoomOut.originalIconRadii) - Math.min(...afterZoomOut.originalIconRadii)).toBeLessThanOrEqual(1);

  const initialRadius = beforeSpin.originalIconRadii.reduce((sum, radius) => sum + radius, 0) / 6;
  const returnedRadius = afterZoomOut.originalIconRadii.reduce((sum, radius) => sum + radius, 0) / 6;
  expect(Math.abs(returnedRadius - initialRadius)).toBeLessThanOrEqual(1);

  await expect(page.locator(".wheel-pointer")).toHaveCSS("visibility", "visible");
  await expect(page.locator(".wheel-instruction")).toBeVisible();
});
