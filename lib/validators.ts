import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "8 caractères minimum"),
  name: z.string().min(1).max(80).optional(),
});

export const submitAttemptSchema = z.object({
  qcmId: z.string().min(1),
  startedAt: z.string().datetime(),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        choiceId: z.string().min(1),
      })
    )
    .min(1),
});