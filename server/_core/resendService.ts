import { ENV } from "./env";

/**
 * Resend Email Service
 * 用於寄送老闆類型測驗分析報告
 */

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  if (!ENV.resendApiKey) {
    return {
      success: false,
      error: "RESEND_API_KEY not configured",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ENV.resendApiKey}`,
      },
      body: JSON.stringify({
        from: "noreply@resend.dev",
        to: options.to,
        subject: options.subject,
        html: options.html,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || "Failed to send email",
      };
    }

    const data = (await response.json()) as { id: string };
    return {
      success: true,
      messageId: data.id,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * 生成老闆類型分析報告 HTML 郵件
 */
export function generateBossTypeEmailHTML(
  bossTypeName: string,
  animal: string,
  dimensions: Record<string, number>,
  coreDNA: string,
  financeStrategy: string,
  managementStyle: string,
  superpowers: string[],
  blindSpots: string[],
  bestPartner: string,
  worstEnemy: string,
  growthAdvice: string[]
): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); color: white; padding: 30px; border-radius: 8px; text-align: center; }
    .section { margin: 20px 0; padding: 20px; background: #f9fafb; border-left: 4px solid #f59e0b; border-radius: 4px; }
    .dimension-chart { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 15px 0; }
    .dimension-item { background: white; padding: 10px; border-radius: 4px; }
    .dimension-label { font-size: 12px; color: #666; }
    .dimension-value { font-size: 18px; font-weight: bold; color: #f59e0b; }
    .list-item { margin: 8px 0; padding-left: 20px; position: relative; }
    .list-item:before { content: "→"; position: absolute; left: 0; color: #f59e0b; }
    .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>你的老闆類型分析報告</h1>
      <p>發現你的 ${bossTypeName} 樣貌</p>
    </div>

    <div class="section">
      <h2>🎯 你是：${bossTypeName}（${animal}）</h2>
      <p>${coreDNA}</p>
    </div>

    <div class="section">
      <h2>💰 財務與資源戰略</h2>
      <p>${financeStrategy}</p>
    </div>

    <div class="section">
      <h2>👥 團隊管理風格</h2>
      <p>${managementStyle}</p>
    </div>

    <div class="section">
      <h2>✨ 超能力</h2>
      ${superpowers.map((power) => `<div class="list-item">${power}</div>`).join("")}
    </div>

    <div class="section">
      <h2>⚠️ 致命傷</h2>
      ${blindSpots.map((spot) => `<div class="list-item">${spot}</div>`).join("")}
    </div>

    <div class="section">
      <h2>🤝 最佳拍檔與天敵</h2>
      <p><strong>最佳拍檔：</strong>${bestPartner}</p>
      <p><strong>天敵：</strong>${worstEnemy}</p>
    </div>

    <div class="section">
      <h2>🎯 專屬成長處方箋</h2>
      ${growthAdvice.map((advice) => `<div class="list-item">${advice}</div>`).join("")}
    </div>

    <div class="footer">
      <p>感謝你參與「你是哪種老闆」測驗！</p>
      <p>© 2026 Boss Personality Quiz</p>
    </div>
  </div>
</body>
</html>
  `;
}
