#!/bin/bash
set -e

echo "========================================="
echo " Todo App — Local Deployment Script"
echo "========================================="

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is not installed. Please install Node.js >= 16."
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
  echo "ERROR: Node.js >= 16 required. Found: $(node -v)"
  exit 1
fi
echo "✓ Node.js $(node -v) detected"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install
echo "✓ Dependencies installed"

# Initialise database
echo ""
echo "Initialising SQLite database..."
node scripts/init-db.js
echo "✓ Database initialised"

# Validate build
echo ""
echo "Validating build..."
node scripts/validate.js
echo "✓ Validation passed"

# Start server
echo ""
echo "========================================="
echo " Starting Todo App on http://localhost:3000"
echo "========================================="
node server.js
