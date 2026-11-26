import { z } from "zod";

/** Marks curated figures that are not backed by mhdb / game-file extraction. */
export const VerificationTag = z.enum(["VERIFIED", "NO_VERIFICADO"]);
export type VerificationTag = z.infer<typeof VerificationTag>;

export const VerifiedSourceSchema = z.object({
  tag: z.literal("VERIFIED"),
  source: z.string().min(1),
  consultedAt: z.string().date().or(z.string().datetime()),
  patch: z.string().optional(),
});

export const UnverifiedSourceSchema = z.object({
  tag: z.literal("NO_VERIFICADO"),
  source: z.string().min(1),
  consultedAt: z.string().date().or(z.string().datetime()),
  patch: z.string().optional(),
  notes: z.string().optional(),
});

export type VerifiedSource = z.infer<typeof VerifiedSourceSchema>;
export type UnverifiedSource = z.infer<typeof UnverifiedSourceSchema>;
