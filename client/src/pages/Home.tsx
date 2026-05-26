import { useLocation } from "wouter";
import { useEffect, useState } from "react";


export default function Home() {
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleStartQuiz = () => {
    setIsLoading(true);
    setTimeout(() => {
      navigate("/quiz");
    }, 300);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
          <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-accent-foreground font-bold text-sm">老</span>
            </div>
            <span className="font-bold text-lg">你是哪種老闆</span>
          </div>
          <div className="text-sm text-muted-foreground">互動式性格測驗</div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-24 pb-24 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Headline */}
          <div className="mb-16 animate-slide-up">
            <h1 className="text-4xl font-bold mb-8 leading-tight">
              發現你的
              <br />
              <span className="text-accent">老闆基因</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
              透過 15 道精心設計的商業情境題，深入分析你的管理風格、財務戰略與團隊領導能力。發現你在 16 種老闆類型中的獨特位置。
            </p>
          </div>

          {/* Key Features */}
          <div className="grid grid-cols-1 gap-8 mb-16">
            <div className="card-minimal hover:border-accent transition-colors">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="font-bold text-lg mb-3">8 大能力維度</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                宏觀佈局、微觀落地、敏捷突破、風險控管、強勢主導、信任賦能、財務資本、團隊凝聚
              </p>
            </div>
            <div className="card-minimal hover:border-accent transition-colors">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="font-bold text-lg mb-3">16 種老闆樣貌</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                從霸王龍到水豚，每種類型都有獨特的管理風格與成長建議
              </p>
            </div>
            <div className="card-minimal hover:border-accent transition-colors">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="font-bold text-lg mb-3">深度分析報告</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                八角雷達圖、核心 DNA、財務戰略、成長處方箋等六大區塊
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="mb-24">
            <button
              onClick={handleStartQuiz}
              disabled={isLoading}
              className="btn-primary text-lg px-8 py-4"
            >
              {isLoading ? "準備中..." : "開始測驗"}
            </button>
            <p className="text-sm text-muted-foreground mt-4">
              預計耗時 3-5 分鐘 | 完成後即可獲取完整分析報告
            </p>
          </div>

          {/* Social Proof */}
          <div className="section-divider" />
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-accent mb-2">10,000+</div>
              <p className="text-sm text-muted-foreground">企業主已完成測驗</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2">98%</div>
              <p className="text-sm text-muted-foreground">推薦度</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2">4.9/5</div>
              <p className="text-sm text-muted-foreground">平均評分</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border py-8 px-4">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2026 你是哪種老闆. 所有權利保留。</p>
        </div>
      </div>
    </div>
  );
}
