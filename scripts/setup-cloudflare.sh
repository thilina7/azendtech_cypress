#!/bin/bash
# Setup script: Opens Chrome with the same persistent profile that Cypress uses.
# Manually pass the Cloudflare challenge, then close the browser.
# The clearance cookies will be saved in .browser-data/ and reused by Cypress.

USER_DATA_DIR="$(pwd)/.browser-data"
mkdir -p "$USER_DATA_DIR"

# Remove stale lock file
rm -f "$USER_DATA_DIR/SingletonLock"

echo "Opening Chrome with persistent profile..."
echo "Pass the Cloudflare challenge manually, then close the browser."
echo ""

# Try common Chrome paths on macOS
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

if [ ! -f "$CHROME_PATH" ]; then
  echo "Chrome not found at $CHROME_PATH"
  echo "Please install Google Chrome or update the path in this script."
  exit 1
fi

"$CHROME_PATH" \
  --user-data-dir="$USER_DATA_DIR" \
  --disable-blink-features=AutomationControlled \
  --disable-features=IsolateOrigins,site-per-process \
  --no-default-browser-check \
  "https://magento2-demo.magebit.com"
