import { useState } from "react";
import { QuizQuestion } from "@workspace/api-client-react";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizProps {
  question: QuizQuestion;
  index: number;
}

export function Quiz({ question, index }: QuizProps) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const handleSelect = (label: string) => {
    if (selectedLabel) return; // Prevent changing answer
    setSelectedLabel(label);
  };

  const isAnswered = selectedLabel !== null;
  const isCorrect = selectedLabel === question.correctLabel;

  return (
    <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm transition-all">
      <h3 className="text-xl font-bold mb-6 text-foreground">
        <span className="text-muted-foreground mr-2">{index + 1}.</span>
        {question.question}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {question.options.map((option) => {
          const isSelected = selectedLabel === option.label;
          const isActuallyCorrect = option.label === question.correctLabel;
          
          let stateClass = "bg-background border-border hover:border-primary/50 hover:bg-primary/5 text-foreground";
          
          if (isAnswered) {
            if (isActuallyCorrect) {
              stateClass = "bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-500/50";
            } else if (isSelected && !isActuallyCorrect) {
              stateClass = "bg-destructive/10 border-destructive/30 text-destructive ring-1 ring-destructive/50";
            } else {
              stateClass = "bg-background/50 border-border/50 text-muted-foreground opacity-60";
            }
          }

          return (
            <button
              key={option.label}
              onClick={() => handleSelect(option.label)}
              disabled={isAnswered}
              className={cn(
                "relative flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 w-full",
                stateClass,
                !isAnswered && "cursor-pointer active:scale-[0.98]"
              )}
              data-testid={`quiz-${index}-option-${option.label}`}
            >
              <div className={cn(
                "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                isAnswered && isActuallyCorrect ? "bg-emerald-500 text-white" :
                isAnswered && isSelected && !isActuallyCorrect ? "bg-destructive text-white" :
                "bg-muted text-muted-foreground"
              )}>
                {option.label}
              </div>
              <div className="flex-1 mt-1 font-medium">
                {option.text}
              </div>
              
              {isAnswered && isActuallyCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 absolute top-5 right-4" />
              )}
              {isAnswered && isSelected && !isActuallyCorrect && (
                <XCircle className="w-5 h-5 text-destructive absolute top-5 right-4" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className={cn(
          "mt-6 p-4 rounded-xl text-center font-medium animate-in fade-in slide-in-from-top-2",
          isCorrect ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-destructive/10 text-destructive"
        )}>
          {isCorrect ? "Great job! That's correct." : `Not quite. The correct answer was ${question.correctLabel}.`}
        </div>
      )}
    </div>
  );
}
