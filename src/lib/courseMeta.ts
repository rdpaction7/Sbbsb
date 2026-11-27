/**
 * Utilities for formatting, embedding, and parsing Course & Lesson metadata.
 * Embeds Course ID and Approval provenance in course descriptions for transparent
 * inspection and 1-click administrative actions.
 */

export function formatCourseDescriptionWithMeta(
  description: string,
  courseId: string,
  approvedBy?: string
): string {
  let cleanDesc = (description || '').trim();

  // Strip previous metadata footers to prevent accumulation on repeated edits/approvals
  cleanDesc = cleanDesc
    .replace(/\n*\s*\[?Course ID:\s*[a-zA-Z0-9_-]+\]?/gi, '')
    .replace(/\n*\s*\[?Approved by:\s*[^\]\n]+\]?/gi, '')
    .replace(/\n*\s*\[?Approved by (Admin|Owner):\s*[^\]\n]+\]?/gi, '')
    .trim();

  // Guard minimum description length (Firestore rules require minLength 10)
  if (cleanDesc.length < 10) {
    cleanDesc = description.trim() || 'Comprehensive course materials, guides, and lessons.';
  }

  const metaParts: string[] = [`Course ID: ${courseId}`];
  if (approvedBy) {
    metaParts.push(`Approved by: ${approvedBy}`);
  }

  const metaBlock = `\n\n${metaParts.join('\n')}`;
  const maxBase = 2400 - metaBlock.length;
  if (cleanDesc.length > maxBase) {
    cleanDesc = cleanDesc.slice(0, Math.max(10, maxBase)).trim();
  }

  return `${cleanDesc}${metaBlock}`.trim();
}

export function parseCourseMetaFromDescription(description: string): {
  cleanDescription: string;
  courseIdFromDesc?: string;
  approvedByFromDesc?: string;
} {
  const text = description || '';
  const idMatch = text.match(/(?:Course ID:\s*|\[Course ID:\s*)([a-zA-Z0-9_-]+)\]?/i);
  const approverMatch = text.match(/(?:Approved by:\s*|\[Approved by:\s*)([^\]\n]+)\]?/i);

  let clean = text
    .replace(/\n*\s*\[?Course ID:\s*[a-zA-Z0-9_-]+\]?/gi, '')
    .replace(/\n*\s*\[?Approved by:\s*[^\]\n]+\]?/gi, '')
    .replace(/\n*\s*\[?Approved by (Admin|Owner):\s*[^\]\n]+\]?/gi, '')
    .trim();

  return {
    cleanDescription: clean || text,
    courseIdFromDesc: idMatch ? idMatch[1] : undefined,
    approvedByFromDesc: approverMatch ? approverMatch[1] : undefined,
  };
}
