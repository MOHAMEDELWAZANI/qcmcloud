import { AnswerOption } from "@/components/AnswerOption";
import { cn, getDifficultyLabel } from "@/lib/utils";
import type { ExamQuestion } from "@/types/question";

interface QuestionCardProps {
  question: ExamQuestion;
  index: number;
  total: number;
  selectedOptions: string[];
  onAnswerChange: (selectedOptions: string[]) => void;
}

export function QuestionCard({
  question,
  index,
  total,
  selectedOptions,
  onAnswerChange
}: QuestionCardProps) {
  const handleOptionChange = (option: string) => {
    if (question.allowsMultipleAnswers) {
      const nextSelection = selectedOptions.includes(option)
        ? selectedOptions.filter((item) => item !== option)
        : [...selectedOptions, option];
      onAnswerChange(nextSelection);
      return;
    }

    onAnswerChange([option]);
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="rounded-full border border-border bg-background px-2.5 py-1">
            {question.category}
          </span>
          <span className="rounded-full border border-border bg-background px-2.5 py-1">
            {getDifficultyLabel(question.difficulty)}
          </span>
          <span
            className={cn(
              "rounded-full border px-2.5 py-1",
              question.allowsMultipleAnswers
                ? "border-accent/30 bg-accent/10 text-foreground"
                : "border-border bg-background"
            )}
          >
            {question.allowsMultipleAnswers ? "Réponses multiples" : "Réponse unique"}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Question {index + 1} sur {total}
        </p>
      </div>

      <h1 className="mt-6 text-xl font-semibold leading-8 tracking-normal text-foreground sm:text-2xl">
        {question.question}
      </h1>

      <div className="mt-8 space-y-3">
        {question.options.map((option, optionIndex) => (
          <AnswerOption
            key={`${question.id}-${option}`}
            id={`question-${question.id}-option-${optionIndex}`}
            name={`question-${question.id}`}
            label={option}
            checked={selectedOptions.includes(option)}
            multiple={question.allowsMultipleAnswers}
            onChange={() => handleOptionChange(option)}
          />
        ))}
      </div>
    </section>
  );
}
