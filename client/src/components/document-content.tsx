import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { renderMathInElement } from "@/lib/math-renderer";
import { useTextSelection } from "@/hooks/use-text-selection";
import SelectionToolbar from "@/components/selection-toolbar";
import { paperContent } from "@shared/paper-content";

interface DocumentContentProps {
  onQuestionFromSelection?: (question: string) => void;
}

export default function DocumentContent({ onQuestionFromSelection }: DocumentContentProps) {
  const { selection, isSelecting, clearSelection, highlightSelection, removeHighlights } = useTextSelection();

  useEffect(() => {
    renderMathInElement();
  }, []);

  const handleAskQuestion = (questionText: string) => {
    if (onQuestionFromSelection) {
      onQuestionFromSelection(questionText);
    }
    clearSelection();
  };

  const handleHighlight = () => {
    highlightSelection();
    clearSelection();
  };

  return (
    <div className="bg-card overflow-hidden">
      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="p-8 w-full max-w-5xl mx-auto" data-document-content>
          <article className="prose prose-xl max-w-none text-foreground w-full leading-relaxed select-text">
            <header className="text-center mb-12">
              <h1 className="text-3xl font-georgia font-bold text-foreground mb-3" data-testid="text-paper-title">
                {paperContent.title}
              </h1>
              {paperContent.subtitle && (
                <p className="text-xl text-muted-foreground italic mb-2">{paperContent.subtitle}</p>
              )}
              {paperContent.author && (
                <p className="text-base text-muted-foreground">{paperContent.author}</p>
              )}
            </header>

            {paperContent.blocks.map((block, i) => {
              if (block.t === "h") {
                const common = "font-georgia font-bold text-foreground scroll-mt-24";
                if (block.level === 1) {
                  return (
                    <h2
                      key={i}
                      id={block.id}
                      className={`${common} text-3xl mt-14 mb-5 pb-2 border-b-2 border-primary`}
                      data-testid={`heading-${block.id}`}
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.level === 2) {
                  return (
                    <h3 key={i} id={block.id} className={`${common} text-2xl mt-10 mb-4`} data-testid={`heading-${block.id}`}>
                      {block.text}
                    </h3>
                  );
                }
                if (block.level === 3) {
                  return (
                    <h4 key={i} id={block.id} className={`${common} text-xl mt-8 mb-3`} data-testid={`heading-${block.id}`}>
                      {block.text}
                    </h4>
                  );
                }
                return (
                  <h5 key={i} id={block.id} className={`${common} text-lg mt-6 mb-2 text-primary`} data-testid={`heading-${block.id}`}>
                    {block.text}
                  </h5>
                );
              }

              if (block.t === "li") {
                return (
                  <li key={i} className="text-muted-foreground leading-relaxed ml-6 list-disc mb-1">
                    {block.text}
                  </li>
                );
              }

              return (
                <p key={i} className="text-muted-foreground leading-relaxed mb-4">
                  {block.text}
                </p>
              );
            })}
          </article>
        </div>
      </ScrollArea>

      {selection && isSelecting && (
        <SelectionToolbar
          selectedText={selection.text}
          onAskQuestion={handleAskQuestion}
          onHighlight={handleHighlight}
          onClear={clearSelection}
        />
      )}
    </div>
  );
}
