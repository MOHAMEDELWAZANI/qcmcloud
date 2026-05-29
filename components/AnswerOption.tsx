import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

interface AnswerOptionProps {
  id: string;
  name: string;
  label: string;
  checked: boolean;
  multiple: boolean;
  onChange: () => void;
}

export function AnswerOption({
  id,
  name,
  label,
  checked,
  multiple,
  onChange
}: AnswerOptionProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-4 rounded-xl border bg-card p-4 text-sm text-foreground transition-colors",
        checked ? "border-accent bg-muted" : "border-border hover:bg-muted/70"
      )}
    >
      <input
        id={id}
        name={name}
        type={multiple ? "checkbox" : "radio"}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-white",
          multiple ? "rounded-md" : "rounded-full",
          checked ? "border-accent bg-accent" : "border-border bg-background text-transparent"
        )}
        aria-hidden="true"
      >
        <Check className="h-3.5 w-3.5" />
      </span>
      <span className="leading-6">{label}</span>
    </label>
  );
}
