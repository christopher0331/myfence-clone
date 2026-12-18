"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ArticleSummaryProps {
  pageTitle: string;
  pageContent: string;
  summaryTitle?: string;
  summaryDescription?: string;
}

interface Summaries {
  gemini: string | null;
  chatgpt: string | null;
  grok: string | null;
}

export const ArticleSummary = ({ 
  pageTitle, 
  pageContent, 
  summaryTitle = "Article Summary",
  summaryDescription = "Get an AI-powered summary of this article for quick insights and key takeaways."
}: ArticleSummaryProps) => {
  const [summaries, setSummaries] = useState<Summaries | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset summaries when page content changes
  useEffect(() => {
    setSummaries(null);
    setIsExpanded(false);
    setErrorMessage(null);
  }, [pageTitle, pageContent]);

  const reportFailure = (title: string, description: string) => {
    setSummaries(null);
    setIsExpanded(false);
    setErrorMessage(description);
    toast.error(title, { description });
  };

  const generateSummary = async () => {
    setIsLoading(true);
    setIsExpanded(true);
    setErrorMessage(null);

    try {
      const { data, error } = await supabase.functions.invoke('summarize-article', {
        body: { pageTitle, pageContent }
      });

      if (error) {
        console.error('Error generating summary:', error);
        reportFailure(
          "Failed to generate summaries",
          "The summary service didn't respond. Please try again later.",
        );
        return;
      }

      const nextSummaries = data?.summaries as Summaries | undefined;
      const successCount = nextSummaries
        ? [nextSummaries.gemini, nextSummaries.chatgpt, nextSummaries.grok].filter(Boolean).length
        : 0;

      if (!nextSummaries || successCount === 0) {
        console.error('Summary providers failed:', data?.errors ?? data);
        reportFailure(
          "AI summary temporarily unavailable",
          "We couldn't generate a summary right now. Please try again in a moment.",
        );
        return;
      }

      setSummaries(nextSummaries);
      setErrorMessage(null);
      toast.success("Summary generated!", {
        description: `${successCount} AI ${successCount === 1 ? 'summary' : 'summaries'} created successfully.`,
      });
    } catch (error) {
      console.error('Unexpected error:', error);
      reportFailure(
        "An error occurred",
        "Something went wrong while generating the summary. Please try again later.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/30 max-w-4xl mx-auto">
      <CardContent className="p-8 md:p-10">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="h-7 w-7 text-primary animate-pulse" />
            <h3 className="text-2xl md:text-3xl font-bold">
              {summaryTitle}
            </h3>
            <Sparkles className="h-7 w-7 text-primary animate-pulse" />
          </div>
          
          {!summaries && !isLoading && (
            <div>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {summaryDescription}
              </p>
              {errorMessage && (
                <p className="text-destructive mb-6 max-w-2xl mx-auto" role="alert">
                  {errorMessage}
                </p>
              )}
              <Button 
                onClick={generateSummary}
                className="gap-2 hover-scale"
                size="lg"
              >
                <Sparkles className="h-5 w-5" />
                {errorMessage ? "Try Again" : "Generate AI Summary"}
              </Button>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center gap-3 py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="text-muted-foreground">Generating article summary...</span>
            </div>
          )}

          {summaries && isExpanded && (
            <div className="space-y-4 mt-6">
              {/* Visible summary prefers Grok. Gemini and ChatGPT remain fallbacks. */}
              {(summaries.grok || summaries.gemini || summaries.chatgpt) && (
                <div className="prose prose-sm md:prose-base max-w-none text-left bg-muted/30 rounded-lg p-6 [&_h2]:text-foreground [&_h2]:font-bold [&_h2]:text-lg [&_h2]:mb-3 [&_h2]:mt-4 [&_h2:first-child]:mt-0 [&_ul]:list-none [&_ul]:space-y-2 [&_li]:text-foreground [&_p]:text-foreground [&_hr]:my-4 [&_hr]:border-border">
                  {(summaries.grok || summaries.gemini || summaries.chatgpt || '').split('\n').map((line, i) => {
                    if (line.startsWith('## ')) {
                      return <h2 key={i}>{line.replace('## ', '')}</h2>;
                    } else if (line.startsWith('• ')) {
                      return <li key={i} className="flex gap-2"><span>•</span><span>{line.replace('• ', '')}</span></li>;
                    } else if (line.trim() === '---') {
                      return <hr key={i} />;
                    } else if (line.trim()) {
                      return <p key={i}>{line}</p>;
                    }
                    return null;
                  })}
                </div>
              )}
              
              {/* Hidden additional summaries for SEO. Skip the one already shown. */}
              {summaries.gemini && summaries.grok && (
                <div className="sr-only" aria-hidden="true">
                  <h4>Gemini Summary:</h4>
                  {summaries.gemini}
                </div>
              )}

              {summaries.chatgpt && (summaries.grok || summaries.gemini) && (
                <div className="sr-only" aria-hidden="true">
                  <h4>ChatGPT Summary:</h4>
                  {summaries.chatgpt}
                </div>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
                className="gap-2 mt-4"
              >
                <ChevronUp className="h-4 w-4" />
                Collapse Summary
              </Button>
            </div>
          )}

          {summaries && !isExpanded && (
            <Button
              variant="ghost"
              size="lg"
              onClick={() => setIsExpanded(true)}
              className="gap-2 hover-scale mt-4"
            >
              <ChevronDown className="h-4 w-4" />
              Show AI Summary
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
