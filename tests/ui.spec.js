// Import Playwright test functions
import { test, expect, request } from '@playwright/test';
// Define the test case
test('TC-UI-001 — User is able to book a room with valid data', async ({ page }) => {
  // Open the main website
  await page.goto('https://automationintesting.online/');
  // Scroll to the booking section
  await page.locator('a[href="#booking"]').click();

  // USER DATA
  // Define user's first name
  const firstName = 'Vladyslav';
  // Define user's last name
  const lastName = 'Hartman';
  // Generate a unique email to avoid duplicate booking issues
  const email = `vladyslav.gartman+${Date.now()}@gmail.com`;
  // Define user's phone number
  const phone = '+380686569961';

  // DATE PREPARATION 
  // Create check-in date (today + 60 days)
  const checkInDate = new Date();
  checkInDate.setDate(checkInDate.getDate() + 60);
  // Create check-out date (one day after check-in)
  const checkOutDate = new Date();
  checkOutDate.setDate(checkOutDate.getDate() + 61);
  // Format check-in date to DD/MM/YYYY
  const checkIn =
    String(checkInDate.getDate()).padStart(2, '0') + '/' +
    String(checkInDate.getMonth() + 1).padStart(2, '0') + '/' +
    checkInDate.getFullYear();
  // Format check-out date to DD/MM/YYYY
  const checkOut =
    String(checkOutDate.getDate()).padStart(2, '0') + '/' +
    String(checkOutDate.getMonth() + 1).padStart(2, '0') + '/' +
    checkOutDate.getFullYear();
  // Fill check-in date field
  await page.locator('#booking input').first().fill(checkIn);
  // Fill check-out date field
  await page.locator('#booking input').nth(1).fill(checkOut);
  // Click "Check Availability" button
  await page.getByRole('button', { name: 'Check Availability' }).click();
  // Wait until available rooms are displayed
  await page.waitForSelector('#rooms a[href^="/reservation/"]');
  // Click the first available room and wait for navigation
  await Promise.all([
    page.waitForURL(/\/reservation\//),
    page.locator('#rooms a[href^="/reservation/"]').first().click(),
  ]);
  // Verify that room details page is opened
  await expect(page.getByText('Book This Room')).toBeVisible();
  // Click the first "Reserve Now" button to open booking form
  await page.getByRole('button', { name: 'Reserve Now' }).first().click();
  // Fill in first name field
  await page.getByLabel('Firstname').fill(firstName);
  // Fill in last name field
  await page.getByLabel('Lastname').fill(lastName);
  // Fill in email field
  await page.getByLabel('Email').fill(email);
  // Fill in phone field
  await page.getByLabel('Phone').fill(phone);
  // Click the submit button inside the booking form
  await page.locator('form button:has-text("Reserve Now")').click();
  // Verify that booking confirmation message is displayed
  await expect(page.getByText('Booking Confirmed')).toBeVisible({ timeout: 30000 });
});

// Define the test case for invalid booking data
test('TC-UI-002 — User is not able to book a room with invalid data', async ({ page }) => {
  // Open the main website
  await page.goto('https://automationintesting.online/');
  // Scroll to the booking section
  await page.locator('a[href="#booking"]').click();

  // TEST DATA
  // Valid first name
  const firstName = 'Vladyslav';
  // Valid last name
  const lastName = 'Hartman';
  // Invalid email format (missing @ symbol)
  const email = 'vladyslav.gartmangmail.com';
  // Valid phone number
  const phone = '+380686569961';

  // Click "Check Availability" without changing dates
  await page.locator('#booking')
    .getByRole('button', { name: 'Check Availability' })
    .click();
  // Click the first available room
  await page.locator('#rooms a[href^="/reservation/"]').first().click();
  // Verify that room details page is opened
  await expect(page.getByText('Book This Room')).toBeVisible();
  // Click "Reserve Now" to open the booking form
  await page.getByRole('button', { name: 'reserve now' }).click();
  // Fill in the form fields using variables
  await page.getByLabel('Firstname').fill(firstName);
  await page.getByLabel('Lastname').fill(lastName);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Phone').fill(phone);
  // Submit the form
  await page.getByRole('button', { name: 'reserve now' }).click();
  // Verify validation error is displayed
  await expect(page.getByText('must be a well-formed email address')).toBeVisible();
  // Verify booking confirmation is NOT displayed
  await expect(page.getByText('Booking Confirmed')).not.toBeVisible();
});

test('TC-UI-003 — Previously booked dates are displayed as "Unavailable" in the booking calendar', async ({ page }) => {

  // Base URL
  const BASE_URL = 'https://automationintesting.online';

  // Earlier booked dates (default existing booking)
  const earlierCheckIn = '01/02/2026';
  const earlierCheckOut = '04/02/2026';

  // Locators
  const bookingLink = page.locator('a[href="#booking"]');
  const bookingInputs = page.locator('#booking input');
  const checkAvailabilityButton = page.getByRole('button', { name: 'Check Availability' });
  const roomCards = page.locator('#rooms .room-card');
  const singleBookNowButton = roomCards
    .filter({ hasText: 'Single' })
    .getByRole('link', { name: 'Book now' });
  const unavailableBlock = page.locator('.rbc-event-content[title="Unavailable"]').first();

  // Open main page
  await page.goto(BASE_URL);

  // Open booking section
  await bookingLink.click();

  // Enter earlier booked dates
  await bookingInputs.first().fill(earlierCheckIn);
  await bookingInputs.nth(1).fill(earlierCheckOut);

  // Click Check Availability
  await checkAvailabilityButton.click();

  // Wait rooms render
  await roomCards.first().waitFor();

  // Open Single room
  await singleBookNowButton.click();

  // Verify Unavailable is visible
  await expect(unavailableBlock).toBeVisible();
});