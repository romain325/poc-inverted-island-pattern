import puppeteer, { Browser, Page } from 'puppeteer'
import { writeFileSync, existsSync, readFileSync, appendFileSync } from 'fs'
import { join } from 'path'

interface BenchmarkResult {
  app: string
  loadTime: number
  domContentLoaded: number
  firstContentfulPaint: number
  transferSize: number
  resourceCount: number
  jsHeapSize: number
  iteration: number
  timestamp: string
}

const APPS = [
  { name: 'vue-standard', url: 'http://localhost:5001', port: 5001 },
  { name: 'vue-islands', url: 'http://localhost:5003', port: 5003 },
  { name: 'htmx-app', url: 'http://localhost:5004', port: 5004 }
]

async function measurePerformance(page: Page, url: string): Promise<Omit<BenchmarkResult, 'app' | 'timestamp'>> {
  await page.goto(url, { waitUntil: 'networkidle0' })

  const metrics = await page.evaluate(() => {
    const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    const paintEntries = performance.getEntriesByType('paint')
    const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint')

    const resources = performance.getEntriesByType('resource')
    const transferSize = resources.reduce((sum, r: any) => sum + (r.transferSize || 0), 0)

    return {
      loadTime: perfData.loadEventEnd - perfData.fetchStart,
      domContentLoaded: perfData.domContentLoadedEventEnd - perfData.fetchStart,
      firstContentfulPaint: fcp ? fcp.startTime : 0,
      transferSize,
      resourceCount: resources.length
    }
  })

  const jsHeapSize = await page.evaluate(() => {
    return (performance as any).memory?.usedJSHeapSize || 0
  })

  return {
    ...metrics,
    jsHeapSize
  }
}

async function benchmarkApp(browser: Browser, app: typeof APPS[0], iteration: number): Promise<BenchmarkResult> {
  const page = await browser.newPage()

  try {
    console.log(`Benchmarking ${app.name} (iteration ${iteration})...`)
    const metrics = await measurePerformance(page, app.url)

    return {
      app: app.name,
      ...metrics,
      iteration,
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    console.error(`Error benchmarking ${app.name}:`, error)
    throw error
  } finally {
    await page.close()
  }
}

function escapeCSVValue(value: any): string {
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function resultToCSVRow(result: BenchmarkResult): string {
  return [
    escapeCSVValue(result.app),
    escapeCSVValue(result.iteration),
    escapeCSVValue(result.loadTime.toFixed(2)),
    escapeCSVValue(result.domContentLoaded.toFixed(2)),
    escapeCSVValue(result.firstContentfulPaint.toFixed(2)),
    escapeCSVValue((result.transferSize / 1024).toFixed(2)),
    escapeCSVValue(result.resourceCount),
    escapeCSVValue((result.jsHeapSize / 1024 / 1024).toFixed(2)),
    escapeCSVValue(result.timestamp)
  ].join(',')
}

function appendResultsToCSV(results: BenchmarkResult[], csvPath: string) {
  const fileExists = existsSync(csvPath)

  if (!fileExists) {
    const header = 'app,iteration,loadTime_ms,domContentLoaded_ms,firstContentfulPaint_ms,transferSize_kb,resourceCount,jsHeapSize_mb,timestamp\n'
    writeFileSync(csvPath, header, 'utf-8')
  }

  const rows = results.map(r => resultToCSVRow(r)).join('\n') + '\n'
  appendFileSync(csvPath, rows, 'utf-8')

  console.log(`\nResults appended to: ${csvPath}`)
}

async function runBenchmarks(iterations: number = 1, csvPath?: string) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const allResults: BenchmarkResult[] = []

  for (let i = 1; i <= iterations; i++) {
    console.log(`\n=== Running iteration ${i}/${iterations} ===\n`)

    for (const app of APPS) {
      try {
        const result = await benchmarkApp(browser, app, i)
        allResults.push(result)
      } catch (error) {
        console.error(`Failed to benchmark ${app.name}`)
      }
    }

    if (i < iterations) {
      console.log('\nWaiting 2 seconds before next iteration...')
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  await browser.close()

  console.log('\n=== Benchmark Results ===\n')
  console.table(allResults.map(r => ({
    App: r.app,
    Iteration: r.iteration,
    'Load Time (ms)': r.loadTime.toFixed(2),
    'DOM Content Loaded (ms)': r.domContentLoaded.toFixed(2),
    'FCP (ms)': r.firstContentfulPaint.toFixed(2),
    'Transfer Size (KB)': (r.transferSize / 1024).toFixed(2),
    'Resources': r.resourceCount,
    'JS Heap (MB)': (r.jsHeapSize / 1024 / 1024).toFixed(2)
  })))

  if (csvPath) {
    appendResultsToCSV(allResults, csvPath)
  }

  return allResults
}

const args = process.argv.slice(2)
const iterationsArg = args.find(arg => arg.startsWith('--iterations='))
const csvArg = args.find(arg => arg.startsWith('--csv='))

const iterations = iterationsArg ? parseInt(iterationsArg.split('=')[1]) : 1
const csvPath = csvArg ? csvArg.split('=')[1] : join(process.cwd(), 'benchmark-results.csv')

console.log(`Running ${iterations} iteration(s)...`)
if (csvArg || iterations > 1) {
  console.log(`Results will be saved to: ${csvPath}`)
}

runBenchmarks(iterations, csvPath).catch(console.error)
