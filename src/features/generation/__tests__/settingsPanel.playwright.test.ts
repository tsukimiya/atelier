import { test, expect } from '@playwright/test'

test.describe('SettingsPanel tab switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Wait for the app to mount and render tabs
    await page.waitForSelector('[role="tablist"]')
  })

  test('should have Generation tab active by default', async ({ page }) => {
    // Tabs are rendered in order: Generation (0), LoRA (1), Presets (2)
    const tabs = page.getByRole('tab')
    await expect(tabs).toHaveCount(3)

    await expect(tabs.nth(0)).toHaveAttribute('data-state', 'active')
    await expect(tabs.nth(1)).toHaveAttribute('data-state', 'inactive')
    await expect(tabs.nth(2)).toHaveAttribute('data-state', 'inactive')
  })

  test('should switch between tabs correctly', async ({ page }) => {
    const tabs = page.getByRole('tab')

    // Click LoRA tab (index 1) -> should be active
    await tabs.nth(1).click()
    await expect(tabs.nth(1)).toHaveAttribute('data-state', 'active')
    await expect(tabs.nth(0)).toHaveAttribute('data-state', 'inactive')
    await expect(tabs.nth(2)).toHaveAttribute('data-state', 'inactive')

    // Click Presets tab (index 2) -> should be active
    await tabs.nth(2).click()
    await expect(tabs.nth(2)).toHaveAttribute('data-state', 'active')
    await expect(tabs.nth(0)).toHaveAttribute('data-state', 'inactive')
    await expect(tabs.nth(1)).toHaveAttribute('data-state', 'inactive')

    // Click Generation tab (index 0) -> should be active again
    await tabs.nth(0).click()
    await expect(tabs.nth(0)).toHaveAttribute('data-state', 'active')
    await expect(tabs.nth(1)).toHaveAttribute('data-state', 'inactive')
    await expect(tabs.nth(2)).toHaveAttribute('data-state', 'inactive')
  })

  test('should display LoraBrowser in LoRA tab', async ({ page }) => {
    // Click LoRA tab (index 1)
    await page.getByRole('tab').nth(1).click()

    // The LoRA tab panel should be visible with content
    const loraPanel = page.locator('[role="tabpanel"]').nth(1)
    await expect(loraPanel).toBeVisible()

    // LoraBrowser renders loading state: "LoRA読み込み中…" (Japanese locale by default)
    await expect(loraPanel).toContainText('LoRA')
  })

  test('should display PresetManager in Presets tab', async ({ page }) => {
    // Click Presets tab (index 2)
    await page.getByRole('tab').nth(2).click()

    // The Presets tab panel should be visible with content
    const presetsPanel = page.locator('[role="tabpanel"]').nth(2)
    await expect(presetsPanel).toBeVisible()

    // Verify it's the Presets panel by checking the card title
    await expect(presetsPanel).toContainText('Presets')

    // PresetManager renders with Save button (English locale in headless Playwright)
    await expect(presetsPanel).toContainText('Save')
  })
})
