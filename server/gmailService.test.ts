import { describe, it, expect, beforeAll } from "vitest";
import { testGmailConnection } from "./_core/gmailService";

describe("Gmail Service", () => {
  it("should have Gmail credentials configured", () => {
    const credentials = process.env.GMAIL_SERVICE_ACCOUNT_JSON;
    expect(credentials).toBeDefined();
    expect(credentials).toContain("service_account");
    expect(credentials).toContain("private_key");
  });

  it("should parse Gmail credentials JSON", () => {
    const credentials = process.env.GMAIL_SERVICE_ACCOUNT_JSON;
    expect(() => {
      JSON.parse(credentials || "{}");
    }).not.toThrow();

    const parsed = JSON.parse(credentials || "{}");
    expect(parsed.type).toBe("service_account");
    expect(parsed.project_id).toBe("boss-quiz-email");
    expect(parsed.client_email).toContain("boss-quiz-sender");
  });

  it("should have Gmail recipient email configured", () => {
    const recipientEmail = process.env.GMAIL_RECIPIENT_EMAIL;
    expect(recipientEmail).toBeDefined();
    expect(recipientEmail).toContain("@");
  });

  it("should validate Gmail credentials structure", () => {
    const credentials = JSON.parse(process.env.GMAIL_SERVICE_ACCOUNT_JSON || "{}");
    
    expect(credentials).toHaveProperty("private_key");
    expect(credentials).toHaveProperty("client_email");
    expect(credentials).toHaveProperty("token_uri");
    expect(credentials.private_key).toContain("BEGIN PRIVATE KEY");
    expect(credentials.private_key).toContain("END PRIVATE KEY");
  });

  // Note: Actual Gmail connection test requires valid credentials
  // and may fail in test environment. Uncomment when needed.
  // it("should connect to Gmail API", async () => {
  //   const result = await testGmailConnection();
  //   expect(result).toBe(true);
  // });
});
