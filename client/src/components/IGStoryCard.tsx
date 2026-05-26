import React from "react";

interface IGStoryCardProps {
  bossType: {
    name: string;
    animal: string;
    motto: string;
  };
  userName: string;
  scores: {
    VISION: number;
    EXECUTION: number;
    AGILITY: number;
    STABILITY: number;
    DIRECTIVE: number;
    EMPOWERMENT: number;
    FINANCE: number;
    CULTURE: number;
  };
}

/**
 * IG Story Card Component
 * 尺寸：1080x1920px（IG 限時動態標準尺寸）
 * 設計為垂直直式版面，適合 Instagram Stories 分享
 */
export const IGStoryCard = React.forwardRef<HTMLDivElement, IGStoryCardProps>(
  ({ bossType, userName, scores }, ref) => {
    const maxScore = 15;
    const avgScore = Math.round(
      (Object.values(scores).reduce((a, b) => a + b, 0) / 8 / maxScore) * 100
    );

    return (
      <div
        ref={ref}
        className="w-full"
        style={{
          width: "1080px",
          height: "1920px",
          background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 60px",
          boxSizing: "border-box",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "white",
          textAlign: "center",
        }}
      >
        {/* Top Section - Title */}
        <div style={{ marginBottom: "60px" }}>
          <h1
            style={{
              fontSize: "72px",
              fontWeight: "900",
              margin: "0 0 20px 0",
              lineHeight: "1.2",
              textShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
          >
            你是哪種老闆
          </h1>
          <p
            style={{
              fontSize: "32px",
              fontWeight: "300",
              margin: "0",
              opacity: 0.95,
            }}
          >
            互動式性格測驗
          </p>
        </div>

        {/* Middle Section - Boss Type */}
        <div
          style={{
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(10px)",
            borderRadius: "40px",
            padding: "60px 40px",
            marginBottom: "60px",
            border: "2px solid rgba(255,255,255,0.3)",
            maxWidth: "100%",
          }}
        >
          <div
            style={{
              fontSize: "120px",
              marginBottom: "30px",
              lineHeight: "1",
            }}
          >
            {bossType.animal}
          </div>
          <h2
            style={{
              fontSize: "56px",
              fontWeight: "800",
              margin: "0 0 20px 0",
              lineHeight: "1.2",
            }}
          >
            {bossType.name}
          </h2>
          <p
            style={{
              fontSize: "28px",
              fontStyle: "italic",
              margin: "0",
              fontWeight: "300",
              opacity: 0.95,
            }}
          >
            「{bossType.motto}」
          </p>
        </div>

        {/* User Info */}
        {userName && (
          <div style={{ marginBottom: "60px" }}>
            <p
              style={{
                fontSize: "28px",
                margin: "0",
                fontWeight: "500",
                opacity: 0.9,
              }}
            >
              {userName} 的測驗結果
            </p>
          </div>
        )}

        {/* Score Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "20px",
            marginBottom: "60px",
          }}
        >
          <div
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "48px",
              fontWeight: "900",
              border: "3px solid rgba(255,255,255,0.4)",
            }}
          >
            {avgScore}%
          </div>
          <div style={{ textAlign: "left" }}>
            <p
              style={{
                fontSize: "20px",
                margin: "0",
                fontWeight: "500",
                opacity: 0.9,
              }}
            >
              領導力指數
            </p>
            <p
              style={{
                fontSize: "16px",
                margin: "8px 0 0 0",
                opacity: 0.8,
              }}
            >
              8 大能力維度分析
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          style={{
            background: "rgba(255,255,255,0.2)",
            backdropFilter: "blur(10px)",
            borderRadius: "30px",
            padding: "30px 50px",
            border: "2px solid rgba(255,255,255,0.3)",
          }}
        >
          <p
            style={{
              fontSize: "32px",
              fontWeight: "700",
              margin: "0 0 15px 0",
            }}
          >
            你也來測測吧！
          </p>
          <p
            style={{
              fontSize: "20px",
              margin: "0",
              opacity: 0.9,
              fontWeight: "300",
            }}
          >
            發現你的老闆基因
          </p>
        </div>

        {/* Watermark */}
        <div
          style={{
            position: "absolute",
            bottom: "30px",
            fontSize: "16px",
            opacity: 0.7,
            fontWeight: "500",
          }}
        >
          boss-quiz.manus.space
        </div>
      </div>
    );
  }
);

IGStoryCard.displayName = "IGStoryCard";
