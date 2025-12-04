"use server";

/**
 * @fileOverview This flow is no longer in use and can be safely removed.
 * It was previously used to verify social media tasks, which has been replaced
 * by a leaderboard display.
 */

import { ai } from "@/ai/genkit";
import { z } from "genkit";

const VerifySocialTaskInputSchema = z.object({});
export type VerifySocialTaskInput = z.infer<typeof VerifySocialTaskInputSchema>;

const VerifySocialTaskOutputSchema = z.object({
  isCompleted: z.boolean(),
});
export type VerifySocialTaskOutput = z.infer<
  typeof VerifySocialTaskOutputSchema
>;

export async function verifySocialTask(
  input: VerifySocialTaskInput
): Promise<VerifySocialTaskOutput> {
  return { isCompleted: false };
}

ai.defineFlow(
  {
    name: "verifySocialTaskFlow",
    inputSchema: VerifySocialTaskInputSchema,
    outputSchema: VerifySocialTaskOutputSchema,
  },
  async (input) => {
    console.log("verifySocialTaskFlow is deprecated.");
    return { isCompleted: false };
  }
);
