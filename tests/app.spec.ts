import { expect, test } from '@playwright/test'

test('landing page presents the uploader and quality options', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remove Background')
  await expect(page.getByTestId('file-input')).toHaveCount(1)
  await expect(page.getByTestId('quality-fast')).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByTestId('quality-balanced')).toBeVisible()
  await expect(page.getByTestId('quality-best')).toBeVisible()
  await expect(page.getByText('No uploads', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Try a sample', { exact: false })).toHaveCount(0)
  await expect(
    page.locator('header').getByRole('link', { name: /Remove background/i }),
  ).toHaveCount(0)
})

test('rejects an unsupported file without starting a job', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('file-input').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  })

  await expect(page.getByTestId('error')).toContainText('JPG, PNG, or WebP')
  await expect(page.getByTestId('processing')).toHaveCount(0)
})

test('removes a background, downloads a transparent PNG, and enhances', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByTestId('file-input').setInputFiles('tests/fixtures/portrait.jpg')

  const resultImage = page.getByTestId('result-image')
  await expect(resultImage).toBeVisible({ timeout: 120_000 })
  await expect(page.getByTestId('model-badge')).toContainText('Fast')

  const stats = await resultImage.evaluate(async (node) => {
    const image = node as HTMLImageElement
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No 2D context')
    context.drawImage(image, 0, 0)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    let transparent = 0
    let opaque = 0
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 10) transparent++
      else if (data[i] > 245) opaque++
    }
    return { width: canvas.width, height: canvas.height, transparent, opaque }
  })

  expect(stats.width).toBeGreaterThan(100)
  expect(stats.height).toBeGreaterThan(100)
  expect(stats.transparent).toBeGreaterThan(stats.width * stats.height * 0.05)
  expect(stats.opaque).toBeGreaterThan(stats.width * stats.height * 0.05)

  const downloadPromise = page.waitForEvent('download')
  await page.getByTestId('download-button').click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('picxel-portrait.png')

  await page.getByTestId('quality-balanced').click()
  await expect(page.getByTestId('model-badge')).toContainText('Balanced', {
    timeout: 120_000,
  })
  await expect(page.getByTestId('quality-balanced')).toBeDisabled()
  await expect(page.getByTestId('quality-fast')).toBeEnabled()
  await expect(page.getByTestId('result-image')).toBeVisible()

  expect(errors).toEqual([])
})
