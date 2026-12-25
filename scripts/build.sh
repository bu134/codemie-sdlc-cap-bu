#!/bin/bash

# =============================================================================
# build.sh — Build script for Todo List Web Application
# JIRA: EPMCDMETST-83876, EPMCDMETST-83882
# =============================================================================

set -e

echo "============================================="
echo "  Todo App — Build Script"
echo "============================================="

# -----------------------------------------------------------------------------
# 1. Check Node.js version (requires >= 16)
# -----------------------------------------------------------------------------
echo ""
echo "[1/5] Checking Node.js version..."

if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is not installed. Please install Node.js >= 16."
  exit 1
fi

NODE_VERSION=$(node -e "process.exit(parseInt(process.versions.node.split('.')[0]))" 2>/dev/null; echo $?)
NODE_MAJOR=$(node -e "console.log(parseInt(process.versions.node.split('.')[0]))")

if [ "$NODE_MAJOR" -lt 16 ]; then
  echo "ERROR: Node.js version $NODE_MAJOR detected. Version >= 16 is required."
  echo "       Current version: $(node --version)"
  exit 1
fi

echo "OK: Node.js $(node --version) detected (>= 16 required)."

# -----------------------------------------------------------------------------
# 2. Run npm install
# -----------------------------------------------------------------------------
echo ""
echo "[2/5] Installing dependencies via npm install..."

if ! npm install; then
  echo "ERROR: npm install failed. Check your package.json and network connection."
  exit 1
fi

echo "OK: Dependencies installed successfully."

# -----------------------------------------------------------------------------
# 3. Validate required files exist
# -----------------------------------------------------------------------------
echo ""
echo "[3/5] Validating required source files..."

REQUIRED_FILES=(
  "server.js"
  "db/database.js"
  "routes/todos.js"
  "public/index.html"
  "public/app.js"
  "public/style.css"
)

ALL_PRESENT=true

for FILE in "${REQUIRED_FILES[@]}"; do
  if [ -f "$FILE" ]; then
    echo "  FOUND:   $FILE"
  else
    echo "  MISSING: $FILE"
    ALL_PRESENT=false
  fi
done

if [ "$ALL_PRESENT" = false ]; then
  echo ""
  echo "ERROR: One or more required files are missing. Build aborted."
  exit 1
fi

echo "OK: All required files are present."

# -----------------------------------------------------------------------------
# 4. Create dist/ directory and copy files maintaining folder structure
# -----------------------------------------------------------------------------
echo ""
echo "[4/5] Creating dist/ directory and copying build artifacts..."

# Clean previous dist
if [ -d "dist" ]; then
  echo "  Removing existing dist/ directory..."
  rm -rf dist
fi

mkdir -p dist/db
mkdir -p dist/routes
mkdir -p dist/public
mkdir -p dist/scripts

# Copy core application files
cp server.js           dist/server.js
cp db/database.js      dist/db/database.js
cp routes/todos.js     dist/routes/todos.js
cp public/index.html   dist/public/index.html
cp public/app.js       dist/public/app.js
cp public/style.css    dist/public/style.css
cp package.json        dist/package.json

# Copy scripts
cp scripts/init-db.js  dist/scripts/init-db.js

# Copy .env if it exists, otherwise copy .env.example
if [ -f ".env" ]; then
  cp .env dist/.env
  echo "  Copied .env to dist/"
elif [ -f ".env.example" ]; then
  cp .env.example dist/.env
  echo "  Copied .env.example as dist/.env (no .env found)"
fi

echo "OK: Files copied to dist/ successfully."
echo ""
echo "  dist/"
echo "  ├── server.js"
echo "  ├── package.json"
echo "  ├── .env"
echo "  ├── db/"
echo "  │   └── database.js"
echo "  ├── routes/"
echo "  │   └── todos.js"
echo "  ├── public/"
echo "  │   ├── index.html"
echo "  │   ├── app.js"
echo "  │   └── style.css"
echo "  └── scripts/"
echo "      └── init-db.js"

# -----------------------------------------------------------------------------
# 5. Final success message
# -----------------------------------------------------------------------------
echo ""
echo "[5/5] Build complete!"
echo "============================================="
echo "  BUILD SUCCEEDED"
echo "============================================="
echo ""
echo "  To run the application:"
echo "    cd dist"
echo "    npm install"
echo "    node scripts/init-db.js   # initialise database"
echo "    node server.js            # start server on port 3000"
echo ""
echo "  Or from the project root:"
echo "    npm run init-db"
echo "    npm start"
echo ""
