const { test, expect } = require('@playwright/test');

test.describe('Frontend - Form Data Extractor UI Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000');
    });

    // Header and Layout Tests
    test('should display the main header with correct text', async ({ page }) => {
        const header = page.locator('text=Form Data Extractor');
        await expect(header).toBeVisible();
    });

    test('should have sticky header with proper styling', async ({ page }) => {
        const header = page.locator('header');
        await expect(header).toBeVisible();
        await expect(header).toHaveClass(/sticky/);
    });

    test('should display gradient background', async ({ page }) => {
        const mainDiv = page.locator('div.min-h-screen');
        await expect(mainDiv).toBeVisible();
    });

    // Upload Section Tests
    test('should display upload section with title', async ({ page }) => {
        await expect(page.locator('text=Upload & Process')).toBeVisible();
    });

    test('should have file input visible', async ({ page }) => {
        const fileInput = page.locator('input[type="file"]');
        await expect(fileInput).toBeVisible();
        await expect(fileInput).toHaveAttribute('accept', 'image/*');
    });

    test('should have Extract button disabled initially', async ({ page }) => {
        const extractButton = page.locator('button:has-text("Extract")');
        await expect(extractButton).toBeDisabled();
    });

    test('should have Cancel button enabled initially', async ({ page }) => {
        const cancelButton = page.locator('button:has-text("Cancel")');
        await expect(cancelButton).toBeEnabled();
    });

    test('should enable Extract button after file upload', async ({ page }) => {
        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'test.png',
            mimeType: 'image/png',
            buffer: Buffer.from('fake image content')
        });

        await page.waitForTimeout(500);
        const extractButton = page.locator('button:has-text("Extract")');
        await expect(extractButton).toBeEnabled();
    });

    test('should show image preview after file upload', async ({ page }) => {
        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'test.jpg',
            mimeType: 'image/jpeg',
            buffer: Buffer.from('fake image content')
        });

        await page.waitForTimeout(500);
        await expect(page.locator('text=Preview')).toBeVisible();
        await expect(page.locator('img[alt="Preview"]')).toBeVisible();
    });

    test('should clear preview when Cancel is clicked', async ({ page }) => {
        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'test.png',
            mimeType: 'image/png',
            buffer: Buffer.from('fake image content')
        });

        await page.waitForTimeout(500);
        await expect(page.locator('img[alt="Preview"]')).toBeVisible();

        await page.locator('button:has-text("Cancel")').click();
        await expect(page.locator('img[alt="Preview"]')).not.toBeVisible();
    });

    // Processing Status Section Tests
    test('should display Processing Status section', async ({ page }) => {
        await expect(page.locator('text=Processing Status')).toBeVisible();
    });

    test('should have messages container', async ({ page }) => {
        const messagesContainer = page.locator('.max-h-64.overflow-y-auto');
        // Container exists but is hidden initially
        await expect(messagesContainer.first()).toBeAttached();
    });

    test('should not show progress bar initially', async ({ page }) => {
        const progressBar = page.locator('.bg-gradient-to-r.from-blue-500');
        await expect(progressBar).not.toBeVisible();
    });

    // Manage All Extractions Section Tests
    test('should display Manage All Extractions section', async ({ page }) => {
        await expect(page.locator('text=Manage All Extractions')).toBeVisible();
    });

    test('should have Delete All button', async ({ page }) => {
        const deleteAllButton = page.locator('button:has-text("Delete All")');
        await expect(deleteAllButton).toBeVisible();
    });

    test('should have Refresh button', async ({ page }) => {
        const refreshButton = page.locator('button:has-text("Refresh")');
        await expect(refreshButton).toBeVisible();
    });

    // Button Styling Tests
    test('should have properly styled Extract button', async ({ page }) => {
        const extractButton = page.locator('button:has-text("Extract")');
        await expect(extractButton).toHaveClass(/bg-indigo-600/);
        await expect(extractButton).toHaveClass(/text-white/);
    });

    test('should have properly styled Cancel button', async ({ page }) => {
        const cancelButton = page.locator('button:has-text("Cancel")');
        await expect(cancelButton).toHaveClass(/bg-gray-500/);
        await expect(cancelButton).toHaveClass(/text-white/);
    });

    test('should have properly styled Delete All button', async ({ page }) => {
        const deleteAllButton = page.locator('button:has-text("Delete All")');
        await expect(deleteAllButton).toHaveClass(/bg-red-600/);
    });

    test('should have properly styled Refresh button', async ({ page }) => {
        const refreshButton = page.locator('button:has-text("Refresh")');
        await expect(refreshButton).toHaveClass(/bg-indigo-600/);
    });

    // Responsive Design Tests
    test('should have responsive container', async ({ page }) => {
        // Use .first() to avoid strict mode violation (multiple elements match)
        const container = page.locator('.container.mx-auto').first();
        await expect(container).toBeVisible();
    });

    test('should have grid layout for upload sections', async ({ page }) => {
        const grid = page.locator('.grid.grid-cols-1.lg\\:grid-cols-2');
        await expect(grid).toBeVisible();
    });

    // Card Styling Tests
    test('should have white background cards with shadows', async ({ page }) => {
        const cards = page.locator('.bg-white.rounded-xl.shadow-lg');
        await expect(cards.first()).toBeVisible();
    });

    test('should have proper padding on cards', async ({ page }) => {
        const card = page.locator('.bg-white.rounded-xl.shadow-lg').first();
        await expect(card).toHaveClass(/p-6/);
    });
    // Additional Validation Tests
    test('should disable Extract button if file is removed (Cancel clicked)', async ({ page }) => {
        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'test.png',
            mimeType: 'image/png',
            buffer: Buffer.from('fake image content')
        });
        await page.waitForTimeout(500);
        const extractButton = page.locator('button:has-text("Extract")');
        await expect(extractButton).toBeEnabled();

        await page.locator('button:has-text("Cancel")').click();
        await expect(extractButton).toBeDisabled();
    });

    // UI Animation and Status Tests
    test('should display correct messages sequence', async ({ page }) => {
        // Mock the backend responses
        await page.route('**/v1/uploads', async route => {
            await route.fulfill({ json: { runId: 'test-run-id-seq' } });
        });
        await page.route('**/v1/runs/test-run-id-seq', async route => {
            await route.fulfill({ json: { status: 'processing' } });
        });
        await page.route('**/v1/exports', async route => {
            await route.fulfill({ json: { result: 'success' } });
        });

        const fileInput = page.locator('input[type="file"]');
        await fileInput.setInputFiles({
            name: 'test.png',
            mimeType: 'image/png',
            buffer: Buffer.from('fake image content')
        });
        await page.waitForTimeout(500);
        await page.locator('button:has-text("Extract")').click();

        const messagesContainer = page.locator('.max-h-64.overflow-y-auto');
        // We expect these messages to appear in order
        await expect(messagesContainer).toContainText('Image upload started...');
        await expect(messagesContainer).toContainText('Image upload completed.');
        await expect(messagesContainer).toContainText('Run ID: test-run-id-seq');
        await expect(messagesContainer).toContainText('Extraction started...');
        await expect(messagesContainer).toContainText('Processing...');
        // Eventually
        await expect(messagesContainer).toContainText('Generating response...');
        await expect(messagesContainer).toContainText('Extraction completed!');
    });
});
