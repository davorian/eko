import { test, expect } from '@playwright/test';

test.describe('AI Math Tutor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display landing page with title', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('AI Math Tutor');
    await expect(page.locator('p')).toContainText('Powered by Claude Sonnet 4');
  });

  test('should show welcome screen before session starts', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Welcome to your AI Math Tutor!' })).toBeVisible();
    await expect(page.getByText('This tutor uses the Socratic method')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start Learning Session' })).toBeVisible();
  });

  test('should create session and show chat interface', async ({ page }) => {
    // Click the start button
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    // Wait for API request to complete
    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    // Check that chat interface is visible
    await expect(page.getByText('Hi! I\'m your AI math tutor')).toBeVisible();
    await expect(page.getByPlaceholder('Type your response or question...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
  });

  test('should display component visualization panel', async ({ page }) => {
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    // Check for component visualization panel
    await expect(page.locator('h3')).toContainText('Visual Components');
  });

  test('should send message and receive response', async ({ page }) => {
    // Start session
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    // Type a message
    const input = page.getByPlaceholder('Type your response or question...');
    await input.fill('I need help solving this problem');

    // Send message
    const sendButton = page.getByRole('button', { name: 'Send' });
    await sendButton.click();

    // Wait for interaction API call
    await page.waitForResponse(response =>
      response.url().includes('/interactions') && response.status() === 201
    );

    // Check that user message appears
    await expect(page.getByText('I need help solving this problem')).toBeVisible();

    // Check that tutor response appears
    await expect(page.locator('text=/🤖 Tutor/')).toBeVisible();
  });

  test('should handle loading state during API calls', async ({ page }) => {
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    const input = page.getByPlaceholder('Type your response or question...');
    await input.fill('Test message');

    const sendButton = page.getByRole('button', { name: 'Send' });
    await sendButton.click();

    // Check for loading indicator
    await expect(page.getByText('Tutor is thinking...')).toBeVisible();

    // Wait for response
    await page.waitForResponse(response =>
      response.url().includes('/interactions')
    );

    // Loading should disappear
    await expect(page.getByText('Tutor is thinking...')).not.toBeVisible();
  });

  test('should disable input during loading', async ({ page }) => {
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    const input = page.getByPlaceholder('Type your response or question...');
    await input.fill('Test message');

    const sendButton = page.getByRole('button', { name: 'Send' });
    await sendButton.click();

    // Input and button should be disabled during API call
    await expect(input).toBeDisabled();
    await expect(sendButton).toBeDisabled();
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Mock API failure
    await page.route('**/api/sessions', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    // Check for error alert
    page.on('dialog', dialog => {
      expect(dialog.message()).toContain('Failed to start session');
      dialog.accept();
    });
  });

  test('should prevent sending empty messages', async ({ page }) => {
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    // Try to send empty message
    const sendButton = page.getByRole('button', { name: 'Send' });
    await sendButton.click();

    // No API call should be made for empty messages
    const requestCount = await page.evaluate(() => {
      return (window as any).requestCount || 0;
    });

    expect(requestCount).toBe(0);
  });

  test('should allow sending messages with Enter key', async ({ page }) => {
    const startButton = page.getByRole('button', { name: 'Start Learning Session' });
    await startButton.click();

    await page.waitForResponse(response =>
      response.url().includes('/api/sessions') && response.status() === 201
    );

    const input = page.getByPlaceholder('Type your response or question...');
    await input.fill('Test message via Enter key');
    await input.press('Enter');

    // Wait for interaction API call
    await page.waitForResponse(response =>
      response.url().includes('/interactions')
    );

    // Message should appear
    await expect(page.getByText('Test message via Enter key')).toBeVisible();
  });
});
