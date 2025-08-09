import { describe, it, expect } from "vitest";
import { analyzeWithRules } from "@/lib/analyzer/ruleProvider";

describe("rule analyzer", () => {
  it("detects relax intention", () => {
    const res = analyzeWithRules(
      "çok stresli geçti ama biraz rahatlamak istiyorum"
    );
    expect(res.intention).toContain("rahat");
    expect(res.genre_candidates.length).toBeGreaterThan(0);
  });

  it("detects motivate intention", () => {
    const res = analyzeWithRules(
      "üzgünüm ama azıcık enerjim yerine gelsin, motive olmak istiyorum"
    );
    expect(res.intention).toContain("motive");
    expect(res.energy_target).toBeGreaterThan(0.6);
  });
});
