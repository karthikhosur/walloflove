# Wall of Love

A modern testimonial collection and display platform built with Next.js, shadcn/ui, and Prisma.

## Features

- **Easy Testimonial Collection**: Create custom forms to collect text and video testimonials
- **Space Management**: Create multiple spaces for different products/services
- **Beautiful Display**: Showcase testimonials on a customizable Wall of Love
- **Star Ratings**: Optional star rating collection
- **Responsive Design**: Mobile-friendly light theme using shadcn/ui components
- **Database-Backed**: PostgreSQL database with Prisma ORM

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI Components**: shadcn/ui (light theme)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone and navigate to the project**:
   ```bash
   cd wall-of-love
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up your database**:

   Update the `.env` file with your PostgreSQL credentials:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

4. **Run Prisma migrations**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Schema

The application uses the following main models:

- **User**: User accounts
- **Space**: Projects/products collecting testimonials
- **Testimonial**: Submitted testimonials
- **Question**: Custom questions for testimonial forms
- **WallOfLove**: Configuration for displaying testimonials
- **WallInclusion**: Testimonials included in wall of love

## Project Structure

```
wall-of-love/
├── app/
│   ├── api/              # API routes
│   ├── [spaceId]/        # Dynamic routes for spaces
│   │   ├── submit/       # Testimonial submission form
│   │   └── wall/         # Wall of Love display
│   ├── demo/             # Demo page
│   ├── spaces/           # Space management
│   └── page.tsx          # Homepage
├── components/
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── prisma.ts         # Prisma client
│   └── utils.ts          # Utility functions
├── prisma/
│   └── schema.prisma     # Database schema
└── public/               # Static assets
```

## Usage

### Creating a Space

1. Click "Create Space" from the homepage
2. Fill in your product/service details
3. Customize the form settings
4. Get a unique shareable link

### Collecting Testimonials

1. Share the submission link: `/{spaceId}/submit`
2. Customers fill out the form
3. Testimonials are stored in the database
4. Review and approve testimonials

### Displaying Testimonials

1. Access your Wall of Love: `/{spaceId}/wall`
2. Only approved testimonials with permission are shown
3. Customize the display settings
4. Embed on your website

## API Routes

- `POST /api/spaces` - Create a new space
- `GET /api/spaces` - Get all spaces
- `POST /api/spaces/[spaceId]/testimonials` - Submit a testimonial
- `GET /api/spaces/[spaceId]/testimonials` - Get testimonials for a space
- `GET /api/spaces/[spaceId]/wall` - Get testimonials for wall display

## Database Setup

When you're ready to connect your actual PostgreSQL database:

1. Update the `DATABASE_URL` in `.env` with your credentials
2. Run migrations:
   ```bash
   npx prisma db push
   ```
3. (Optional) Seed the database with sample data

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run Prisma Studio (database GUI)
npx prisma studio
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add your `DATABASE_URL` environment variable
4. Deploy

### Other Platforms

Make sure to:
- Set the `DATABASE_URL` environment variable
- Run `npx prisma generate` during build
- Set `NEXT_PUBLIC_APP_URL` to your domain

## Future Enhancements

- User authentication (NextAuth.js)
- Video testimonial uploads
- Email notifications
- Advanced testimonial filtering
- Export testimonials (CSV, PDF)
- Social media sharing
- Analytics dashboard
- Custom branding per space
- Webhook integrations

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues or questions, please open an issue on GitHub.
