import assert from "node:assert/strict";
import { test } from "node:test";
import { type WheelCard, wheelCategories } from "../src/data/wheelContent";
import { splitPromptTextForWrapping } from "../src/game/resultText";
import {
  chooseWheelRound,
  type DrawHistory,
  getWheelTargetRotation,
} from "../src/game/wheelEngine";
import { initialWheelGameState, wheelGameReducer } from "../src/game/wheelInteraction";
import { getWheelResultPresentation } from "../src/game/wheelResultPresentation";

test("the card always belongs to the category selected by winnerIndex across 1,000 rounds", () => {
  let seed = 0x12345678;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x1_0000_0000;
  };

  let drawHistory: DrawHistory = {};

  for (let roundNumber = 0; roundNumber < 1_000; roundNumber += 1) {
    const winnerIndex = Math.floor(random() * wheelCategories.length);
    const winnerCategory = wheelCategories[winnerIndex];
    const round = chooseWheelRound(winnerIndex, wheelCategories, drawHistory, random);

    assert.ok(winnerCategory, `winning category exists for index ${winnerIndex}`);
    assert.equal(round.category.id, winnerCategory.id);
    assert.ok(
      winnerCategory.cards.some((card) => card.id === round.card.id),
      `card ${round.card.id} belongs to winning category ${winnerCategory.id}`,
    );

    const cardOwner = wheelCategories.find((category) =>
      category.cards.some((card) => card.id === round.card.id),
    );
    assert.equal(cardOwner?.id, winnerCategory.id);
    drawHistory = round.nextDrawHistory;
  }
});

test("the rotation formula centers each winning segment under the top pointer", () => {
  const segmentCount = wheelCategories.length;
  const step = 360 / segmentCount;

  for (const currentRotation of [0, 73, 725, 1842.5]) {
    for (let winnerIndex = 0; winnerIndex < segmentCount; winnerIndex += 1) {
      const target = getWheelTargetRotation(currentRotation, winnerIndex, segmentCount);
      const winningSegmentCenter = -90 + winnerIndex * step;
      const finalCenter = (((winningSegmentCenter + target) % 360) + 360) % 360;
      const pointerAngle = 270;
      const shortestDistance = Math.min(
        Math.abs(finalCenter - pointerAngle),
        360 - Math.abs(finalCenter - pointerAngle),
      );

      assert.ok(
        shortestDistance < 0.000001,
        `winner ${winnerIndex} is centered: ${finalCenter}deg vs ${pointerAngle}deg`,
      );
      assert.ok(target > currentRotation, "the wheel always completes the requested forward turns");
    }
  }
});

function createPreparedSpin(
  winnerIndex: number,
  currentRotation = 0,
  drawHistory: DrawHistory = {},
) {
  const result = chooseWheelRound(winnerIndex, wheelCategories, drawHistory, () => 0);

  return {
    winnerIndex,
    result,
    rotation: getWheelTargetRotation(currentRotation, winnerIndex, wheelCategories.length),
    drawHistory: result.nextDrawHistory,
  };
}

function advanceToZoomedResult(state = initialWheelGameState) {
  let next = wheelGameReducer(state, {
    type: "SPIN",
    prepared: createPreparedSpin(0, state.rotation, state.drawHistory),
    reducedMotion: false,
  });
  next = wheelGameReducer(next, { type: "ANIMATION_END", expectedPhase: "spinning" });
  next = wheelGameReducer(next, { type: "ANIMATION_END", expectedPhase: "flashing" });
  next = wheelGameReducer(next, { type: "ANIMATION_END", expectedPhase: "zoomIn" });
  return next;
}

test("wheel interaction: result fades completely before the wheel zooms back out", () => {
  const zoomed = advanceToZoomedResult();
  assert.equal(zoomed.phase, "resultZoomed");
  assert.equal(zoomed.isZoomed, true);

  const fading = wheelGameReducer(zoomed, { type: "ZOOM_OUT" });
  assert.equal(fading.phase, "fadeOut");
  assert.equal(fading.isZoomed, true);
  assert.equal(fading.result?.card.id, zoomed.result?.card.id);

  const zoomingOut = wheelGameReducer(fading, {
    type: "ANIMATION_END",
    expectedPhase: "fadeOut",
  });
  assert.equal(zoomingOut.phase, "zoomOut");
  assert.equal(zoomingOut.isZoomed, false);
  assert.equal(zoomingOut.result?.card.id, zoomed.result?.card.id);

  const idle = wheelGameReducer(zoomingOut, {
    type: "ANIMATION_END",
    expectedPhase: "zoomOut",
  });
  assert.equal(idle.phase, "idle");
  assert.equal(idle.isZoomed, false);
  assert.equal(idle.result, null);
  assert.equal(idle.rotation, zoomed.rotation);
  assert.equal(idle.drawHistory, zoomed.drawHistory);
  assert.equal(idle.winnerIndex, zoomed.winnerIndex);
});

test("wheel interaction: center hub starts the next spin immediately while still zoomed", () => {
  const zoomed = advanceToZoomedResult();
  const nextPrepared = createPreparedSpin(2, zoomed.rotation, zoomed.drawHistory);

  const nextSpin = wheelGameReducer(zoomed, {
    type: "SPIN",
    prepared: nextPrepared,
    reducedMotion: false,
  });
  assert.equal(nextSpin.phase, "spinning");
  assert.equal(nextSpin.isZoomed, true);
  assert.equal(nextSpin.winnerIndex, 2);

  const flashing = wheelGameReducer(nextSpin, {
    type: "ANIMATION_END",
    expectedPhase: "spinning",
  });
  const nextResult = wheelGameReducer(flashing, {
    type: "ANIMATION_END",
    expectedPhase: "flashing",
  });
  assert.equal(nextResult.phase, "resultZoomed");
  assert.equal(nextResult.isZoomed, true);
  assert.equal(nextResult.result?.category.id, wheelCategories[2]?.id);
});

test("wheel interaction: repeated inputs are ignored during animation", () => {
  const spinning = wheelGameReducer(initialWheelGameState, {
    type: "SPIN",
    prepared: createPreparedSpin(1),
    reducedMotion: false,
  });
  const repeatedSpin = wheelGameReducer(spinning, {
    type: "SPIN",
    prepared: createPreparedSpin(3, spinning.rotation, spinning.drawHistory),
    reducedMotion: false,
  });
  const prematureZoomOut = wheelGameReducer(spinning, { type: "ZOOM_OUT" });

  assert.strictEqual(repeatedSpin, spinning);
  assert.strictEqual(prematureZoomOut, spinning);

  const zoomed = advanceToZoomedResult();
  const fading = wheelGameReducer(zoomed, { type: "ZOOM_OUT" });
  const repeatedFade = wheelGameReducer(fading, { type: "ZOOM_OUT" });
  const spinDuringFade = wheelGameReducer(fading, {
    type: "SPIN",
    prepared: createPreparedSpin(3, fading.rotation, fading.drawHistory),
    reducedMotion: false,
  });
  const zoomingOut = wheelGameReducer(fading, {
    type: "ANIMATION_END",
    expectedPhase: "fadeOut",
  });
  const spinDuringZoomOut = wheelGameReducer(zoomingOut, {
    type: "SPIN",
    prepared: createPreparedSpin(4, zoomingOut.rotation, zoomingOut.drawHistory),
    reducedMotion: false,
  });

  assert.strictEqual(repeatedFade, fading);
  assert.strictEqual(spinDuringFade, fading);
  assert.strictEqual(spinDuringZoomOut, zoomingOut);
});

test("wheel interaction: reduced motion skips spin, flash, and zoom", () => {
  const result = wheelGameReducer(initialWheelGameState, {
    type: "SPIN",
    prepared: createPreparedSpin(4),
    reducedMotion: true,
  });

  assert.equal(result.phase, "resultReady");
  assert.equal(result.isZoomed, true);
  assert.equal(result.winnerIndex, 4);
  assert.ok(result.result);

  const fading = wheelGameReducer(result, { type: "ZOOM_OUT" });
  assert.equal(fading.phase, "fadeOut");
  assert.equal(fading.isZoomed, true);
  assert.equal(fading.result?.card.id, result.result?.card.id);

  const zoomingOut = wheelGameReducer(fading, {
    type: "ANIMATION_END",
    expectedPhase: "fadeOut",
  });
  assert.equal(zoomingOut.phase, "zoomOut");
  assert.equal(zoomingOut.isZoomed, false);
  assert.equal(zoomingOut.result?.card.id, result.result?.card.id);
});

test("all 72 cards preserve their original prompt and have structured result layers", () => {
  let conditionCount = 0;

  for (const category of wheelCategories) {
    for (const card of category.cards) {
      const presentation = getWheelResultPresentation(card);

      assert.ok(card.prompt.length > 0);
      assert.ok(presentation.title.trim().length > 0);
      assert.ok(presentation.action.length > 0);
      assert.ok(card.prompt.includes(presentation.action));
      if (presentation.condition) {
        assert.ok(card.prompt.includes(presentation.condition));
        const compactPrompt = card.prompt.replace(/\s+/g, "");
        const compactCondition = presentation.condition.replace(/\s+/g, "");
        const compactAction = presentation.action.replace(/\s+/g, "");
        assert.ok(
          compactPrompt === compactCondition + compactAction ||
            compactPrompt === compactAction + compactCondition,
          `Card ${card.id} must preserve the complete original prompt across its condition and action layers.`,
        );
        conditionCount += 1;
      }
    }
  }

  assert.equal(conditionCount, 38);
});

test("result presentation only renders explicitly supplied condition and action layers", () => {
  const structuredCard = {
    id: "sample-layered-card",
    prompt: "ผู้เล่นที่เลือกอยู่ทางซ้าย ยกมือขึ้นหนึ่งครั้ง",
    title: "ผู้เล่นทางซ้าย",
    condition: "ผู้เล่นที่เลือกอยู่ทางซ้าย",
    action: "ยกมือขึ้นหนึ่งครั้ง",
  } as WheelCard;

  assert.deepEqual(getWheelResultPresentation(structuredCard), {
    title: "ผู้เล่นทางซ้าย",
    condition: "ผู้เล่นที่เลือกอยู่ทางซ้าย",
    action: "ยกมือขึ้นหนึ่งครั้ง",
  });
});

test("prompt wrapping keeps numeric hyphen sequences together without changing text", () => {
  const prompt = "นับเลข 1-2-3 แล้วพูดคำตอบ";
  const parts = splitPromptTextForWrapping(prompt);

  assert.equal(parts.map((part) => part.text).join(""), prompt);
  assert.deepEqual(
    parts.filter((part) => part.keepTogether).map((part) => part.text),
    ["1-2-3"],
  );
});

test("w-01 keeps its full source sentence as one action without an invented condition", () => {
  const wildcard = wheelCategories.find((category) => category.id === "wildcard");
  const card = wildcard?.cards.find((candidate) => candidate.id === "w-01");

  assert.ok(card);
  assert.equal(card.condition, undefined);
  assert.equal(card.action, card.prompt);
});

test("prompt wrapping keeps Thai mai-yamok attached to its preceding word", () => {
  const prompt = "ให้ทุกคนพูดคำตอบสั้น ๆ พร้อมกัน แล้วค่อยเฉลย";
  const parts = splitPromptTextForWrapping(prompt);

  assert.equal(parts.map((part) => part.text).join(""), prompt);
  assert.deepEqual(
    parts.filter((part) => part.keepTogether).map((part) => part.text),
    ["สั้น ๆ"],
  );
});

test("prompt wrapping leaves ordinary hyphens and non-numeric text unchanged", () => {
  const prompt = "คำถามทั่วไป - คำตอบ";
  const parts = splitPromptTextForWrapping(prompt);

  assert.deepEqual(parts, [{ key: "text-0", text: prompt, keepTogether: false }]);
});

test("the six Group categories retain all 72 cards and identify each longest prompt", () => {
  assert.equal(wheelCategories.length, 6);
  assert.equal(
    wheelCategories.reduce((sum, category) => sum + category.cards.length, 0),
    72,
  );

  const longestByCategory = wheelCategories.map((category) => {
    const longest = category.cards.reduce((current, candidate) =>
      candidate.prompt.length > current.prompt.length ? candidate : current,
    );
    return { category: category.id, id: longest.id, length: [...longest.prompt].length };
  });

  assert.deepEqual(longestByCategory, [
    { category: "questions", id: "q-12", length: 65 },
    { category: "dare", id: "d-01", length: 58 },
    { category: "guess", id: "g-07", length: 77 },
    { category: "vote", id: "v-01", length: 69 },
    { category: "challenge", id: "c-03", length: 73 },
    { category: "wildcard", id: "w-01", length: 95 },
  ]);
});

test("prompt wrapping preserves multiple numeric sequences in source order", () => {
  const prompt = "นับ 12-13-14 แล้วพูด 1-2-3 ก่อนหยุด";
  const parts = splitPromptTextForWrapping(prompt);

  assert.equal(parts.map((part) => part.text).join(""), prompt);
  assert.deepEqual(
    parts.filter((part) => part.keepTogether).map((part) => part.text),
    ["12-13-14", "1-2-3"],
  );
});
