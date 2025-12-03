import { z } from 'zod';

export const spaceSchema = z.object({
  name: z.string().min(1, 'Space name is required').max(100, 'Name is too long'),
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug is too long')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  logo: z.string().url('Invalid logo URL').optional().or(z.literal('')),
  headerTitle: z.string().max(200, 'Header title is too long').optional().or(z.literal('')),
  customMessage: z.string().max(1000, 'Message is too long').optional().or(z.literal('')),
  thankYouMessage: z.string().max(1000, 'Thank you message is too long').optional().or(z.literal('')),
  videoIntroUrl: z.string().url('Invalid video URL').optional().or(z.literal('')),
  collectStarRating: z.boolean().default(true),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').default('#000000'),
  language: z.string().default('en'),
  collectionType: z.enum(['TEXT', 'VIDEO', 'BOTH']).default('BOTH'),
  status: z.enum(['ACTIVE', 'PAUSED', 'ARCHIVED']).default('ACTIVE'),
  autoApprove: z.boolean().default(false),
  enableSpamProtection: z.boolean().default(true),
  videoDurationLimit: z.number().min(30).max(300).default(120),
  notificationEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  emailOnNewTestimonial: z.boolean().default(true),
  showSocialProofCounter: z.boolean().default(true),
  customDomain: z.string().optional().or(z.literal('')),
});

export type SpaceFormData = z.infer<typeof spaceSchema>;
