// lib/markdown-utils.ts
/**
 * Extract content between markdown headings
 * Used for section-based copying (e.g., "Prompt 1", "Prompt 2")
 */

export function extractSectionContent(
  fullMarkdown: string,
  sectionHeading: string
): string {
  const lines = fullMarkdown.split('\n');
  let capturing = false;
  const capturedLines: string[] = [];
  
  // Find the heading level (count ###)
  const headingMatch = sectionHeading.match(/^(#+)\s+(.+)$/);
  if (!headingMatch) return '';
  
  const headingLevel = headingMatch[1].length;
  const headingText = headingMatch[2].trim();
  
  for (const line of lines) {
    // Check if we hit the target heading
    if (line.trim() === sectionHeading.trim()) {
      capturing = true;
      capturedLines.push(line);
      continue;
    }
    
    // If capturing, check if we hit another heading of same/higher level
    if (capturing) {
      const currentHeadingMatch = line.match(/^(#+)\s+/);
      if (currentHeadingMatch) {
        const currentLevel = currentHeadingMatch[1].length;
        // Stop if we hit same or higher level heading
        if (currentLevel <= headingLevel) {
          break;
        }
      }
      capturedLines.push(line);
    }
  }
  
  return capturedLines.join('\n').trim();
}

/**
 * Check if a heading is a "Prompt X" section
 */
export function isPromptSection(heading: string): boolean {
  return /^###\s+Prompt\s+\d+:/i.test(heading);
}

/**
 * Extract prompt number from heading
 */
export function getPromptNumber(heading: string): number | null {
  const match = heading.match(/^###\s+Prompt\s+(\d+):/i);
  return match ? parseInt(match[1], 10) : null;
}
