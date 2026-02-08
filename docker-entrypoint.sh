#!/bin/sh
set -e

echo "========================================"
echo "Music Prompt Studio - Starting..."
echo "========================================"

# Wait for database to be ready
echo "Waiting for database connection..."
until node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.\$connect().then(() => { console.log('Database connected!'); process.exit(0); }).catch(() => process.exit(1));
" 2>/dev/null; do
  echo "Database not ready, retrying in 2 seconds..."
  sleep 2
done

# Check if database needs seeding
echo "Checking database state..."
NEEDS_SEED=$(node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.user.count().then(c => {
  console.log(c === 0 ? 'true' : 'false');
  process.exit(0);
}).catch(() => {
  console.log('migrate');
  process.exit(0);
});
" 2>/dev/null || echo "migrate")

if [ "$NEEDS_SEED" = "migrate" ]; then
  echo "Running database migrations..."
  npx prisma db push --skip-generate
  echo "Seeding database with initial data..."
  npx prisma db seed
elif [ "$NEEDS_SEED" = "true" ]; then
  echo "Seeding database with initial data..."
  npx prisma db seed
else
  echo "Database already initialized, skipping seed."
fi

echo "========================================"
echo "Starting Next.js server..."
echo "========================================"

exec node server.js
