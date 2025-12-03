# Wall of Love - Implementation Roadmap

## Overview
This document outlines the implementation plan for building all the features specified in the requirements. The implementation is broken down into phases for systematic development.

## Database Schema Status
✅ **COMPLETED** - Comprehensive database schema has been created with all necessary models:

### Models Implemented:
- ✅ User (with credits, notifications, team memberships)
- ✅ Space (with all customization fields)
- ✅ TeamMember (for collaboration)
- ✅ Question (enhanced with types and options)
- ✅ Testimonial (with video support, status, tags)
- ✅ WallOfLove (with advanced styling and layout options)
- ✅ WallInclusion
- ✅ CreditTransaction (for video credits)
- ✅ Notification (system notifications)
- ✅ SpaceAnalytics (for tracking metrics)

### Additional Fields Added:
- Slug for spaces (unique URLs)
- Collection type (TEXT/VIDEO/BOTH)
- Space status (ACTIVE/PAUSED/ARCHIVED)
- Auto-approve settings
- Video duration limits
- Testimonial status workflow (PENDING/APPROVED/REJECTED/SPAM)
- Tags and internal notes
- Featured testimonials
- Credit tracking
- Analytics fields
- Public page settings
- SEO fields

## Implementation Phases

---

## Phase 1: Core Space Management ⏳ IN PROGRESS
**Goal**: Enhanced space creation and management with full customization

### Tasks:
1. ✅ Install required packages (stripe, recharts, react-hook-form, zod, etc.)
2. 🔄 Create enhanced space creation form with:
   - Basic info (name, slug, logo)
   - Collection settings (text/video/both, auto-approve)
   - Branding (colors, header, messages)
   - Advanced settings (spam protection, video limits)
3. 🔄 Build space edit/settings page
4. 🔄 Add slug generation and validation
5. 🔄 Implement color picker for branding
6. 🔄 Create API routes for space CRUD operations

### Files to Create/Update:
- `app/spaces/new/page.tsx` - Enhanced creation form
- `app/spaces/[slug]/settings/page.tsx` - Settings interface
- `app/api/spaces/[slug]/route.ts` - Space management API
- `lib/utils/slug.ts` - Slug generation utility

---

## Phase 2: Custom Questions Builder
**Goal**: Allow users to create custom questions for their testimonial forms

### Tasks:
1. Build questions management UI
   - List all questions with drag-and-drop reordering
   - Add/edit/delete questions
   - Toggle required/enabled status
2. Implement question types:
   - Text input
   - Textarea
   - Multiple choice
   - Email
   - URL
   - Phone
3. Create pre-set question templates
4. Build question preview
5. API routes for question CRUD

### Files to Create:
- `app/spaces/[slug]/questions/page.tsx`
- `components/questions/QuestionBuilder.tsx`
- `components/questions/QuestionItem.tsx`
- `app/api/spaces/[slug]/questions/route.ts`

---

## Phase 3: Enhanced Testimonial Collection
**Goal**: Advanced testimonial submission with all custom fields

### Tasks:
1. Update submission form to:
   - Load custom questions dynamically
   - Support all question types
   - Add social media fields
   - Website URL field
   - Enhanced validation
2. Add social proof counter
3. Implement draft auto-save
4. Create mobile-optimized layout
5. Add character counters
6. Build thank you page with custom message

### Files to Update/Create:
- `app/[spaceId]/submit/page.tsx` - Enhanced form
- `components/testimonial/TestimonialForm.tsx`
- `components/testimonial/SocialProofCounter.tsx`
- `lib/utils/form-validation.ts`

---

## Phase 4: Video Testimonials
**Goal**: Complete video recording and upload functionality

### Tasks:
1. Browser-based webcam recorder
   - Camera/mic selection
   - Preview before recording
   - Recording controls (start/pause/stop)
   - Countdown timer
   - Recording indicator
   - Review and re-record
2. Video upload alternative
   - Drag-and-drop uploader
   - Progress indicator
   - File validation
3. Video processing (backend)
   - Compression
   - Thumbnail generation
   - Multiple quality versions
4. Video player for testimonials
5. Video download functionality

### Files to Create:
- `components/video/VideoRecorder.tsx`
- `components/video/VideoUploader.tsx`
- `components/video/VideoPlayer.tsx`
- `app/api/upload/video/route.ts`
- `lib/video/processor.ts`

### External Services Needed:
- Storage: AWS S3, Cloudinary, or UploadThing
- Video processing: FFmpeg or cloud service

---

## Phase 5: Credit System
**Goal**: Video credit purchasing and management

### Tasks:
1. Credit balance display
   - Header component showing credits
   - Low credit warnings
   - Credit history page
2. Credit purchase flow
   - Pricing tiers page
   - Stripe checkout integration
   - Payment confirmation
   - Receipt generation
3. Credit deduction logic
   - Deduct on video approval
   - Refund on deletion
   - Transaction logging
4. Notifications
   - Email on low credits
   - In-app notifications

### Files to Create:
- `components/credits/CreditBalance.tsx`
- `app/credits/purchase/page.tsx`
- `app/credits/history/page.tsx`
- `app/api/credits/purchase/route.ts`
- `app/api/webhooks/stripe/route.ts`
- `lib/stripe/client.ts`

### Environment Variables Needed:
```env
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
```

---

## Phase 6: Dashboard & Management
**Goal**: Comprehensive dashboard for managing testimonials

### Tasks:
1. Dashboard home
   - Overview stats cards
   - Recent testimonials feed
   - Quick actions
   - Activity timeline
2. All testimonials view
   - Filterable table/grid
   - Search functionality
   - Bulk actions
   - Sort options
3. Individual testimonial detail
   - Full display
   - Inline editing
   - Tag management
   - Status changes
   - Internal notes
4. Approval workflow
   - Pending queue
   - One-click approve/reject
   - Spam detection

### Files to Create:
- `app/dashboard/page.tsx`
- `app/dashboard/testimonials/page.tsx`
- `app/dashboard/testimonials/[id]/page.tsx`
- `components/dashboard/StatsCards.tsx`
- `components/dashboard/ActivityFeed.tsx`
- `components/testimonial/TestimonialTable.tsx`
- `components/testimonial/BulkActions.tsx`

---

## Phase 7: Wall of Love Builder
**Goal**: Advanced widget customization and embedding

### Tasks:
1. Widget builder interface
   - Layout selection (grid/masonry/carousel/list)
   - Style customization
   - Color pickers
   - Preview in real-time
2. Widget filtering
   - Select specific testimonials
   - Filter by tags
   - Filter by type/rating
3. Embed code generation
   - JavaScript embed
   - iFrame embed
   - Installation guides
4. Public wall pages
   - SEO-optimized pages
   - Shareable URLs
   - Custom slugs
5. Widget analytics
   - View tracking
   - Click tracking
   - Video play tracking

### Files to Create:
- `app/spaces/[slug]/wall-builder/page.tsx`
- `components/wall/WidgetBuilder.tsx`
- `components/wall/WidgetPreview.tsx`
- `components/wall/EmbedCodeDialog.tsx`
- `app/w/[slug]/page.tsx` - Public wall page
- `app/api/widget/[wallId]/testimonials/route.ts`

---

## Phase 8: Analytics & Insights
**Goal**: Comprehensive analytics dashboard

### Tasks:
1. Collection analytics
   - Submission rate charts
   - Conversion tracking
   - Type distribution
   - Rating trends
2. Performance metrics
   - Time series graphs
   - Comparison views
   - Export functionality
3. Testimonial insights
   - Word clouds
   - Sentiment analysis
   - Common keywords
4. Space-level analytics
   - Per-space dashboards
   - Cross-space comparisons

### Files to Create:
- `app/dashboard/analytics/page.tsx`
- `app/spaces/[slug]/analytics/page.tsx`
- `components/analytics/Charts.tsx`
- `components/analytics/WordCloud.tsx`
- `lib/analytics/processor.ts`

---

## Phase 9: Team Collaboration
**Goal**: Multi-user access and permissions

### Tasks:
1. Team member invitation
   - Email invites
   - Role selection
   - Pending invitations list
2. Permission system
   - Viewer (read-only)
   - Editor (manage testimonials)
   - Admin (full access)
3. Team management UI
   - Member list
   - Role changes
   - Remove members
4. Activity logging
   - Team member actions
   - Audit trail

### Files to Create:
- `app/spaces/[slug]/team/page.tsx`
- `components/team/MemberList.tsx`
- `components/team/InviteDialog.tsx`
- `app/api/spaces/[slug]/team/route.ts`
- `middleware.ts` - Permission checking

---

## Phase 10: Authentication & User Settings
**Goal**: Secure user authentication and account management

### Tasks:
1. User authentication (NextAuth.js)
   - Email/password login
   - Social login (Google, GitHub)
   - Password reset
   - Email verification
2. User settings
   - Profile editing
   - Password change
   - 2FA setup
   - Notification preferences
3. Billing settings
   - Payment methods
   - Invoice history
   - Subscription management (future)

### Files to Create:
- `app/api/auth/[...nextauth]/route.ts`
- `app/auth/signin/page.tsx`
- `app/auth/signup/page.tsx`
- `app/settings/profile/page.tsx`
- `app/settings/security/page.tsx`
- `app/settings/billing/page.tsx`

---

## Phase 11: Integrations & API
**Goal**: External integrations and developer API

### Tasks:
1. Webhook system
   - Webhook URL configuration
   - Event triggers
   - Webhook testing
   - Delivery logs
2. Email notifications
   - Transactional emails
   - Email templates
   - Notification settings
3. Public API
   - API key generation
   - Rate limiting
   - API documentation
4. Export functionality
   - CSV export
   - JSON export
   - Video downloads

### Files to Create:
- `app/spaces/[slug]/integrations/page.tsx`
- `app/api/v1/[...endpoint]/route.ts`
- `lib/webhooks/sender.ts`
- `lib/email/templates.tsx`

---

## Phase 12: Admin Panel
**Goal**: Platform administration interface

### Tasks:
1. User management
   - User list
   - Credit adjustments
   - Account suspension
2. Platform analytics
   - Total users/testimonials
   - Revenue tracking
   - Usage metrics
3. Content moderation
   - Flagged content review
   - Spam detection
4. System settings
   - Pricing configuration
   - Feature flags
   - Email templates

### Files to Create:
- `app/admin/page.tsx`
- `app/admin/users/page.tsx`
- `app/admin/analytics/page.tsx`
- `app/admin/moderation/page.tsx`
- `middleware.ts` - Admin route protection

---

## Current Progress Summary

### ✅ Completed:
- Database schema design
- Package installation
- Basic project structure
- Simple homepage
- Basic space creation
- Simple testimonial submission
- Basic wall display
- API routes foundation

### 🔄 In Progress:
- Enhanced space creation form

### ⏳ Upcoming:
- All other phases as outlined above

---

## Technical Decisions

### Authentication:
- **Chosen**: NextAuth.js v5
- **Reason**: Industry standard, well-maintained, supports multiple providers

### Payment Processing:
- **Chosen**: Stripe
- **Reason**: Best-in-class, easy integration, supports one-time payments

### File Storage:
- **Options**: AWS S3, Cloudinary, UploadThing
- **Recommendation**: UploadThing (easiest Next.js integration)

### Video Processing:
- **Options**: FFmpeg (self-hosted), Mux, Cloudinary
- **Recommendation**: Cloudinary or Mux for simplicity

### Charts/Analytics:
- **Chosen**: Recharts
- **Reason**: React-native, good documentation, shadcn compatible

---

## Environment Variables Checklist

```env
# Database
DATABASE_URL="postgresql://..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generated-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# File Storage (choose one)
UPLOADTHING_SECRET="..."
UPLOADTHING_APP_ID="..."
# OR
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."

# Email (optional)
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASSWORD="..."
EMAIL_FROM="noreply@yourdomain.com"

# OAuth (optional)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
```

---

## Estimated Timeline

### Minimum Viable Product (MVP):
- **Phases 1-3**: 2-3 weeks
- **Phase 5 (Credits)**: 1 week
- **Phase 6 (Dashboard)**: 1 week
- **Total MVP**: 4-5 weeks

### Full Feature Set:
- **All Phases**: 8-12 weeks

### Phase Priority for Launch:
1. **Critical**: Phases 1, 2, 3, 5, 6, 7
2. **Important**: Phases 4, 8, 10
3. **Nice-to-have**: Phases 9, 11, 12

---

## Next Steps

1. **Immediate** (This week):
   - Complete Phase 1 (Enhanced Space Management)
   - Start Phase 2 (Questions Builder)

2. **Short-term** (Next 2 weeks):
   - Complete Phases 2-3
   - Begin Phase 5 (Credit System)
   - Set up Stripe account

3. **Medium-term** (Month 1):
   - Complete Phases 5-6
   - Begin Phase 7 (Wall Builder)
   - Set up file storage service

4. **Long-term** (Months 2-3):
   - Complete remaining phases
   - Testing and bug fixes
   - Documentation
   - Deployment preparation

---

## Dependencies & Blockers

### Required Before Launch:
- [ ] PostgreSQL database setup
- [ ] Stripe account creation
- [ ] File storage service selection
- [ ] Domain name
- [ ] Email service (SendGrid/Postmark)

### Optional Enhancements:
- [ ] Video processing service
- [ ] CDN setup
- [ ] Custom domain SSL
- [ ] Email tracking analytics

---

## Success Metrics

### Technical:
- [ ] All builds pass without errors
- [ ] Test coverage > 70%
- [ ] Page load time < 2 seconds
- [ ] Lighthouse score > 90

### Business:
- [ ] User can create space in < 2 minutes
- [ ] Testimonial submission rate > 60%
- [ ] Credit purchase conversion > 10%
- [ ] Wall widget embed rate > 40%

---

This roadmap will be updated as development progresses. Check back regularly for status updates.
