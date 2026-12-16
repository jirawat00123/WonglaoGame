import assert from "node:assert/strict";
import { test } from "node:test";
import { wheelCategories } from "../src/data/wheelContent";
import {
  chooseWheelRound,
  type DrawHistory,
  getWheelTargetRotation,
} from "../src/game/wheelEngine";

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
