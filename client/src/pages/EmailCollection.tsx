import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { BOSS_TYPES } from "@shared/quizData";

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

export default function EmailCollection() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scores, setScores] = useState<Scores | null>(null);

  // Get scores from location state
  useEffect(() => {
    const state = (window as any).__quizState || {};
    if (state.scores) {
      setScores(state.scores);
    }
  }, []);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("請輸入您的名字");
      return;
    }

    if (!email.trim()) {
      toast.error("請輸入您的 Email");
      return;
    }

    if (!validateEmail(email)) {
      toast.error("請輸入有效的 Email 地址");
      return;
    }

    if (!scores) {
      toast.error("測驗數據遺失，請重新開始");
      return;
    }

    setIsLoading(true);

    try {
      // Determine boss type
      const dimension1 = scores.VISION >= scores.EXECUTION ? "V" : "E";
      const dimension2 = scores.AGILITY >= scores.STABILITY ? "A" : "S";
      const dimension3 = scores.DIRECTIVE >= scores.EMPOWERMENT ? "D" : "M";
      const dimension4 = scores.FINANCE >= scores.CULTURE ? "F" : "C";
      const typeCode = dimension1 + dimension2 + dimension3 + dimension4;
      const bossType = BOSS_TYPES[typeCode] || BOSS_TYPES.VADF;

      // Submit to backend using tRPC
      const submitMutation = trpc.quiz.submit.useMutation();
      const result = await new Promise<any>((resolve, reject) => {
        submitMutation.mutate(
          {
            email,
            name,
            bossTypeCode: typeCode,
            bossTypeName: bossType.name,
            bossAnimal: bossType.animal,
            scores,
          },
          {
            onSuccess: (data) => resolve(data),
            onError: (error) => reject(error),
          }
        );
      });

      if (result?.success !== false) {
        toast.success("問卷已提交！分析報告將寄送至您的 Email");
      } else {
        toast.error(result?.message || "提交失敗");
        setIsLoading(false);
        return;
      }
      // Store data in session for results page
      (window as any).__quizState = { email, name, scores, bossType };
      setTimeout(() => {
        navigate("/results", {
          state: { email, name, scores, bossType },
        });
      }, 800);
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("提交失敗，請稍後重試");
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-lg">📧</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              解鎖完整分析報告
            </h1>
            <p className="text-slate-600 text-sm">
              輸入您的信息，我們將寄送完整的深度分析報告到您的 Email
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                您的名字 *
              </label>
              <Input
                type="text"
                placeholder="例如：李明"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                您的 Email *
              </label>
              <Input
                type="email"
                placeholder="example@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all"
              />
            </div>

            {/* Privacy Notice */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">
                🔒 我們重視您的隱私。您的 Email 僅用於寄送測驗結果，不會用於任何行銷用途。
              </p>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50"
            >
              {isLoading ? "提交中..." : "查看我的分析報告"}
            </Button>

            {/* Skip Option */}
            <button
              type="button"
              onClick={() => {
                if (scores) {
                  const dimension1 = scores.VISION >= scores.EXECUTION ? "V" : "E";
                  const dimension2 = scores.AGILITY >= scores.STABILITY ? "A" : "S";
                  const dimension3 = scores.DIRECTIVE >= scores.EMPOWERMENT ? "D" : "M";
                  const dimension4 = scores.FINANCE >= scores.CULTURE ? "F" : "C";
                  const typeCode = dimension1 + dimension2 + dimension3 + dimension4;
                  const bossType = BOSS_TYPES[typeCode] || BOSS_TYPES.VADF;
                  (window as any).__quizState = { scores, bossType };
                  navigate("/results", {
                    state: { scores, bossType },
                  });
                }
              }}
              className="w-full py-2 text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors"
            >
              略過，直接查看結果
            </button>
          </form>

          {/* Benefits */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-600 font-medium mb-3">
              完整報告包含：
            </p>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>✓ 八角雷達圖與能力分析</li>
              <li>✓ 16 種老闆類型詳細描述</li>
              <li>✓ 核心決策 DNA 與財務戰略</li>
              <li>✓ 最佳拍檔與天敵分析</li>
              <li>✓ 專屬成長處方箋</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
