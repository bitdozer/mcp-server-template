#!/bin/bash

# MCP Server Template - Test Setup Script
# Run this once from the project root to install dependencies and verify tests

set -e

echo "Setting up MCP Server Template testing infrastructure..."
echo ""

if [ ! -f "package.json" ]; then
    echo "Error: package.json not found. Run this script from the project root."
    exit 1
fi

echo "Installing dependencies..."
npm install

echo "Building project..."
npm run build

echo "Running integration tests..."
npm test

echo ""
echo "Setup complete!"
echo ""
echo "Available test commands:"
echo "  npm test                 - Build + run all tests"
echo "  npm run test:integration - Build + run integration tests only"
echo "  npm run test:watch       - Run tests in watch mode"
echo "  npm run test:coverage    - Generate coverage report"
echo ""
echo "See tests/README.md for more information."
