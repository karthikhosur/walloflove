# Wall of Love - Quick Start

## 🚀 5-Minute Setup

### Option 1: Automated (Recommended)

```bash
# Run this with your PostgreSQL password:
PGPASSWORD=your_password ./setup-database.sh
```

**Done!** Skip to "Test Your App" below.

---

### Option 2: Manual

```bash
# 1. Create database
psql -h mail.mailbirdie.com -p 5432 -U postgres -d mailbirdie \
  -c "CREATE DATABASE \"wall-of-love-db\";"

# 2. Update .env file - replace YOUR_PASSWORD_HERE with actual password
# (Open .env in editor)

# 3. Generate Prisma client
npx prisma generate

# 4. Push schema to database
npx prisma db push
```

---

## ✅ Test Your App

### 1. Create a Space
Visit: **http://localhost:3001/spaces/new**

Fill out:
- Space name: "My Product"
- Choose a slug: "my-product"
- Pick a color
- Configure settings

Click **"Create Space"**

### 2. Submit a Testimonial
You'll be redirected to: **http://localhost:3001/my-product/submit**

Fill out:
- Rating: ⭐⭐⭐⭐⭐
- Your experience
- Your name
- Email
- ✓ Permission checkbox

Click **"Submit Testimonial"**

### 3. View Your Wall
Visit: **http://localhost:3001/my-product/wall**

See your testimonial displayed beautifully!

### 4. Check Database
```bash
npx prisma studio
```

Opens http://localhost:5555 - Browse your data!

---

## 📦 What's Working

✅ Enhanced space creation (tabs, colors, settings)
✅ Testimonial submission
✅ Wall of Love display
✅ Database storage
✅ Auto-slug generation
✅ Spam protection
✅ Star ratings

---

## 🛠️ Next Features to Build

1. **Questions Builder** - Custom form questions
2. **Dashboard** - Manage testimonials
3. **Video Recording** - Video testimonials
4. **Credits System** - Payment integration
5. **Widget Builder** - Embed code generator

See `IMPLEMENTATION_ROADMAP.md` for full plan.

---

## 📚 Documentation

- `DATABASE_SETUP.md` - Detailed database instructions
- `PROGRESS.md` - What's completed
- `IMPLEMENTATION_ROADMAP.md` - Full feature plan
- `README.md` - Complete documentation

---

## 🆘 Common Issues

**"Connection refused"**
```bash
# Test connection:
psql -h mail.mailbirdie.com -p 5432 -U postgres -d mailbirdie
```

**"Password authentication failed"**
- Check your `.env` file has correct password
- No extra spaces or quotes

**"Database already exists"**
- This is OK! Just run:
  ```bash
  npx prisma generate
  npx prisma db push
  ```

**Changes not showing?**
- Restart dev server:
  ```bash
  # Stop with Ctrl+C, then:
  npm run dev
  ```

---

## 🎯 Your Connection Details

**Host**: mail.mailbirdie.com
**Port**: 5432
**User**: postgres
**Database**: wall-of-love-db

**Connection String**:
```
postgresql://postgres:PASSWORD@mail.mailbirdie.com:5432/wall-of-love-db?schema=public
```

---

## ⚡ Quick Commands

```bash
# Start dev server
npm run dev

# View database
npx prisma studio

# Update schema
npx prisma db push

# Generate types
npx prisma generate

# Build for production
npm run build
```

---

**Status**: ✅ Phase 1 Complete - Ready to use!
**App URL**: http://localhost:3001
**Next**: Build Questions Builder or Dashboard

🎉 **Happy Building!**
