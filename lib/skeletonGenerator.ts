import type { GenerationInput } from "@/lib/ai-service";

/**
 * Generate an instant skeleton PRD before the AI responds.
 * This provides immediate visual feedback (0ms latency feel) matching the new God-Tier structure.
 */
export function generateSkeletonPRD(input: GenerationInput): string {
  const { appName, pitch, vibe, techStack, platform, targetAudience, constraints } = input;

  const platformDesc =
    platform === "mobile"
      ? "Mobile Application (iOS/Android)"
      : platform === "desktop"
      ? "Desktop Application"
      : platform === "cross-platform"
      ? "Cross-Platform Application"
      : "Web Application";

  return `# ${appName || "New Project"} PRD

## 1. Executive Summary
- **Pitch:** ${pitch ? pitch.slice(0, 50) + "..." : "Creating concept..."}
- **Vibe:** ${vibe || "Defining visual direction..."}
- **Target Audience:** ${targetAudience || "Identifying personas..."}

## 2. Core User Flow
1. User lands on the homepage...
2. Authenticates via...
3. ⏳ *Thinking...*

## 3. Tech Stack (Recommended)
- **Frontend:** ${techStack || "Analyzing best fit..."}
- **Backend:** Scalable serverless architecture...
- **AI/Services:** ⏳ *Selecting models...*

## 4. Features (MVP)
| Feature | Priority | Description |
| :--- | :--- | :--- |
| **Core Loop** | P0 | ⏳ *Defining core mechanics...* |
| **Authentication** | P0 | Secure login flow... |
| **Settings** | P1 | User preferences... |

## 5. Data Schema (Rough Draft)
- **Users**: id, email, created_at, ...
- **⏳**: *Structuring database...*

## 6. Success Metrics
- User Retention > 20%
- ⏳ *Calculating KPIs...*

${constraints ? `\n> **Constraints:** ${constraints}` : ""}

---
*✨ AI is crafting your God-Tier PRD...*`;
}

/**
 * Generate a skeleton for code assets while prefetching.
 */
export function generateSkeletonAssets(): { masterPrompt: string; cursorRules: string } {
  return {
    masterPrompt: `# Master Coding Prompt
    
## 1. Project Context
⏳ *Analyzing PRD requirements...*

## 2. Tech Stack & Architecture
- **Stack:** ⏳ *Defining technologies...*
- **Pattern:** ⏳ *Structuring modules...*

## 3. Implementation Plan
- [ ] **Phase 1:** Setup & Config
- [ ] **Phase 2:** Core Components
- [ ] ⏳ *Drafting features...*
- [ ] ⏳ *Refining UI logic...*

## 4. Code Guidelines
- Strict Type Safety
- ⏳ *Setting validation rules...*

*✨ Architecting your solution...*`,

    cursorRules: `# .cursorrules

## Role & Style
- **Role:** AI Senior Developer
- **Style:** ⏳ *Defining coding standards...*

## Tech Stack Rules
- ⏳ *Enforcing best practices...*
- ⏳ *Configuring linting...*

## Validation & Philosophy
- DRY, SOLID, KISS
- ⏳ *Finalizing constraints...*

*✨ Optimizing developer experience...*`,
  };
}
