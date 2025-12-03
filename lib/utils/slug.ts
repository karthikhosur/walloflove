/**
 * Generates a URL-friendly slug from a string
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Validates if a slug is in the correct format
 */
export function validateSlug(slug: string): boolean {
  // Must be lowercase, alphanumeric with hyphens, no leading/trailing hyphens
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
}

/**
 * Adds a random suffix to make slug unique
 */
export function addRandomSuffix(slug: string): string {
  const randomNum = Math.floor(Math.random() * 10000);
  return `${slug}-${randomNum}`;
}

/**
 * Sanitizes and validates a slug, adding suffix if needed
 */
export function sanitizeSlug(slug: string, addSuffix: boolean = false): string {
  let sanitized = generateSlug(slug);

  if (addSuffix) {
    sanitized = addRandomSuffix(sanitized);
  }

  return sanitized;
}
