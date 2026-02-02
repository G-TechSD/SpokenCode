import { test, expect } from '@playwright/test'

test.describe('Speech to Code', () => {
  test('UI renders correctly', async ({ page }) => {
    await page.goto('http://localhost:8080')
    
    // Check main elements
    await expect(page.locator('h1')).toContainText('Speech → Code')
    await expect(page.locator('.mic-btn')).toBeVisible()
    
    // Screenshot
    await page.screenshot({ path: 'screenshots/ui.png', fullPage: true })
  })
  
  test('can simulate translation without mic', async ({ page }) => {
    await page.goto('http://localhost:8080')
    
    // Inject test text and trigger translation directly
    await page.evaluate(async () => {
      // Set the speech text
      const speechEl = document.getElementById('speechText')
      if (speechEl) speechEl.textContent = 'I went to the store and bought apples'
      
      // Call the translation function (it's global)
      // @ts-ignore
      if (typeof translateToCode === 'function') {
        // @ts-ignore
        await translateToCode("I went to the store and bought apples")
      }
    })
    
    // Wait for translation to complete (look for code-block or loading to disappear)
    await page.waitForFunction(() => {
      const output = document.getElementById('codeOutput')
      return output && !output.innerHTML.includes('Translating') && output.innerHTML.includes('code-block')
    }, { timeout: 45000 })
    
    // Should have code output
    await expect(page.locator('.code-block').first()).toBeVisible()
    
    // Screenshot with translation
    await page.screenshot({ path: 'screenshots/translated.png', fullPage: true })
  })
})
