# Wall of Love - Quick Setup Guide

## Overview

Wall of Love is a testimonial collection and display platform. This guide will help you get started quickly.

## Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- PostgreSQL database (local or hosted)
- Basic knowledge of terminal commands

## Quick Start (5 minutes)

### Step 1: Database Setup

You need a PostgreSQL database. Choose one option:

**Option A: Local PostgreSQL**
```bash
# Install PostgreSQL (macOS with Homebrew)
brew install postgresql
brew services start postgresql

# Create database
createdb wall_of_love
```

**Option B: Hosted Database (Recommended)**
- Supabase: https://supabase.com (Free tier)
- Neon: https://neon.tech (Free tier)
- Railway: https://railway.app
- Vercel Postgres: https://vercel.com/storage/postgres

### Step 2: Configure Environment

1. Open the `.env` file in the project root
2. Replace the `DATABASE_URL` with your database credentials:

```env
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://your_user:your_password@localhost:5432/wall_of_love?schema=public"
```

### Step 3: Initialize Database

Run these commands from the project directory:

```bash
# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma db push

# (Optional) Open Prisma Studio to view your database
npx prisma studio
```

### Step 4: Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000 to see your application!

## Application Flow

1. **Homepage** (`/`) - Landing page with overview
2. **Create Space** (`/spaces/new`) - Set up a new testimonial collection space
3. **Submit Form** (`/{spaceId}/submit`) - Customer-facing testimonial submission form
4. **Wall of Love** (`/{spaceId}/wall`) - Public display of approved testimonials
5. **Demo** (`/demo`) - See example testimonials

## Testing the Application

### Create Your First Space

1. Go to http://localhost:3000
2. Click "Create Space"
3. Fill in the form:
   - Space Name: "My Product"
   - Header Title: "Share Your Feedback"
   - Custom Message: "We'd love to hear from you!"
4. Click "Create Space"

### Submit a Test Testimonial

1. After creating a space, you'll be redirected to the submission form
2. Fill out the form with test data
3. Submit the testimonial

### View Your Wall of Love

1. Navigate to `http://localhost:3000/{spaceId}/wall`
2. You should see your submitted testimonial displayed

## Database Structure

The application uses these main tables:

- **User** - User accounts (demo user auto-created)
- **Space** - Your products/services collecting testimonials
- **Testimonial** - Submitted customer testimonials
- **WallOfLove** - Configuration for displaying testimonials
- **Question** - Custom questions for forms (future feature)
- **WallInclusion** - Testimonials selected for display

## Common Issues

### Database Connection Error

**Problem**: Can't connect to database

**Solution**:
- Verify PostgreSQL is running: `brew services list` (macOS)
- Check your DATABASE_URL is correct
- Ensure database exists: `psql -l`

### Prisma Client Error

**Problem**: "@prisma/client did not initialize yet"

**Solution**:
```bash
npx prisma generate
```

### Port Already in Use

**Problem**: Port 3000 is already in use

**Solution**:
```bash
# Use a different port
npm run dev -- -p 3001
```

## Next Steps

### Connect Your Production Database

1. Sign up for a hosted PostgreSQL service (Supabase recommended)
2. Copy your production database URL
3. Update `.env` with the new URL
4. Run `npx prisma db push`

### Customize Your Application

- Edit colors in `app/globals.css`
- Modify components in `components/ui/`
- Add custom questions in the Space model
- Implement user authentication (NextAuth.js)

### Deploy to Production

**Vercel (Easiest)**:
1. Push code to GitHub
2. Import project in Vercel
3. Add `DATABASE_URL` environment variable
4. Deploy!

**Other Platforms**:
- Netlify
- Railway
- Render
- DigitalOcean App Platform

## Features Implemented

- ✅ Space creation and management
- ✅ Testimonial submission form with star ratings
- ✅ Wall of Love display
- ✅ Light theme design (shadcn/ui)
- ✅ Responsive layout
- ✅ PostgreSQL database with Prisma
- ✅ TypeScript type safety
- ✅ Demo page

## Future Enhancements

Consider adding:
- User authentication and authorization
- Dashboard to manage testimonials
- Video testimonial support
- Email notifications
- Export functionality
- Custom branding per space
- Analytics and insights
- Social media sharing
- Embed widgets for websites

## Getting Help

- Read the main README.md for detailed documentation
- Check Prisma docs: https://www.prisma.io/docs
- Check Next.js docs: https://nextjs.org/docs
- Check shadcn/ui docs: https://ui.shadcn.com

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Generate Prisma client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio

# Format code
npx prettier --write .

# Lint code
npm run lint
```

## Important Notes

- **Database Credentials**: The `.env` file contains your database credentials. Never commit this file to version control (it's already in `.gitignore`)
- **Demo User**: The application creates a demo user automatically for testing
- **Permission**: Testimonials require permission checkbox to appear on Wall of Love
- **Light Theme**: The app uses light theme by default as specified in requirements

## Support

For issues or questions:
1. Check this guide and README.md
2. Review the code comments
3. Open an issue on GitHub

Happy building!
