import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "8 caracteres minimum"),
  name: z.string().min(1).max(80).optional(),
});

export const filtersSchema = z.object({
  category: z.string(),
  difficulty: z.enum(["all", "easy", "medium", "hard"]),
  categorySearch: z.string(),
});

export const submitAttemptSchema = z.object({
  startedAt: z.string().datetime(),
  filters: filtersSchema,
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedChoiceIds: z.array(z.string().min(1)),
      })
    )
    .min(1),
});