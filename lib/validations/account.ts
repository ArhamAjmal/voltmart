import { z } from "zod";

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(1).max(50).optional().nullable(),
  lastName: z.string().trim().min(1).max(50).optional().nullable(),
  image: z.string().url().max(500).optional().nullable(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
