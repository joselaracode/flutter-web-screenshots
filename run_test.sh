#!/bin/bash
# Flutter Web Screenshot Runner using Puppeteer

echo "=== Flutter Web Screenshot Runner ==="
echo "Started at: $(date)"
echo ""

# Run the Puppeteer screenshot script
node screenshot.js

EXIT_CODE=$?

echo ""
echo "Finished at: $(date)"
exit $EXIT_CODE
