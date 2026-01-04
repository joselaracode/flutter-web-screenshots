# Flutter Web Screenshots

A reliable solution for capturing screenshots of Flutter web applications.

## The Problem

Flutter's built-in `takeScreenshot()` method for web integration tests is unreliable in Flutter 3.x:
- Times out or hangs indefinitely
- Causes Chrome tab crashes with `integration_test_driver_extended`
- Produces blank or corrupted images with golden tests

This project provides a working alternative using **Puppeteer** to capture real browser screenshots.

## Requirements

### System Requirements
- **Flutter SDK** 3.x or later
- **Node.js** 18+ (with npm)
- **Python 3** (for local web server)

### Verify Installation

```bash
flutter --version
node --version
python3 --version
```

## Quick Start

### 1. Install Dependencies

```bash
# Flutter dependencies
flutter pub get

# Node.js dependencies (Puppeteer)
npm install
```

### 2. Run Screenshots

```bash
./run_test.sh
```

Or directly:

```bash
node screenshot.js
```

Screenshots are saved to the `screenshots/` folder.

## How It Works

The `screenshot.js` script:

1. **Builds** the Flutter web app in release mode
2. **Serves** the built app locally using Python's http.server
3. **Launches** headless Chrome via Puppeteer
4. **Navigates** to the app and waits for Flutter to render
5. **Captures** screenshots at specified points
6. **Interacts** with the app (clicks, inputs, etc.)
7. **Captures** additional screenshots after interactions
8. **Saves** all screenshots as PNG files

## Customization

### Modify Screenshot Points

Edit `screenshot.js` to customize when and where screenshots are taken:

```javascript
// Wait for Flutter to render
await page.waitForSelector('flt-glass-pane', { timeout: 30000 });
await new Promise(resolve => setTimeout(resolve, 3000));

// Take screenshot
await page.screenshot({
  path: path.join(screenshotsDir, 'my_screenshot.png'),
  fullPage: false
});
```

### Change Viewport Size

```javascript
await page.setViewport({ width: 1920, height: 1080 });
```

### Interact with the App

Flutter web renders to a canvas, so interactions use coordinates:

```javascript
// Click at specific coordinates
await page.mouse.click(x, y);

// Or use keyboard
await page.keyboard.press('Enter');
```

### Multiple Pages/Routes

```javascript
// Navigate to different routes
await page.goto('http://localhost:8080/#/settings');
await new Promise(resolve => setTimeout(resolve, 2000));
await page.screenshot({ path: 'screenshots/settings.png' });
```

## CI/CD Integration

### GitHub Actions

The included workflow (`.github/workflows/web_screenshots.yml`) runs automatically on push/PR:

```yaml
name: Flutter Web Screenshots

on:
  push:
    branches: [main, master]
  pull_request:
  workflow_dispatch:

jobs:
  screenshots:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
          channel: 'stable'

      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - run: flutter pub get
      - run: npm install
      - run: node screenshot.js

      - uses: actions/upload-artifact@v4
        with:
          name: web-screenshots
          path: screenshots/
```

Screenshots are uploaded as artifacts and can be downloaded from the Actions tab.

## Troubleshooting

### "Flutter not found"
Ensure Flutter is in your PATH:
```bash
export PATH="$PATH:/path/to/flutter/bin"
```

### "Cannot find module 'puppeteer'"
Install Node dependencies:
```bash
npm install
```

### Screenshots are blank
Increase the wait time after page load:
```javascript
await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
```

### Clicks not registering
Flutter web uses a canvas. Verify coordinates match your viewport:
```javascript
// Debug: log click position
console.log('Clicking at:', x, y);
await page.mouse.click(x, y);
```

### Port 8080 already in use
Change the port in `screenshot.js`:
```javascript
const server = spawn('python3', ['-m', 'http.server', '9000'], ...);
// ...
await page.goto('http://localhost:9000', ...);
```

## Project Structure

```
├── lib/
│   └── main.dart           # Flutter app entry point
├── screenshots/            # Generated screenshots (git-ignored)
├── .github/
│   └── workflows/
│       └── web_screenshots.yml  # CI workflow
├── screenshot.js           # Puppeteer screenshot script
├── run_test.sh            # Convenience runner script
├── package.json           # Node.js dependencies
└── pubspec.yaml           # Flutter dependencies
```

## Why Not Use Flutter's Built-in Methods?

| Method | Issue in Flutter 3.x |
|--------|---------------------|
| `binding.takeScreenshot()` | Hangs indefinitely on web |
| `integration_test_driver_extended` | Causes Chrome tab crashes |
| Golden tests (`matchesGoldenFile`) | Produces black boxes, identical files |
| `flutter drive` with `--profile` | WebDriver session failures |

Puppeteer bypasses all these issues by capturing the actual browser rendering.

## License

MIT
