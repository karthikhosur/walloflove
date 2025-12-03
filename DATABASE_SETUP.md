# Database Setup Instructions

## Quick Setup (Automated)

Run this single command with your PostgreSQL password:

```bash
PGPASSWORD=your_password ./setup-database.sh
```

This will:
1. Create the `wall-of-love-db` database
2. Update your `.env` file
3. Generate Prisma client
4. Push the schema to the database

---

## Manual Setup (Step-by-Step)

### Step 1: Create the Database

```bash
# Replace 'your_password' with your actual PostgreSQL password
psql -h mail.mailbirdie.com -p 5432 -U postgres -d mailbirdie \
  -c "CREATE DATABASE \"wall-of-love-db\";"
```

Or you can connect interactively:

```bash
psql -h mail.mailbirdie.com -p 5432 -U postgres -d mailbirdie
```

Then run:

```sql
CREATE DATABASE "wall-of-love-db";
\q
```

### Step 2: Update .env File

Open the `.env` file and replace `YOUR_PASSWORD_HERE` with your PostgreSQL password:

```env
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@mail.mailbirdie.com:5432/wall-of-love-db?schema=public"
```

### Step 3: Generate Prisma Client

```bash
npx prisma generate
```

### Step 4: Push Schema to Database

```bash
npx prisma db push
```

You should see output like:
```
Your database is now in sync with your Prisma schema. Done in 1.23s
✔ Generated Prisma Client
```

### Step 5: Verify Setup

Open Prisma Studio to view your database:

```bash
npx prisma studio
```

This will open http://localhost:5555 where you can see all your tables.

---

## Test the Application

1. **Create a Space**:
   - Visit: http://localhost:3001/spaces/new
   - Fill out the form
   - Click "Create Space"
   - You should be redirected to the submission form

2. **Check the Database**:
   ```bash
   npx prisma studio
   ```
   - Click on "Space" table
   - You should see your newly created space!

3. **Submit a Testimonial**:
   - Use the URL from the redirect (e.g., http://localhost:3001/your-slug/submit)
   - Fill out and submit a testimonial
   - Check "Testimonial" table in Prisma Studio

---

## Troubleshooting

### "Connection refused"
- Check that the host and port are correct
- Verify your network can reach mail.mailbirdie.com:5432

### "Authentication failed"
- Double-check your password in the .env file
- Make sure there are no extra spaces

### "Database already exists"
- This is fine! The database is already created
- Skip to Step 3 (Generate Prisma Client)

### "Prisma schema validation failed"
- Make sure you're in the project directory
- Run `npm install` to ensure all packages are installed

---

## Connection String Format

```
postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]?schema=public
```

Your connection string:
```
postgresql://postgres:YOUR_PASSWORD@mail.mailbirdie.com:5432/wall-of-love-db?schema=public
```

---

## What Gets Created

The following tables will be created in your database:

1. **User** - User accounts
2. **Space** - Testimonial collection spaces
3. **TeamMember** - Team collaboration
4. **Question** - Custom form questions
5. **Testimonial** - Submitted testimonials
6. **WallOfLove** - Widget configurations
7. **WallInclusion** - Selected testimonials for wall
8. **CreditTransaction** - Video credit purchases
9. **Notification** - User notifications
10. **SpaceAnalytics** - Usage metrics

---

## Next Steps After Setup

Once the database is set up:

1. ✅ Test space creation
2. ✅ Submit a test testimonial
3. ✅ View your wall at `/[slug]/wall`
4. 🔨 Continue building features (Questions Builder, Dashboard, etc.)

---

## Database Management Commands

```bash
# View database in browser
npx prisma studio

# Reset database (WARNING: Deletes all data!)
npx prisma db push --force-reset

# Generate Prisma client (after schema changes)
npx prisma generate

# Create a migration (for production)
npx prisma migrate dev --name init

# Check database connection
npx prisma db pull
```

---

## Support

If you encounter issues:

1. Check the error message carefully
2. Verify your `.env` file has the correct password
3. Make sure the database server is accessible
4. Try connecting with `psql` directly to test credentials

---

**Ready to start?** Run the automated script or follow the manual steps above!
