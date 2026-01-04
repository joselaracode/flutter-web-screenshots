const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

async function main() {
  // Create screenshots directory
  const screenshotsDir = path.join(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  console.log('Building Flutter web app...');

  // Build the Flutter web app
  const build = spawn('flutter', ['build', 'web', '--release'], {
    cwd: __dirname,
    stdio: 'inherit'
  });

  await new Promise((resolve, reject) => {
    build.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Build failed with code ${code}`));
    });
  });

  console.log('Starting web server...');

  // Serve the built app
  const server = spawn('python3', ['-m', 'http.server', '8080'], {
    cwd: path.join(__dirname, 'build', 'web'),
    stdio: 'pipe'
  });

  // Wait for server to start
  await new Promise(resolve => setTimeout(resolve, 2000));

  console.log('Launching browser...');

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });

  try {
    console.log('Loading Flutter app...');
    await page.goto('http://localhost:8080', { waitUntil: 'networkidle0', timeout: 60000 });

    // Wait for Flutter to fully render
    await page.waitForSelector('flt-glass-pane', { timeout: 30000 });
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('Taking initial screenshot...');
    await page.screenshot({
      path: path.join(screenshotsDir, 'counter_initial.png'),
      fullPage: false
    });

    // Click the FAB button 3 times
    console.log('Clicking FAB button...');
    for (let i = 0; i < 3; i++) {
      // Flutter web renders to a canvas, so we need to click by coordinates
      // FAB is typically bottom-right
      await page.mouse.click(1220, 660);
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('Taking final screenshot...');
    await page.screenshot({
      path: path.join(screenshotsDir, 'counter_incremented.png'),
      fullPage: false
    });

    console.log('Screenshots saved to screenshots/');
    console.log('Done!');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch(console.error);
