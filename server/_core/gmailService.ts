import { google } from "googleapis";
import { ENV } from "./env";

let gmailClient: any = null;

/**
 * 初始化 Gmail 客戶端
 */
function initGmailClient() {
  if (gmailClient) return gmailClient;

  try {
    const credentials = JSON.parse(ENV.gmailServiceAccountJson || "{}");
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/gmail.send"],
    });

    gmailClient = google.gmail({ version: "v1", auth });
    return gmailClient;
  } catch (error) {
    console.error("[Gmail] Failed to initialize Gmail client:", error);
    return null;
  }
}

/**
 * 建立 MIME 格式的 Email
 */
function createMimeMessage(
  to: string,
  subject: string,
  htmlContent: string
): string {
  const message = [
    `From: boss-quiz-sender@boss-quiz-email.iam.gserviceaccount.com`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/html; charset=utf-8`,
    `Content-Transfer-Encoding: base64`,
    "",
    Buffer.from(htmlContent).toString("base64"),
  ].join("\n");

  return Buffer.from(message).toString("base64").replace(/\+/g, "-").replace(/\//g, "_");
}

/**
 * 寄送分析報告 Email
 */
export async function sendAnalysisReport(
  recipientEmail: string,
  recipientName: string,
  bossType: string,
  scores: Record<string, number>
): Promise<{ success: boolean; message: string }> {
  try {
    const gmail = initGmailClient();
    if (!gmail) {
      return {
        success: false,
        message: "Gmail 客戶端初始化失敗",
      };
    }

    // 建立 HTML Email 內容
    const htmlContent = generateEmailTemplate(recipientName, bossType, scores);

    // 建立 MIME 訊息
    const encodedMessage = createMimeMessage(
      recipientEmail,
      `你是哪種老闆？測驗結果分析報告 - ${bossType}`,
      htmlContent
    );

    // 寄送 Email
    await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedMessage,
      },
    });

    console.log(`[Gmail] Successfully sent report to ${recipientEmail}`);
    return {
      success: true,
      message: "分析報告已寄送",
    };
  } catch (error) {
    console.error("[Gmail] Failed to send email:", error);
    return {
      success: false,
      message: "寄送失敗，請稍後重試",
    };
  }
}

/**
 * 生成 Email HTML 模板
 */
function generateEmailTemplate(
  name: string,
  bossType: string,
  scores: Record<string, number>
): string {
  const dimensions = [
    { name: "宏觀佈局", score: scores.VISION || 0, max: 15 },
    { name: "微觀落地", score: scores.EXECUTION || 0, max: 15 },
    { name: "敏捷突破", score: scores.AGILITY || 0, max: 15 },
    { name: "風險控管", score: scores.STABILITY || 0, max: 15 },
    { name: "強勢主導", score: scores.DIRECTIVE || 0, max: 15 },
    { name: "信任賦能", score: scores.EMPOWERMENT || 0, max: 15 },
    { name: "財務資本", score: scores.FINANCE || 0, max: 15 },
    { name: "團隊凝聚", score: scores.CULTURE || 0, max: 15 },
  ];

  const dimensionBars = dimensions
    .map((d) => {
      const percentage = (d.score / d.max) * 100;
      return `
    <div style="margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span style="font-weight: 600; color: #1f2937;">${d.name}</span>
        <span style="color: #6b7280;">${d.score}/${d.max}</span>
      </div>
      <div style="height: 8px; background: #e5e7eb; border-radius: 4px; overflow: hidden;">
        <div style="height: 100%; background: linear-gradient(to right, #f59e0b, #f97316); width: ${percentage}%;"></div>
      </div>
    </div>
  `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>老闆類型測驗結果</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #1f2937; background: #f9fafb;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); border-radius: 12px; padding: 32px; text-align: center; color: white; margin-bottom: 24px;">
      <h1 style="margin: 0 0 8px 0; font-size: 28px;">你是哪種老闆</h1>
      <p style="margin: 0; font-size: 16px; opacity: 0.95;">測驗結果分析報告</p>
    </div>

    <!-- Greeting -->
    <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #e5e7eb;">
      <p style="margin: 0 0 16px 0; font-size: 16px;">親愛的 <strong>${name}</strong>，</p>
      <p style="margin: 0; color: #6b7280;">感謝你完成「你是哪種老闆」的互動式測驗！根據你的 15 道商業情境題回答，我們已經分析出你的老闆類型與核心領導特質。</p>
    </div>

    <!-- Boss Type Result -->
    <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 2px solid #f59e0b;">
      <h2 style="margin: 0 0 16px 0; color: #f59e0b; font-size: 20px;">你是：${bossType}</h2>
      <p style="margin: 0; color: #6b7280; font-size: 14px;">這個類型代表你在領導風格、決策方式、財務戰略與團隊管理上的獨特組合。</p>
    </div>

    <!-- Dimensions Chart -->
    <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #e5e7eb;">
      <h3 style="margin: 0 0 20px 0; font-size: 18px; color: #1f2937;">8 大能力維度分析</h3>
      ${dimensionBars}
    </div>

    <!-- CTA -->
    <div style="text-align: center; margin-bottom: 24px;">
      <a href="https://boss-quiz.manus.space/results" style="display: inline-block; background: linear-gradient(to right, #f59e0b, #f97316); color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">查看完整分析報告</a>
    </div>

    <!-- Footer -->
    <div style="text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 16px;">
      <p style="margin: 0;">© 2026 你是哪種老闆 | 互動式性格測驗</p>
      <p style="margin: 4px 0 0 0;">如有任何問題，請聯繫我們的支援團隊。</p>
    </div>

  </div>
</body>
</html>
  `;
}

/**
 * 測試 Gmail 連接
 */
export async function testGmailConnection(): Promise<boolean> {
  try {
    const gmail = initGmailClient();
    if (!gmail) {
      console.error("[Gmail] Client initialization failed");
      return false;
    }

    // 嘗試取得使用者資訊
    const profile = await gmail.users.getProfile({
      userId: "me",
    });

    console.log("[Gmail] Connection test successful:", profile.data.emailAddress);
    return true;
  } catch (error) {
    console.error("[Gmail] Connection test failed:", error);
    return false;
  }
}
