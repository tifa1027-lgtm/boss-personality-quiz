import { useState } from "react";
import { useLocation } from "wouter";
import { QUIZ_QUESTIONS, DimensionKey, DIMENSIONS } from "@shared/quizData";
import { Progress } from "@/components/ui/progress";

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

export default function Quiz() {
  const [, navigate] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [scores, setScores] = useState<Scores>({
    VISION: 0,
    EXECUTION: 0,
    AGILITY: 0,
    STABILITY: 0,
    DIRECTIVE: 0,
    EMPOWERMENT: 0,
    FINANCE: 0,
    CULTURE: 0,
  });
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / QUIZ_QUESTIONS.length) * 100;

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswering) return;

    setIsAnswering(true);
    setSelectedAnswer(optionIndex);

    const option = currentQuestion.options[optionIndex];

    // Update scores
    const newScores = { ...scores };
    Object.entries(option.scores).forEach(([dimension, points]) => {
      newScores[dimension as DimensionKey] += points;
    });
    setScores(newScores);

    // Move to next question or finish
    setTimeout(() => {
      if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setIsAnswering(false);
      } else {
        // Quiz completed, save scores to window state and navigate to email collection
        (window as any).__quizState = { scores: newScores };
        navigate("/email", {
          state: { scores: newScores },
        });
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      {/* Header */}
      <div className="max-w-3xl mx-auto mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">你是哪種老闆</h1>
            <p className="text-sm text-muted-foreground mt-2">
              第 {currentQuestionIndex + 1} / {QUIZ_QUESTIONS.length} 題
            </p>
          </div>
          <button
            onClick={() => navigate("/")}
            className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-3">
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">
            {Math.round(progress)}% 完成
          </p>
        </div>
      </div>

      {/* Question Card */}
      <div className="max-w-3xl mx-auto">
        <div className="card-minimal mb-8 animate-slide-up">
          <h2 className="text-2xl font-bold mb-8 leading-relaxed text-white">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-4">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelectOption(index)}
                disabled={isAnswering}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                  selectedAnswer === index
                    ? "border-accent bg-accent/10"
                    : "border-border hover:border-accent/50 hover:bg-secondary"
                } ${isAnswering ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <p className="font-semibold text-white">{option.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Dimension Scores Display - Hidden during quiz */}
      </div>
    </div>
  );
}
