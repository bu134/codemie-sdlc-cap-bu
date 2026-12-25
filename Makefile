# =============================================================================
# Makefile — Todo List Web Application
# JIRA: EPMCDMETST-83876, EPMCDMETST-83882
#
# Usage:
#   make install    Install npm dependencies
#   make build      Run the full build script (build.sh)
#   make init-db    Initialise / seed the SQLite database
#   make validate   Validate dependencies and required files
#   make start      Start the production server (node server.js)
#   make dev        Start the dev server with live-reload (nodemon)
#   make test       Run the Jest test suite
#   make clean      Remove node_modules/ and dist/
# =============================================================================

.PHONY: install build init-db validate start dev test clean

# Default target — show help
.DEFAULT_GOAL := help

help:
	@echo ""
	@echo "  Todo App — Available Make Targets"
	@echo "  =================================="
	@echo ""
	@echo "  make install    Install npm dependencies"
	@echo "  make build      Run scripts/build.sh (full build)"
	@echo "  make init-db    Initialise SQLite DB and seed sample data"
	@echo "  make validate   Validate dependencies and required files"
	@echo "  make start      Start server on port 3000 (node server.js)"
	@echo "  make dev        Start dev server with nodemon (live-reload)"
	@echo "  make test       Run Jest test suite"
	@echo "  make clean      Remove node_modules/ and dist/"
	@echo ""

## Install npm dependencies
install:
	@echo "Installing dependencies..."
	npm install
	@echo "Done."

## Run the full build script
build:
	@echo "Running build script..."
	bash scripts/build.sh

## Initialise the SQLite database and seed sample data
init-db:
	@echo "Initialising database..."
	node scripts/init-db.js

## Validate dependencies and required files
validate:
	@echo "Running validation..."
	node scripts/validate.js

## Start the production server
start:
	@echo "Starting server on port 3000..."
	node server.js

## Start the dev server with nodemon (live-reload)
dev:
	@echo "Starting dev server with nodemon..."
	npx nodemon server.js

## Run Jest test suite
test:
	@echo "Running tests..."
	npx jest

## Remove node_modules/ and dist/
clean:
	@echo "Cleaning build artifacts..."
	@rm -rf node_modules dist
	@echo "Removed node_modules/ and dist/"
