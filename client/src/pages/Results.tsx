import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { BOSS_TYPES, DIMENSIONS, DimensionKey } from "@shared/quizData";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import { IGStoryCard } from "@/components/IGStoryCard";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";

interface Scores {
  VISION: number;
  EXECUTION: number;
  AGILITY: number;
  STABILITY: number;
  DIRECTIVE: number;
  EMPOWERMENT: number;
  FINANCE: number;
  CULTURE: number;
}

export default function Results() {
  const [, navigate] = useLocation();
  const [scores, setScores] = useState<Scores | null>(null);
  const [bossType, setBossType] = useState<(typeof BOSS_TYPES)[string] | null>(
    null
  );
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [isSharing, setIsSharing] = useState(false);
  const resultCardRef = useRef<HTMLDivElement>(null);
  const storyCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get scores from session or navigate back
    const state = (window as any).__quizState;
    if (!state?.scores) {
      navigate("/");
      return;
    }

    setScores(state.scores);
    setEmail(state.email || "");
    setName(state.name || "");

    // Determine boss type based on scores
    const type = determineBossType(state.scores);
    setBossType(type);
  }, [navigate]);

  const determineBossType = (scores: Scores): (typeof BOSS_TYPES)[string] => {
    const visionScore = scores.VISION;
    const executionScore = scores.EXECUTION;
    const agilityScore = scores.AGILITY;
    const stabilityScore = scores.STABILITY;
    const directiveScore = scores.DIRECTIVE;
    const empowermentScore = scores.EMPOWERMENT;
    const financeScore = scores.FINANCE;
    const cultureScore = scores.CULTURE;

    const dimension1 = visionScore >= executionScore ? "V" : "E";
    const dimension2 = agilityScore >= stabilityScore ? "A" : "S";
    const dimension3 = directiveScore >= empowermentScore ? "D" : "M";
    const dimension4 = financeScore >= cultureScore ? "F" : "C";

    const typeCode = dimension1 + dimension2 + dimension3 + dimension4;
    return BOSS_TYPES[typeCode] || BOSS_TYPES.VADF;
  };

  const radarData = scores
    ? [
        { dimension: "宏觀", value: scores.VISION },
        { dimension: "微觀", value: scores.EXECUTION },
        { dimension: "敏捷", value: scores.AGILITY },
        { dimension: "穩健", value: scores.STABILITY },
        { dimension: "主導", value: scores.DIRECTIVE },
        { dimension: "賦能", value: scores.EMPOWERMENT },
        { dimension: "財務", value: scores.FINANCE },
        { dimension: "文化", value: scores.CULTURE },
      ]
    : [];

  const handleShare = async (platform: string) => {
    if (!bossType) return;

    setIsSharing(true);
    const text = `我是「${bossType.name}」(${bossType.animal})！\n\n${bossType.motto}\n\n你也來測測你是哪種老闆吧！`;
    const url = window.location.origin;

    try {
      if (platform === "facebook") {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
          "_blank",
          "width=600,height=400"
        );
      } else if (platform === "line") {
        window.open(
          `https://line.me/R/msg/text/?${encodeURIComponent(text + "\n" + url)}`,
          "_blank"
        );
      } else if (platform === "linkedin") {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          "_blank",
          "width=600,height=400"
        );
      }
      toast.success("分享成功！");
    } catch (error) {
      toast.error("分享失敗，請重試");
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!storyCardRef.current) return;

    setIsSharing(true);
    try {
      const canvas = await html2canvas(storyCardRef.current, {
        backgroundColor: "#0f0f0f",
        scale: 2,
        allowTaint: true,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `boss-type-${bossType?.animal}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("圖片已下載！");
    } catch (error) {
      toast.error("下載失敗，請重試");
    } finally {
      setIsSharing(false);
    }
  };

  if (!scores || !bossType) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">載入中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="mx-auto" style={{ maxWidth: "595px" }}>
        {/* Header */}
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="text-4xl font-bold mb-4">
            你是哪種老闆
          </h1>
          <p className="text-muted-foreground">
            {name && `${name}，`}你的測驗結果已出爐
          </p>
        </div>

        {/* Boss Type Card */}
        <div className="card-minimal mb-12 animate-slide-up">
          <div className="text-center mb-8">
            <div className="inline-block mb-6 p-6 bg-gradient-to-br from-accent/20 to-accent/10 rounded-2xl">
              <div className="text-9xl">{bossType.animal}</div>
            </div>
            <h2 className="text-3xl font-bold mb-2">{bossType.name}</h2>
            <p className="text-lg text-accent italic">「{bossType.motto}」</p>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="card-minimal mb-12">
          <h3 className="text-xl font-bold mb-6">8 大能力維度分析</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a2a2a" />
              <PolarAngleAxis dataKey="dimension" stroke="#a0a0a0" />
              <PolarRadiusAxis stroke="#2a2a2a" />
              <Radar
                name="能力分數"
                dataKey="value"
                stroke="#ec4899"
                fill="#ec4899"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed Analysis */}
        <div className="space-y-8 mb-12">
          {/* 核心決策 DNA */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">🧬 核心決策 DNA</h3>
            <p className="text-gray-300 leading-relaxed">
              {bossType.coreDNA}
            </p>
          </div>

          {/* 財務與資源戰略 */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">💰 財務與資源戰略</h3>
            <p className="text-gray-300 leading-relaxed">
              {bossType.financeStrategy}
            </p>
          </div>

          {/* 團隊管理風格 */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">👥 團隊管理風格</h3>
            <p className="text-gray-300 leading-relaxed">
              {bossType.managementStyle}
            </p>
          </div>

          {/* 超能力與致命傷 */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">✨ 超能力與致命傷</h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-2">超能力</h4>
                <ul className="text-sm text-gray-300 space-y-1">
                  {bossType.superpowers.map((power, idx) => (
                    <li key={idx}>• {power}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">致命傷</h4>
                <ul className="text-sm text-gray-300 space-y-1">
                  {bossType.blindSpots.map((spot: string, idx: number) => (
                    <li key={idx}>• {spot}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 職場人際動力學 */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">🤝 職場人際動力學</h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-2">最佳拍檔</h4>
                <p className="text-sm text-muted-foreground">
                  {bossType.bestPartner.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {bossType.bestPartner.reason}
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">天敵</h4>
                <p className="text-sm text-muted-foreground">
                  {bossType.worstEnemy.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {bossType.worstEnemy.reason}
                </p>
              </div>
            </div>
          </div>

          {/* 成長處方箋 */}
          <div className="card-minimal">
            <h3 className="text-lg font-bold text-accent mb-4">🎯 專屬成長處方箋</h3>
            <p className="text-muted-foreground leading-relaxed">
              {bossType.growthAdvice}
            </p>
          </div>
        </div>

        {/* Share Section */}
        <div className="card-minimal mb-12">
          <h3 className="text-lg font-bold mb-6">分享你的結果</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <button
              onClick={() => handleShare("facebook")}
              disabled={isSharing}
              className="btn-secondary text-sm"
            >
              Facebook
            </button>
            <button
              onClick={() => handleShare("line")}
              disabled={isSharing}
              className="btn-secondary text-sm"
            >
              LINE
            </button>
            <button
              onClick={() => handleShare("linkedin")}
              disabled={isSharing}
              className="btn-secondary text-sm"
            >
              LinkedIn
            </button>
          </div>
          <button
            onClick={handleDownloadImage}
            disabled={isSharing}
            className="btn-primary w-full"
          >
            下載 IG 限時動態圖片
          </button>
        </div>

        {/* Hidden IG Story Card */}
        <div className="hidden">
          <IGStoryCard ref={storyCardRef as any} bossType={bossType} userName={name} scores={scores} />
        </div>

        {/* Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate("/")}
            className="btn-outline"
          >
            再測一次
          </button>
        </div>
      </div>
    </div>
  );
}
