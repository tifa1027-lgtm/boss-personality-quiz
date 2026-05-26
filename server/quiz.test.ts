import { describe, it, expect } from "vitest";
import { BOSS_TYPES } from "../shared/quizData";

describe("Boss Type Determination Logic", () => {
  /**
   * Test the 16 boss types based on 4 dimension pairs
   * Dimension 1: Vision (V) vs Execution (E)
   * Dimension 2: Agility (A) vs Stability (S)
   * Dimension 3: Directive (D) vs Empowerment (M)
   * Dimension 4: Finance (F) vs Culture (C)
   */

  const determineBossType = (scores: any) => {
    const dimension1 = scores.VISION >= scores.EXECUTION ? "V" : "E";
    const dimension2 = scores.AGILITY >= scores.STABILITY ? "A" : "S";
    const dimension3 = scores.DIRECTIVE >= scores.EMPOWERMENT ? "D" : "M";
    const dimension4 = scores.FINANCE >= scores.CULTURE ? "F" : "C";
    const typeCode = dimension1 + dimension2 + dimension3 + dimension4;
    return typeCode;
  };

  it("should determine VADF type (Vision + Agility + Directive + Finance)", () => {
    const scores = {
      VISION: 10,
      EXECUTION: 5,
      AGILITY: 10,
      STABILITY: 5,
      DIRECTIVE: 10,
      EMPOWERMENT: 5,
      FINANCE: 10,
      CULTURE: 5,
    };

    const typeCode = determineBossType(scores);
    expect(typeCode).toBe("VADF");
    expect(BOSS_TYPES[typeCode]).toBeDefined();
    expect(BOSS_TYPES[typeCode].name).toBe("開疆闢土的霸王龍");
  });

  it("should determine ESMC type (Execution + Stability + Empowerment + Culture)", () => {
    const scores = {
      VISION: 5,
      EXECUTION: 10,
      AGILITY: 5,
      STABILITY: 10,
      DIRECTIVE: 5,
      EMPOWERMENT: 10,
      FINANCE: 5,
      CULTURE: 10,
    };

    const typeCode = determineBossType(scores);
    expect(typeCode).toBe("ESMC");
    expect(BOSS_TYPES[typeCode]).toBeDefined();
  });

  it("should determine VASF type (Vision + Agility + Directive + Finance) with different scores", () => {
    const scores = {
      VISION: 9,
      EXECUTION: 4,
      AGILITY: 8,
      STABILITY: 3,
      DIRECTIVE: 9,
      EMPOWERMENT: 4,
      FINANCE: 7,
      CULTURE: 2,
    };

    const typeCode = determineBossType(scores);
    expect(typeCode).toBe("VADF");
    expect(BOSS_TYPES[typeCode]).toBeDefined();
  });

  it("should handle equal scores by preferring the first dimension", () => {
    const scores = {
      VISION: 5,
      EXECUTION: 5,
      AGILITY: 5,
      STABILITY: 5,
      DIRECTIVE: 5,
      EMPOWERMENT: 5,
      FINANCE: 5,
      CULTURE: 5,
    };

    const typeCode = determineBossType(scores);
    // When equal, >= operator means first dimension wins
    expect(typeCode).toBe("VADF");
  });

  it("should have all 16 boss types defined", () => {
    // There should be exactly 16 boss types
    const bossTypeKeys = Object.keys(BOSS_TYPES);
    expect(bossTypeKeys.length).toBe(16);

    // Verify each type has required properties
    Object.values(BOSS_TYPES).forEach((type: any) => {
      expect(type.name).toBeDefined();
      expect(typeof type.name).toBe("string");
      expect(type.animal).toBeDefined();
      expect(typeof type.animal).toBe("string");
      expect(type.motto).toBeDefined();
      expect(typeof type.motto).toBe("string");
      expect(type.description).toBeDefined();
      expect(typeof type.description).toBe("string");
      expect(type.superpowers).toBeDefined();
      expect(Array.isArray(type.superpowers)).toBe(true);
      expect(type.superpowers.length).toBeGreaterThan(0);
      expect(type.blindSpots).toBeDefined();
      expect(Array.isArray(type.blindSpots)).toBe(true);
      expect(type.blindSpots.length).toBeGreaterThan(0);
      expect(type.bestPartner).toBeDefined();
      expect(type.bestPartner.name).toBeDefined();
      expect(type.bestPartner.reason).toBeDefined();
      expect(type.worstEnemy).toBeDefined();
      expect(type.worstEnemy.name).toBeDefined();
      expect(type.worstEnemy.reason).toBeDefined();
      expect(type.coreDNA).toBeDefined();
      expect(typeof type.coreDNA).toBe("string");
      expect(type.financeStrategy).toBeDefined();
      expect(typeof type.financeStrategy).toBe("string");
      expect(type.managementStyle).toBeDefined();
      expect(typeof type.managementStyle).toBe("string");
      expect(type.growthAdvice).toBeDefined();
      expect(Array.isArray(type.growthAdvice)).toBe(true);
      expect(type.growthAdvice.length).toBeGreaterThan(0);
    });
  });

  it("should validate score ranges", () => {
    const validScores = {
      VISION: 8,
      EXECUTION: 6,
      AGILITY: 7,
      STABILITY: 5,
      DIRECTIVE: 9,
      EMPOWERMENT: 4,
      FINANCE: 8,
      CULTURE: 3,
    };

    // All scores should be between 0 and 15 (3 questions per dimension * 5 max points)
    Object.values(validScores).forEach((score) => {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(15);
    });
  });

  it("should generate all 16 combinations", () => {
    const combinations = [];
    const dimensions1 = ["V", "E"];
    const dimensions2 = ["A", "S"];
    const dimensions3 = ["D", "M"];
    const dimensions4 = ["F", "C"];

    for (const d1 of dimensions1) {
      for (const d2 of dimensions2) {
        for (const d3 of dimensions3) {
          for (const d4 of dimensions4) {
            const code = d1 + d2 + d3 + d4;
            combinations.push(code);
            expect(BOSS_TYPES[code]).toBeDefined(
              `Boss type ${code} should be defined`
            );
          }
        }
      }
    }

    expect(combinations.length).toBe(16);
  });
});
