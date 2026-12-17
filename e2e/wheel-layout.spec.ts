import { expect, test, type Page } from "@playwright/test";

type WheelMetrics = {
  viewportWidth: number;
  viewportHeight: number;
  phase: string;
  yRatio: number;
  ringYRatio: number;
  groupTop: string;
  groupRectTop: number;
  groupRectHeight: number;
  groupTopRatio: number;
  groupScale: number;
  groupRunningAnimations: number;
  layoutHeight: number;
  viewportInnerHeight: number;
  rimGeometryWidth: number;
  rimWidthRatio: number;
  buttonWidth: number;
  buttonHeight: number;
  centerDelta: number;
  ringCenterX: number;
  ringCenterY: number;
  buttonCenterX: number;
  buttonCenterY: number;
  pageScrollX: number;
  pageScrollY: number;
  centerHitTargetsButton: boolean;
  centerHitTagName: string;
  centerHitClassName: string;
  centerHitParentChain: string[];
  hitStack: string[];
  buttonCenterHitTagName: string;
  buttonCenterHitClassName: string;
  buttonCenterHitTargetsButton: boolean;
  buttonZIndex: string;
  buttonPointerEvents: string;
  layoutPointerEvents: string;
  originalIconRadii: number[];
  groupClassName: string;
  visualViewportOffsetTop: number;
  visualViewportHeight: number;
  innerHeight: number;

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
    const buttonRect = button.getBoundingClientRect();
    const groupRect = group.getBoundingClientRect();
    const layoutRect = layout.getBoundingClientRect();
    const groupStyle = getComputedStyle(group);
    const groupMatrix = new DOMMatrixReadOnly(groupStyle.transform);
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
    const viewportOffsetTop = window.visualViewport?.offsetTop ?? 0;
    const hitElement = document.elementFromPoint(ringCenterX, ringCenterY);
    const buttonCenterHitElement = document.elementFromPoint(buttonCenterX, buttonCenterY);
    const hitParentChain: string[] = [];
    let hitParent = hitElement;
    while (hitParent && hitParentChain.length < 6) {
      hitParentChain.push(
        `${hitParent.tagName.toLowerCase()}#${hitParent.id}.${String(hitParent.getAttribute("class") ?? "").trim().replace(/\\s+/g, ".")}`,
      );
      hitParent = hitParent.parentElement;
    }
    const hitStack = document.elementsFromPoint(ringCenterX, ringCenterY).slice(0, 6).map((element) =>
      `${element.tagName.toLowerCase()}#${element.id}.${String(element.getAttribute("class") ?? "").trim().replace(/\\s+/g, ".")}`,
    );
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
      yRatio: (buttonCenterY - viewportOffsetTop) / viewportHeight,
      ringYRatio: (ringCenterY - viewportOffsetTop) / viewportHeight,
      groupTop: groupStyle.top,
      groupRectTop: groupRect.top,
      groupRectHeight: groupRect.height,
      groupTopRatio: (layoutRect.top + Number.parseFloat(groupStyle.top) - viewportOffsetTop) / viewportHeight,
      groupScale: Math.hypot(groupMatrix.a, groupMatrix.b),
      groupRunningAnimations: group.getAnimations().filter((animation) => animation.playState === "running").length,
      layoutHeight: layoutRect.height,
      viewportInnerHeight: window.innerHeight,
      rimGeometryWidth,
      rimWidthRatio: rimGeometryWidth / viewportWidth,
      buttonWidth: buttonRect.width,
      buttonHeight: buttonRect.height,
      centerDelta: Math.hypot(buttonCenterX - ringCenterX, buttonCenterY - ringCenterY),
      ringCenterX,
      ringCenterY,
      buttonCenterX,
      buttonCenterY,
      pageScrollX: window.scrollX,
      pageScrollY: window.scrollY,
      centerHitTargetsButton: hitElement === button || button.contains(hitElement),
      centerHitTagName: hitElement?.tagName ?? "none",
      centerHitClassName: hitElement instanceof HTMLElement || hitElement instanceof SVGElement
        ? String(hitElement.getAttribute("class") ?? "")
        : "",
      centerHitParentChain: hitParentChain,
      hitStack,
      buttonCenterHitTagName: buttonCenterHitElement?.tagName ?? "none",
      buttonCenterHitClassName: String(buttonCenterHitElement?.getAttribute("class") ?? ""),
      buttonCenterHitTargetsButton:
        buttonCenterHitElement === button || (buttonCenterHitElement !== null && button.contains(buttonCenterHitElement)),
      buttonZIndex: getComputedStyle(button).zIndex,
      buttonPointerEvents: getComputedStyle(button).pointerEvents,
      layoutPointerEvents: getComputedStyle(layout).pointerEvents,
      originalIconRadii,
      groupClassName: group.className,
      visualViewportOffsetTop: viewportOffsetTop,
      visualViewportHeight: window.visualViewport?.height ?? 0,
      innerHeight: window.innerHeight,
    };
  });
}

type CenterContentSample = {
  elapsedMs: number;
  hubWidth: number;
  hubHeight: number;
  hubCenterDelta: number;
  contentCenterDelta: number;
  logoWidth: number;
  logoHeight: number;
  labelWidth: number;
  labelHeight: number;
  contentGap: number;
  hasContent: boolean;
  phase: string;
  scaleValue: number;
  groupScale: number;
  hubSizeValue: number;
  groupTop: string;
  activeTransitions: string[];
  ringAvailable: boolean;
};

async function readCenterContentMetrics(page: Page): Promise<CenterContentSample> {
  return page.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>('[data-testid="wheel-center-control"]');
    const logo = button?.querySelector<SVGElement>(".wheel-center-content .brand-mark");
    const label = button?.querySelector<HTMLElement>(".wheel-center-content > span:last-child");
    const ring = document.querySelector<SVGCircleElement>('[data-testid="wheel-center-ring"]');
    const group = document.querySelector<HTMLElement>('[data-testid="wheel-transform-group"]');
    if (!button || !logo || !label || !ring || !group) {
      throw new Error("Wheel center content or transform group is missing");
    }

    const groupStyle = getComputedStyle(group);
    const groupMatrix = new DOMMatrixReadOnly(groupStyle.transform);
    const hub = button.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const ringMatrix = ring.getScreenCTM();
    if (!ringMatrix) throw new Error("Wheel centre ring has no screen transform matrix");
    const ringCenter = new DOMPoint(
      ring.cx.baseVal.value,
      ring.cy.baseVal.value,
    ).matrixTransform(ringMatrix);
    const hubCenterX = hub.left + hub.width / 2;
    const hubCenterY = hub.top + hub.height / 2;
    const contentCenterY = (logoRect.top + labelRect.bottom) / 2;

    return {
      elapsedMs: 0,
      hubWidth: hub.width,
      hubHeight: hub.height,
      hubCenterDelta: Math.hypot(hubCenterX - ringCenter.x, hubCenterY - ringCenter.y),
      contentCenterDelta: Math.abs(contentCenterY - hubCenterY),
      logoWidth: logoRect.width,
      logoHeight: logoRect.height,
      labelWidth: labelRect.width,
      labelHeight: labelRect.height,
      contentGap: labelRect.top - logoRect.bottom,
      hasContent: true,
      phase: document.querySelector<HTMLElement>('[data-testid="wheel-game-layout"]')?.dataset.wheelPhase ?? "missing",
      scaleValue: Number.parseFloat(groupStyle.getPropertyValue("--wheel-transform-scale")),
      groupScale: Math.hypot(groupMatrix.a, groupMatrix.b),
      hubSizeValue: Number.parseFloat(groupStyle.getPropertyValue("--wheel-hub-size")),
      groupTop: groupStyle.top,
      activeTransitions: group.getAnimations().map((animation) => {
        const transitionProperty = (animation as CSSTransition).transitionProperty;
        return transitionProperty + ":" + animation.playState;
      }),
      ringAvailable: true,
    };
  });
}

async function armCenterContentZoomOutSampler(page: Page) {
  await page.evaluate(() => {
    const layout = document.querySelector<HTMLElement>('[data-testid="wheel-game-layout"]');
    if (!layout) throw new Error("Wheel game layout is missing");

    const samplingWindow = window as Window & {
      __wheelCenterZoomOutSamples?: Promise<CenterContentSample[]>;
    };
    samplingWindow.__wheelCenterZoomOutSamples = new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (layout.dataset.wheelPhase !== "zoomOut") return;
        observer.disconnect();

        const samples: CenterContentSample[] = [];
        const startedAt = performance.now();
        const sample = (now: number) => {
          const button = document.querySelector<HTMLButtonElement>('[data-testid="wheel-center-control"]');
          const logo = button?.querySelector<SVGElement>(".wheel-center-content .brand-mark");
          const label = button?.querySelector<HTMLElement>(".wheel-center-content > span:last-child");
          const ring = document.querySelector<SVGCircleElement>('[data-testid="wheel-center-ring"]');
          const group = document.querySelector<HTMLElement>('[data-testid="wheel-transform-group"]');
          if (!button || !group) {
            samples.push({
              elapsedMs: now - startedAt,
              hubWidth: 0,
              hubHeight: 0,
              hubCenterDelta: Number.POSITIVE_INFINITY,
              contentCenterDelta: 0,
              logoWidth: 0,
              logoHeight: 0,
              labelWidth: 0,
              labelHeight: 0,
              contentGap: 0,
              hasContent: false,
              phase: document.querySelector<HTMLElement>('[data-testid="wheel-game-layout"]')?.dataset.wheelPhase ?? "missing",
              scaleValue: 0,
              groupScale: 0,
              hubSizeValue: 0,
              groupTop: "missing",
              activeTransitions: [],
              ringAvailable: false,
            });
            if (now - startedAt >= 560) {
              resolve(samples);
              return;
            }
            requestAnimationFrame(sample);
            return;
          }

          const hub = button.getBoundingClientRect();
          const logoRect = logo?.getBoundingClientRect();
          const labelRect = label?.getBoundingClientRect();
          const ringMatrix = ring?.getScreenCTM() ?? null;
          const ringCenter = ring && ringMatrix
            ? new DOMPoint(
                ring.cx.baseVal.value,
                ring.cy.baseVal.value,
              ).matrixTransform(ringMatrix)
            : null;
          const hubCenterX = hub.left + hub.width / 2;
          const hubCenterY = hub.top + hub.height / 2;
          const contentCenterY =
            logoRect && labelRect ? (logoRect.top + labelRect.bottom) / 2 : hubCenterY;
          const groupStyle = getComputedStyle(group);
          const groupMatrix = new DOMMatrixReadOnly(groupStyle.transform);

          samples.push({
            elapsedMs: now - startedAt,
            hubWidth: hub.width,
            hubHeight: hub.height,
            hubCenterDelta: ringCenter
              ? Math.hypot(hubCenterX - ringCenter.x, hubCenterY - ringCenter.y)
              : Number.POSITIVE_INFINITY,
            contentCenterDelta: Math.abs(contentCenterY - hubCenterY),
            logoWidth: logoRect?.width ?? 0,
            logoHeight: logoRect?.height ?? 0,
            labelWidth: labelRect?.width ?? 0,
            labelHeight: labelRect?.height ?? 0,
            contentGap: logoRect && labelRect ? labelRect.top - logoRect.bottom : 0,
            hasContent: Boolean(logo && label),
            phase: document.querySelector<HTMLElement>('[data-testid="wheel-game-layout"]')?.dataset.wheelPhase ?? "missing",
            scaleValue: Number.parseFloat(groupStyle.getPropertyValue("--wheel-transform-scale")),
            groupScale: Math.hypot(groupMatrix.a, groupMatrix.b),
            hubSizeValue: Number.parseFloat(groupStyle.getPropertyValue("--wheel-hub-size")),
            groupTop: groupStyle.top,
            activeTransitions: group.getAnimations().map((animation) => {
              const transitionProperty = (animation as CSSTransition).transitionProperty;
              return transitionProperty + ":" + animation.playState;
            }),
            ringAvailable: Boolean(ring && ringMatrix),
          });

          if (now - startedAt >= 560) {
            resolve(samples);
            return;
          }
          requestAnimationFrame(sample);
        };

        requestAnimationFrame(sample);
      });

      observer.observe(layout, { attributes: true, attributeFilter: ["data-wheel-phase"] });
    });
  });
}

async function collectCenterContentZoomOutSamples(page: Page): Promise<CenterContentSample[]> {
  return page.evaluate(async () => {
    const samplingWindow = window as Window & {
      __wheelCenterZoomOutSamples?: Promise<CenterContentSample[]>;
    };
    if (!samplingWindow.__wheelCenterZoomOutSamples) {
      throw new Error("Center content zoom-out sampler was not armed");
    }
    const samples = await samplingWindow.__wheelCenterZoomOutSamples;
    delete samplingWindow.__wheelCenterZoomOutSamples;
    return samples;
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
  expect(Math.abs(metrics.groupTopRatio - 0.53)).toBeLessThanOrEqual(0.01);
  expect(metrics.groupScale).toBeCloseTo(1, 2);
  expect(metrics.groupRunningAnimations).toBe(0);
  expect(Math.abs(metrics.ringYRatio - 0.53)).toBeLessThanOrEqual(0.01);
  const expectedRimWidth =
    metrics.viewportWidth >= 760
      ? Math.min(metrics.viewportWidth - 48, 420, metrics.viewportHeight - 32)
      : Math.min(
          metrics.viewportWidth * 0.76,
          metrics.viewportHeight <= 700 ? 304 : 344,
          metrics.viewportHeight - 32,
        );
  expect(Math.abs(metrics.rimWidthRatio - expectedRimWidth / metrics.viewportWidth)).toBeLessThanOrEqual(0.01);
  expect(metrics.centerDelta).toBeLessThanOrEqual(metrics.viewportWidth >= 760 ? 1.25 : 1);
  expect(metrics.buttonWidth).toBeGreaterThanOrEqual(52);
  expect(metrics.buttonHeight).toBeGreaterThanOrEqual(52);
}

function expectResultWheel(metrics: WheelMetrics, normalRimWidth: number) {
  expect(Math.abs(metrics.yRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(Math.abs(metrics.groupTopRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(metrics.groupScale).toBeCloseTo(0.78 / 0.53, 2);
  expect(metrics.groupRunningAnimations).toBe(0);
  expect(Math.abs(metrics.ringYRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(metrics.centerDelta).toBeLessThanOrEqual(metrics.viewportWidth >= 760 ? 1.25 : 1);
  expect(metrics.buttonWidth).toBeGreaterThanOrEqual(52);
  expect(metrics.buttonHeight).toBeGreaterThanOrEqual(52);
  expect(metrics.rimGeometryWidth / normalRimWidth).toBeCloseTo(0.78 / 0.53, 2);
}

test("WebKit wheel center, reveal position, tap target, and sequential return stay aligned", async ({ page }) => {
  await page.goto("/#wheel");

  const layout = page.getByTestId("wheel-game-layout");
  const centerButton = page.getByTestId("wheel-center-control");
  const resultGroup = page.getByTestId("wheel-result-group");
  const isDesktop = test.info().project.name === "webkit-desktop-1366x768";

  await expect(layout).toHaveAttribute("data-wheel-phase", "idle");
  await expect(centerButton).toBeEnabled();
  expect(await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(false);

  const beforeSpin = await readWheelMetrics(page);
  expectNormalWheel(beforeSpin);
  expect(beforeSpin.phase).toBe("idle");
  expect(beforeSpin.centerHitTargetsButton).toBe(true);
  expect(beforeSpin.centerHitTagName).toBe("BUTTON");
  expect(beforeSpin.buttonCenterHitTargetsButton).toBe(true);
  expect(beforeSpin.originalIconRadii).toHaveLength(6);
  expect(Math.max(...beforeSpin.originalIconRadii) - Math.min(...beforeSpin.originalIconRadii)).toBeLessThanOrEqual(1);

  // The visible SVG hub center must hit the same HTML button.
  if (isDesktop) {
    await page.mouse.click(
      beforeSpin.viewportWidth / 2,
      beforeSpin.viewportHeight * 0.53,
    );
  } else {
    await page.touchscreen.tap(
      beforeSpin.viewportWidth / 2,
      beforeSpin.viewportHeight * 0.53,
    );
  }

  await expect(layout).toHaveAttribute("data-wheel-phase", "resultZoomed", {
    timeout: 20_000,
  });
  await expect(resultGroup).toBeVisible();
  await expect(centerButton).toBeEnabled();
  await expect
    .poll(
      () => resultGroup.evaluate((element) => Number.parseFloat(getComputedStyle(element).opacity)),
      { timeout: 5_000, intervals: [50, 100, 200] },
    )
    .toBe(1);

  const revealed = await readWheelMetrics(page);
  const centerContentAtReveal = await readCenterContentMetrics(page);
  expect(centerContentAtReveal.hubWidth).toBeCloseTo(96, 0);
  expect(centerContentAtReveal.logoWidth).toBeCloseTo(25, 0);
  expectResultWheel(revealed, beforeSpin.rimGeometryWidth);
  expect(revealed.centerHitTargetsButton).toBe(true);
  expect(revealed.centerHitTagName).toBe("BUTTON");
  expect(revealed.buttonCenterHitTargetsButton).toBe(true);
  await expect(resultGroup).toHaveCSS("pointer-events", "none");

  const winnerClearances = await readWinnerClearances(page);
  expect(winnerClearances.iconWidth).toBeCloseTo(44, 0);
  expect(winnerClearances.conservativeHubClearance).toBeGreaterThanOrEqual(8);
  expect(winnerClearances.frameClearance).toBeGreaterThanOrEqual(8);

  // Tap a guaranteed empty upper-left area, away from the iOS home-indicator gesture region.
  const blankTap = {
    x: Math.round(revealed.viewportWidth * 0.045),
    y: Math.round(revealed.viewportHeight * 0.42),
  };
  const blankTapIsClear = await page.evaluate(({ x, y }) => {
    const target = document.elementFromPoint(x, y);
    return (
      target !== null &&
      !target.closest(
        '[data-testid="wheel-result-card"], [data-testid="wheel-center-control"], [data-testid="wheel-winner-icon-overlay"]',
      )
    );
  }, blankTap);
  expect(blankTapIsClear).toBe(true);

  // Arm frame sampling before the result fade can finish and trigger zoom-out.
  await armCenterContentZoomOutSampler(page);

  // The frame fades while the wheel is still at the reveal position.
  const fadeStartedAt = Date.now();
  if (isDesktop) {
    await page.mouse.click(blankTap.x, blankTap.y);
  } else {
    await page.touchscreen.tap(blankTap.x, blankTap.y);
  }
  await expect(layout).toHaveAttribute("data-wheel-phase", "fadeOut");
  await expect(resultGroup).toHaveClass(/is-fading/);
  await expect(resultGroup).toHaveCSS("pointer-events", "none");
  const winnerOverlay = page.getByTestId("wheel-winner-icon-overlay");
  await expect(winnerOverlay).toBeVisible();
  await expect(winnerOverlay).not.toHaveClass(/is-fading/);
  await expect(winnerOverlay).toHaveCSS("opacity", "1");
  const fadeSample = await resultGroup.evaluate((element) => {
    const fadeAnimation = element
      .getAnimations()
      .find((animation) => (animation as CSSAnimation).animationName === "wheel-result-fade-out");
    const frames = fadeAnimation?.effect?.getKeyframes() ?? [];
    const timing = fadeAnimation?.effect?.getTiming();
    return {
      animationName: fadeAnimation ? (fadeAnimation as CSSAnimation).animationName : null,
      frames: frames.map((frame) => ({
        opacity: String(frame.opacity),
        offset: frame.computedOffset,
      })),
      duration: timing?.duration ?? null,
      fill: timing?.fill ?? null,
    };
  });
  expect(fadeSample.animationName).toBe("wheel-result-fade-out");
  expect(fadeSample.frames).toEqual([
    { opacity: "1", offset: 0 },
    { opacity: "0", offset: 1 },
  ]);
  expect(fadeSample.duration).toBe(220);
  expect(fadeSample.fill).toBe("both");
  await page.waitForTimeout(60);
  const fadeMetrics = await readWheelMetrics(page);
  expect(Math.abs(fadeMetrics.yRatio - 0.78)).toBeLessThanOrEqual(0.01);
  expect(fadeMetrics.layoutPointerEvents).toBe("none");
  await expect(centerButton).toBeDisabled();

  await expect(layout).toHaveAttribute("data-wheel-phase", "zoomOut", {
    timeout: 5_000,
  });

  const zoomOutSamples = await collectCenterContentZoomOutSamples(page);
  const transitionSamples = zoomOutSamples.filter((sample) => sample.phase === "zoomOut");
  const completedSample = zoomOutSamples.find((sample) => sample.phase === "idle");

  // The emulated WebKit profiles yield a smaller number of rendered frames than a 60fps device.
  // Validate every observed frame and both ends of the transition instead of requiring 20 frames.
  expect(transitionSamples.length, JSON.stringify(zoomOutSamples)).toBeGreaterThanOrEqual(6);
  expect(transitionSamples.every((sample) => sample.ringAvailable)).toBe(true);
  expect(transitionSamples.every((sample) => sample.hasContent)).toBe(true);
  expect(transitionSamples[0].elapsedMs).toBeLessThan(100);
  expect(transitionSamples[0].hubWidth).toBeGreaterThan(90);
  expect(transitionSamples[0].scaleValue).toBeGreaterThan(1.4);
  expect(transitionSamples[0].groupScale).toBeGreaterThan(1.4);
  const lastZoomOutSample = transitionSamples[transitionSamples.length - 1];
  expect(lastZoomOutSample.elapsedMs).toBeGreaterThanOrEqual(500);
  expect(lastZoomOutSample.hubWidth).toBeLessThan(63);
  expect(lastZoomOutSample.hubWidth).toBeGreaterThanOrEqual(61.5);
  expect(lastZoomOutSample.scaleValue).toBeLessThan(1.001);
  expect(lastZoomOutSample.groupScale).toBeLessThan(1.001);
  expect(completedSample?.hasContent).toBe(false);

  for (let index = 0; index < transitionSamples.length; index += 1) {
    const sample = transitionSamples[index];
    expect(sample.hasContent, JSON.stringify(sample)).toBe(true);
    expect(sample.hubCenterDelta).toBeLessThanOrEqual(isDesktop ? 1.25 : 1);
    expect(sample.contentCenterDelta).toBeLessThanOrEqual(0.75);
    expect(Math.abs(sample.logoWidth - centerContentAtReveal.logoWidth)).toBeLessThanOrEqual(0.75);
    expect(Math.abs(sample.logoHeight - centerContentAtReveal.logoHeight)).toBeLessThanOrEqual(0.75);
    expect(Math.abs(sample.labelWidth - centerContentAtReveal.labelWidth)).toBeLessThanOrEqual(0.75);
    expect(Math.abs(sample.labelHeight - centerContentAtReveal.labelHeight)).toBeLessThanOrEqual(0.75);
    expect(Math.abs(sample.contentGap - centerContentAtReveal.contentGap)).toBeLessThanOrEqual(0.75);

    if (index > 0) {
      const previous = transitionSamples[index - 1];
      expect(sample.hubWidth).toBeLessThanOrEqual(previous.hubWidth + 0.25);
      expect(previous.hubWidth - sample.hubWidth).toBeLessThan(20);
    }
  }

  expect(Date.now() - fadeStartedAt).toBeGreaterThanOrEqual(200);
  await expect(layout).toHaveAttribute("data-wheel-phase", "idle", {
    timeout: 10_000,
  });

  await expect(centerButton.locator(".wheel-center-content")).toHaveCount(0);
  const afterZoomOut = await readWheelMetrics(page);
  expectNormalWheel(afterZoomOut);
  expect(Math.abs(afterZoomOut.ringYRatio - 0.53)).toBeLessThanOrEqual(0.01);
  expect(afterZoomOut.centerHitTargetsButton).toBe(true);
  expect(afterZoomOut.centerHitTagName).toBe("BUTTON");
  expect(afterZoomOut.buttonCenterHitTargetsButton).toBe(true);
  expect(afterZoomOut.originalIconRadii).toHaveLength(6);
  expect(Math.max(...afterZoomOut.originalIconRadii) - Math.min(...afterZoomOut.originalIconRadii)).toBeLessThanOrEqual(1);

  const initialRadius = beforeSpin.originalIconRadii.reduce((sum, radius) => sum + radius, 0) / 6;
  const returnedRadius = afterZoomOut.originalIconRadii.reduce((sum, radius) => sum + radius, 0) / 6;
  expect(Math.abs(returnedRadius - initialRadius)).toBeLessThanOrEqual(1);

  await expect(page.locator(".wheel-pointer")).toHaveCSS("visibility", "visible");
  await expect(page.locator(".wheel-instruction")).toBeVisible();
});
