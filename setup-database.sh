#!/bin/bash

# Wall of Love - Database Setup Script
# This script creates the wall-of-love-db database and sets up the schema

echo "🚀 Wall of Love - Database Setup"
echo "=================================="
echo ""

# Check if password is provided
if [ -z "$PGPASSWORD" ]; then
    echo "⚠️  Please provide the PostgreSQL password"
    echo ""
    echo "Usage:"
    echo "  PGPASSWORD=your_password ./setup-database.sh"
    echo ""
    echo "Or export it first:"
    echo "  export PGPASSWORD=your_password"
    echo "  ./setup-database.sh"
    exit 1
fi

# Database connection details
HOST="mail.mailbirdie.com"
PORT="5432"
USER="postgres"
EXISTING_DB="mailbirdie"
NEW_DB="wall-of-love-db"

echo "📝 Configuration:"
echo "   Host: $HOST"
echo "   Port: $PORT"
echo "   User: $USER"
echo "   New Database: $NEW_DB"
echo ""

# Step 1: Create the database
echo "📦 Step 1: Creating database '$NEW_DB'..."
psql -h $HOST -p $PORT -U $USER -d $EXISTING_DB -c "CREATE DATABASE \"$NEW_DB\";" 2>&1 | grep -v "already exists" || echo "   ✓ Database already exists"
echo ""

# Step 2: Update .env file
echo "📝 Step 2: Updating .env file..."
sed -i.bak "s/YOUR_PASSWORD_HERE/$PGPASSWORD/g" .env
echo "   ✓ .env file updated"
echo ""

# Step 3: Generate Prisma client
echo "🔧 Step 3: Generating Prisma client..."
npx prisma generate
echo ""

# Step 4: Push schema to database
echo "🗄️  Step 4: Pushing schema to database..."
npx prisma db push --accept-data-loss
echo ""

# Step 5: Open Prisma Studio (optional)
echo "✅ Setup complete!"
echo ""
echo "🎉 Database is ready!"
echo ""
echo "Next steps:"
echo "  1. Visit http://localhost:3001/spaces/new"
echo "  2. Create your first space"
echo "  3. Start collecting testimonials!"
echo ""
echo "Optional: Open Prisma Studio to view your database:"
echo "  npx prisma studio"
echo ""
