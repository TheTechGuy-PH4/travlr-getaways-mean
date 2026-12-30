'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const capture = process.env.CAPTURE_DOCS === '1';
async function screenshot(page, name) {
  if (!capture) return;
  const directory = path.resolve(__dirname, '../../docs/screenshots'); fs.mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: path.join(directory, name + '.png'), fullPage: true });
}
async function login(page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email address').fill('admin@example.test');
  await page.getByLabel('Password', { exact: true }).fill('Browser fixture password 2026!');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Manage your getaways.' })).toBeVisible();
}
test('public catalog, search and detail views use the seeded database', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Find your next/ })).toBeVisible();
  await expect(page.locator('.trip-card')).toHaveCount(3);
  await screenshot(page, 'public-home');
  await page.goto('/travel'); await expect(page.locator('.trip-card')).toHaveCount(3);
  await screenshot(page, 'public-catalog');
  await page.getByLabel('Search trips or resorts').fill('Gale'); await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('.trip-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'View trip' }).click();
  await expect(page.getByRole('heading', { name: 'Gale Reef', exact: true })).toBeVisible();
  await expect(page.getByText('GALR210214', { exact: true })).toBeVisible();
  await screenshot(page, 'public-trip');
  expect(errors).toEqual([]);
});
test('administrator signs in and creates, edits and deletes an actual trip record', async ({ page, request }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await login(page); await expect(page.locator('.admin-card')).toHaveCount(3);
  await screenshot(page, 'admin-catalog');
  expect(await page.evaluate(() => localStorage.getItem('travlr-token'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('travlr-token'))).toBeNull();
  await page.getByRole('link', { name: '+ Add trip', exact: true }).click();
  await page.getByLabel('Trip code', { exact: true }).fill('BROWSER2027');
  await page.getByLabel('Trip name').fill('Browser Coast');
  await page.getByLabel('Duration').fill('3 nights / 4 days');
  await page.getByLabel('Sample departure').fill('2027-06-15');
  await page.getByLabel('Resort', { exact: true }).fill('Sample Cove');
  await page.getByLabel('Sample price per person (USD)').fill('640.50');
  await page.getByLabel('Description', { exact: true }).fill('A browser-tested demonstration itinerary.');
  await screenshot(page, 'admin-editor');
  await page.getByRole('button', { name: 'Save trip', exact: true }).click();
  await expect(page.locator('.admin-card')).toHaveCount(4);
  expect((await request.get('/api/trips/BROWSER2027')).status()).toBe(200);
  await page.getByRole('link', { name: 'Edit Browser Coast', exact: true }).click();
  await expect(page.getByLabel('Trip name')).toHaveValue('Browser Coast');
  await page.getByLabel('Trip name').fill('Updated Browser Coast');
  await page.getByRole('button', { name: 'Save trip', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Updated Browser Coast', exact: true })).toBeVisible();
  const response = await request.get('/api/trips/BROWSER2027'); expect((await response.json()).name).toBe('Updated Browser Coast');
  await page.getByRole('button', { name: 'Delete Updated Browser Coast', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm deletion', exact: true }).click();
  await expect(page.locator('.admin-card')).toHaveCount(3);
  expect((await request.get('/api/trips/BROWSER2027')).status()).toBe(404);
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  expect(errors).toEqual([]);
});
test('deep links require login and a page reload clears the in-memory session', async ({ page }) => {
  await page.goto('/admin/trips/new'); await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await login(page); await page.reload(); await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
});
test('traveler accounts cannot enter the administrator workspace', async ({ page, request }) => {
  const response = await request.post('/api/register', { data: { name: 'Browser traveler', email: 'browser-traveler@example.test', password: 'Browser traveler fixture 2026!' } });
  expect(response.status()).toBe(201);
  await page.goto('/admin/login'); await page.getByLabel('Email address').fill('browser-traveler@example.test'); await page.getByLabel('Password', { exact: true }).fill('Browser traveler fixture 2026!'); await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('does not have administrator access');
});
test('mobile public and administrator views fit without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/travel'); await expect(page.locator('.trip-card')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await screenshot(page, 'mobile-catalog');
  await login(page); await expect(page.locator('.admin-card')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await screenshot(page, 'mobile-admin');
});
