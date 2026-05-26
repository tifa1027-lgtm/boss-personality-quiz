import { describe, expect, it } from "vitest";
import { ENV } from "./_core/env";

describe("Resend Service", () => {
  it("should have RESEND_API_KEY configured", () => {
    expect(ENV.resendApiKey).toBeTruthy();
    expect(ENV.resendApiKey).toMatch(/^re_/);
  });

  it("should validate API key format", () => {
    const apiKey = ENV.resendApiKey;
    expect(apiKey.length).toBeGreaterThan(20);
    expect(apiKey).toMatch(/^re_[a-zA-Z0-9_]+$/);
  });

  it("should generate valid email HTML", async () => {
    const { generateBossTypeEmailHTML } = await import("./_core/resendService");

    const html = generateBossTypeEmailHTML(
      "戰鬥型獵犬",
      "獵犬",
      { VISION: 85, EXECUTION: 60, AGILITY: 90, STABILITY: 40, DIRECTIVE: 95, EMPOWERMENT: 30, FINANCE: 88, CULTURE: 25 },
      "你是一個極度強勢且目標導向的掠奪者。",
      "你對資金的槓桿操作極度敏銳。",
      "Top-down 的絕對指令。",
      ["破局力：在市場紅海或公司面臨生死存亡之際，你能果斷做出別人不敢做的決策。", "極致高效：你的強勢作風能讓組織在短期內爆發出驚人的戰鬥力與業績。"],
      ["組織過勞與人才流失：你給的壓力極大，容易導致中階主管與基層員工過勞。", "後勤崩盤風險：你只看大方向與結果，忽略了財務合規、法務風險或產品品管等微觀細節。"],
      "暖心牧羊人（信任賦能型）",
      "精密工程師（微觀落地型）",
      ["建立「煞車機制」：你的油門踩得很猛，但公司需要煞車。", "導入 OKR 取代純 KPI：不要只用冷冰冰的業績數字壓迫團隊。", "定期進行組織健康檢查：監測團隊的過勞指數、離職率與內部滿意度。"]
    );

    expect(html).toContain("戰鬥型獵犬");
    expect(html).toContain("獵犬");
    expect(html).toContain("財務與資源戰略");
    expect(html).toContain("超能力");
    expect(html).toContain("致命傷");
    expect(html).toContain("最佳拍檔與天敵");
    expect(html).toContain("專屬成長處方箋");
  });
});
