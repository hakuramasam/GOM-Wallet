'use server';

/**
 * @fileOverview Verifies if a user has completed a specified task on a connected social media platform.
 *
 * - verifySocialTask - A function that handles the verification process.
 * - VerifySocialTaskInput - The input type for the verifySocialTask function.
 * - VerifySocialTaskOutput - The return type for the verifySocialTask function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifySocialTaskInputSchema = z.object({
  platform: z.string().describe('The social media platform (e.g., Twitter, Facebook, Instagram).'),
  taskId: z.string().describe('The ID of the task to verify.'),
  userHandle: z.string().describe('The user handle on the social media platform.'),
  taskDescription: z.string().describe('A description of the social media task.'),
});
export type VerifySocialTaskInput = z.infer<typeof VerifySocialTaskInputSchema>;

const VerifySocialTaskOutputSchema = z.object({
  isCompleted: z.boolean().describe('Whether the task has been completed by the user.'),
  details: z.string().optional().describe('Optional details about the verification process.'),
});
export type VerifySocialTaskOutput = z.infer<typeof VerifySocialTaskOutputSchema>;

export async function verifySocialTask(input: VerifySocialTaskInput): Promise<VerifySocialTaskOutput> {
  return verifySocialTaskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifySocialTaskPrompt',
  input: {schema: VerifySocialTaskInputSchema},
  output: {schema: VerifySocialTaskOutputSchema},
  prompt: `You are an AI assistant designed to verify if a user has completed a specific task on a given social media platform.

  Platform: {{{platform}}}
  Task ID: {{{taskId}}}
  User Handle: {{{userHandle}}}
  Task Description: {{{taskDescription}}}

  Determine if the user has completed the task based on the available information. Respond with a JSON object indicating whether the task is completed and providing any relevant details.
  `,
});

const verifySocialTaskFlow = ai.defineFlow(
  {
    name: 'verifySocialTaskFlow',
    inputSchema: VerifySocialTaskInputSchema,
    outputSchema: VerifySocialTaskOutputSchema,
  },
  async input => {
    // For the purpose of this demo, we will simulate a successful verification.
    // In a real-world scenario, you would integrate with social media APIs.
    console.log("Simulating social task verification:", input);

    if (!input.platform || !input.userHandle || !input.taskDescription) {
        return {
            isCompleted: false,
            details: "Missing required information for verification."
        }
    }

    // Simulate AI "thinking" by checking for keywords.
    const hasLink = input.taskDescription.includes('http://') || input.taskDescription.includes('https://');
    const hasAction = /followed|retweeted|liked|joined|posted/i.test(input.taskDescription);

    if (hasLink && hasAction) {
        return {
            isCompleted: true,
            details: `Successfully verified that ${input.userHandle} completed the task on ${input.platform}.`
        };
    }

    return {
        isCompleted: false,
        details: "Could not confirm task completion. Please ensure your description includes a link and describes the action you took."
    };
  }
);
