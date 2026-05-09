import { test, expect } from '@playwright/test';

test.describe('Canvas Component', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/room/test-room?lesson=lesson-1');
  });

  test('should render canvas element', async ({ page }) => {
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });

  test('should allow drawing on canvas', async ({ page }) => {
    const canvas = page.locator('canvas');
    
    // Start drawing
    await canvas.hover({ position: { x: 100, y: 100 } });
    await page.mouse.down();
    
    // Draw a line
    await page.mouse.move(200, 200);
    await page.mouse.up();
    
    // Check if line was drawn
    const lines = page.locator('line');
    await expect(lines).toHaveCount(1);
  });

  test('should clear canvas when clear button is clicked', async ({ page }) => {
    const canvas = page.locator('canvas');
    const clearButton = page.locator('button:has-text("Clear")');
    
    // Draw something first
    await canvas.hover({ position: { x: 100, y: 100 } });
    await page.mouse.down();
    await page.mouse.move(200, 200);
    await page.mouse.up();
    
    // Clear canvas
    await clearButton.click();
    
    // Check if canvas is empty
    const lines = page.locator('line');
    await expect(lines).toHaveCount(0);
  });

  test('should show room information', async ({ page }) => {
    const roomTitle = page.locator('h2:has-text("Room:")');
    const playersList = page.locator('text=Players:');
    
    await expect(roomTitle).toBeVisible();
    await expect(playersList).toBeVisible();
  });

  test('should display lesson steps', async ({ page }) => {
    const step1 = page.locator('text=Step 1: Draw basic shapes');
    const step2 = page.locator('text=Step 2: Add details');
    const step3 = page.locator('text=Step 3: Final touches');
    
    await expect(step1).toBeVisible();
    await expect(step2).toBeVisible();
    await expect(step3).toBeVisible();
  });

  test('should handle multiple strokes', async ({ page }) => {
    const canvas = page.locator('canvas');
    
    // Draw first stroke
    await canvas.hover({ position: { x: 50, y: 50 } });
    await page.mouse.down();
    await page.mouse.move(100, 100);
    await page.mouse.up();
    
    // Draw second stroke
    await canvas.hover({ position: { x: 150, y: 150 } });
    await page.mouse.down();
    await page.mouse.move(200, 200);
    await page.mouse.up();
    
    // Check if both strokes are visible
    const lines = page.locator('line');
    await expect(lines).toHaveCount(2);
  });
});


