"use server";

import { z } from "zod";
import { verifySocialTask } from "@/ai/flows/verify-social-task";

const socialVerificationSchema = z.object({
  platform: z.string(),
  userHandle: z.string(),
  taskDescription: z.string(),
});

type SocialVerificationInput = z.infer<typeof socialVerificationSchema>;

export async function handleSocialVerification(input: SocialVerificationInput) {
  const parsed = socialVerificationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid form data." };
  }

  try {
    const result = await verifySocialTask({
      ...parsed.data,
      taskId: "social-media-task-1",
    });

    if (result.isCompleted) {
      // In a real app, you'd update the user's points in a database.
      // Here, we just return a success message and the points awarded.
      const pointsAwarded = Math.floor(Math.random() * (50 - 10 + 1)) + 10;
      return {
        success: true,
        points: pointsAwarded,
        message:
          result.details ||
          `Task verified! You earned ${pointsAwarded} points.`,
      };
    } else {
      return {
        success: false,
        error: result.details || "Task could not be verified by AI.",
      };
    }
  } catch (e) {
    console.error("Social verification error:", e);
    return {
      success: false,
      error: "An unexpected error occurred during verification.",
    };
  }
}
