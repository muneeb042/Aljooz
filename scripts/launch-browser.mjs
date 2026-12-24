import { chromium } from '@playwright/test';

/**
 * Chromium for the check scripts. Uses Playwright's own copy
 * (`npx playwright install chromium`), or the one CHROMIUM_PATH points at on a
 * machine that cannot download it.
 */
export function launchBrowser() {
  const executablePath = process.env.CHROMIUM_PATH;
  return executablePath
    ? chromium.launch({ executablePath, args: ['--no-sandbox', '--headless=new', '--disable-gpu'] })
    : chromium.launch();
}
