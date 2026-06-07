import { useState } from "react";
import { useSimplifyText } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, BookOpen, CheckCircle2, XCircle } from "lucide-react";
import { Quiz } from "@/components/quiz";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [text, setText] = useState("");
  const { toast } = useToast();
  
  const simplifyMutation = useSimplifyText({
    mutation: {
      onError: (error) => {
        toast({
          title: "Couldn't simplify text",
          description: error.error || "An unexpected error occurred. Please try again.",
          variant: "destructive",
        });
      }
    }
  });

  const handleSimplify = () => {
    if (!text.trim() || text.length < 10) {
      toast({
        title: "Text too short",
        description: "Please enter at least 10 characters to simplify.",
        variant: "destructive",
      });
      return;
    }
    simplifyMutation.mutate({ data: { text } });
  };

  const hasResult = simplifyMutation.isSuccess && simplifyMutation.data;
  const isPending = simplifyMutation.isPending;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center py-12 px-4 sm:px-6">
      <div className="max-w-3xl w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-2xl mb-2">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            StudySnap
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Paste your dense reading assignments below, and let's turn them into bite-sized understanding.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-card border shadow-sm rounded-3xl p-2 md:p-3 transition-all">
          <Textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your dense text here..."
            className="min-h-[200px] border-0 focus-visible:ring-0 resize-none text-base md:text-lg bg-transparent p-4"
            data-testid="input-text-to-simplify"
          />
          <div className="flex justify-between items-center p-2 mt-2">
            <span className="text-sm text-muted-foreground px-2">
              {text.length > 0 ? `${text.length} characters` : ""}
            </span>
            <Button 
              size="lg" 
              onClick={handleSimplify}
              disabled={isPending || !text.trim()}
              className="rounded-xl px-8 font-semibold text-base"
              data-testid="button-simplify"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                  Simplifying...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Simplify
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isPending && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-3">
              <Skeleton className="h-6 w-32 rounded-lg" />
              <div className="bg-card border rounded-3xl p-6 md:p-8 space-y-4">
                <Skeleton className="h-5 w-full rounded-lg" />
                <Skeleton className="h-5 w-[90%] rounded-lg" />
                <Skeleton className="h-5 w-[95%] rounded-lg" />
              </div>
            </div>
            <div className="space-y-3">
              <Skeleton className="h-6 w-40 rounded-lg" />
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-card border rounded-3xl p-6 md:p-8 space-y-4">
                    <Skeleton className="h-5 w-[80%] rounded-lg" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                      {[1, 2, 3, 4].map((j) => (
                        <Skeleton key={j} className="h-14 w-full rounded-xl" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {hasResult && !isPending && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
            
            {/* Summary */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold flex items-center gap-2 px-1">
                <span className="text-primary">The Short Version</span>
              </h2>
              <div className="bg-secondary/30 border border-secondary text-foreground rounded-3xl p-6 md:p-8 text-lg leading-relaxed shadow-sm">
                {simplifyMutation.data.summary}
              </div>
            </section>

            {/* Quiz */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold flex items-center gap-2 px-1">
                <span className="text-primary">Check Your Understanding</span>
              </h2>
              <div className="space-y-6">
                {simplifyMutation.data.questions.map((q, i) => (
                  <Quiz 
                    key={i} 
                    question={q} 
                    index={i} 
                  />
                ))}
              </div>
            </section>

          </div>
        )}
      </div>
    </div>
  );
}
