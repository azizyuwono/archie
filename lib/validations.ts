import { z } from "zod";

/**
 * Form validation schemas for Archie
 * Centralized validation with user-friendly error messages
 */

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BASE SCHEMAS - User-Friendly Error Messages
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const appNameSchema = z
  .string()
  .min(1, "Give your app a name")
  .min(2, "App name is too short")
  .max(50, "App name is too long")
  .regex(/^[a-zA-Z0-9\s\-_]+$/, "Only letters, numbers, spaces, and dashes");

export const pitchSchema = z
  .string()
  .min(1, "Describe your app in one line")
  .min(10, "Add a bit more detail")
  .max(500, "Keep it concise");

export const vibeSchema = z
  .string()
  .min(1, "Pick or describe a design style");

export const platformSchema = z.enum(["web", "mobile", "desktop", "cross-platform"], {
  message: "Select a platform",
});

export const modelSchema = z.enum([
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-3-flash",
], {
  message: "Select an AI model",
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FORM SCHEMAS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const inputFormSchema = z.object({
  appName: appNameSchema,
  pitch: pitchSchema,
  vibe: z.string().min(1, "Pick or describe a design style"),
  customVibe: z.string().optional(),
  techStack: z.string().max(200, "Tech stack description is too long").optional(),
  targetAudience: z.string().max(200, "Target audience description is too long").optional(),
  platform: platformSchema,
  model: modelSchema,
  constraints: z.string().max(500, "Constraints description is too long").optional(),
  theme: z.string().optional(),
});

export type InputFormData = z.infer<typeof inputFormSchema>;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// VALIDATION HELPERS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface ValidationResult {
  success: boolean;
  errors: Record<string, string>;
}

/**
 * Validate input form data and return user-friendly errors
 */
export function validateInputForm(data: unknown): ValidationResult {
  const result = inputFormSchema.safeParse(data);

  if (result.success) {
    return { success: true, errors: {} };
  }

  const errors: Record<string, string> = {};
  
  for (const issue of result.error.issues) {
    const path = issue.path.join(".");
    // Only keep the first error for each field
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }

  return { success: false, errors };
}

/**
 * Get the first validation error message (for toast display)
 */
export function getFirstError(result: ValidationResult): string | null {
  if (result.success) return null;
  const firstKey = Object.keys(result.errors)[0];
  return firstKey ? result.errors[firstKey] : null;
}

/**
 * Validate a single field
 */
export function validateField(
  field: keyof InputFormData,
  value: unknown
): string | null {
  const fieldSchema = inputFormSchema.shape[field];
  if (!fieldSchema) return null;

  const result = fieldSchema.safeParse(value);
  if (result.success) return null;

  return result.error.issues[0]?.message || "Invalid value";
}
