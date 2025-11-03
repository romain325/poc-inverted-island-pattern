# Frontend Philosophy Benchmark POC

This project benchmarks different frontend implementation philosophies to compare load times, bundle sizes, and memory footprints.

# WARNING

This is mostly AI generated as i didn't have a lot of time to get the results out of it
The results doesn't match yet what i wanna do
The solution isn't yet how i want it to work so i still need to do some analyze but here is the first draft

## Project Structure

```
.
├── vue-standard/      # Standard Vue 3 + Vite implementation
├── vue-optimized/     # Optimized Vue 3 implementation
├── vue-islands/       # Vue 3 with Islands architecture
├── htmx-app/          # HTMX-based implementation
├── api-client/        # Generated TypeScript API client
└── benchmark/         # Puppeteer-based benchmarking tool
```

## Applications

### Vue Standard (Port 5001)

Standard Vue 3 application created with Vite. This serves as the baseline implementation.

### Vue Optimized (Port 5002)

Vue 3 application with optimization techniques applied (to be implemented).

### Vue Islands (Port 5003)

Vue 3 application using the Islands architecture pattern (to be implemented).

### HTMX App (Port 5004)

Lightweight application using HTMX for dynamic interactions.

### API Client

Shared TypeScript client generated from the [5e-bits D&D 5e API](https://www.dnd5eapi.co/) OpenAPI specification. Used by all benchmark applications to fetch D&D data.

## Setup

Install dependencies for all projects:

```bash
cd vue-standard && npm install
cd ../vue-optimized && npm install
cd ../vue-islands && npm install
cd ../htmx-app && npm install
cd ../api-client && npm install && npm run generate && npm run build
cd ../benchmark && npm install
```

## Running Applications

Each application runs on a different port:

```bash
# Terminal 1 - Vue Standard
cd vue-standard && npm run dev

# Terminal 2 - Vue Optimized
cd vue-optimized && npm run dev

# Terminal 3 - Vue Islands
cd vue-islands && npm run dev

# Terminal 4 - HTMX App
cd htmx-app && npm run dev
```

## Benchmarking

The benchmark tool uses Puppeteer to measure:

- **Load Time**: Total page load time
- **DOM Content Loaded**: Time until DOM is ready
- **First Contentful Paint (FCP)**: Time to first visual content
- **Transfer Size**: Total bytes transferred
- **Resource Count**: Number of resources loaded
- **JS Heap Size**: JavaScript memory usage

### Running Benchmarks

1. Start all four applications (see above)
2. Run the benchmark:

```bash
cd benchmark

# Single run
npm run benchmark

# Multiple iterations (with CSV export)
npm run benchmark:5     # Run 5 iterations
npm run benchmark:10    # Run 10 iterations

# Custom iterations and CSV path
npm run benchmark:custom -- --iterations=20 --csv=./custom-results.csv
```

### Benchmark Output

Results are displayed in a table format and optionally saved to a CSV file:

**Console Output:**

```
=== Benchmark Results ===

┌─────────┬──────────────────┬───────────┬─────────────┬──────────────────────────┬──────────┬───────────────────┬───────────┬──────────────┐
│ (index) │       App        │ Iteration │ Load Time   │ DOM Content Loaded (ms)  │ FCP (ms) │ Transfer Size (KB)│ Resources │ JS Heap (MB) │
├─────────┼──────────────────┼───────────┼─────────────┼──────────────────────────┼──────────┼───────────────────┼───────────┼──────────────┤
│    0    │ 'vue-standard'   │     1     │   '123.45'  │         '98.76'          │ '145.23' │      '234.56'     │    12     │    '5.67'    │
│    1    │ 'vue-optimized'  │     1     │   '89.12'   │         '67.89'          │ '102.34' │      '156.78'     │    8      │    '3.45'    │
│    2    │ 'vue-islands'    │     1     │   '95.67'   │         '72.34'          │ '110.89' │      '178.90'     │    10     │    '4.12'    │
│    3    │ 'htmx-app'       │     1     │   '45.23'   │         '34.56'          │ '56.78'  │      '67.89'      │    5      │    '1.23'    │
└─────────┴──────────────────┴───────────┴─────────────┴──────────────────────────┴──────────┴───────────────────┴───────────┴──────────────┘

Results appended to: /path/to/benchmark-results.csv
```

**CSV Format:**
The CSV file contains the following columns:

- `app` - Application name
- `iteration` - Iteration number
- `loadTime_ms` - Total load time in milliseconds
- `domContentLoaded_ms` - DOM content loaded time in milliseconds
- `firstContentfulPaint_ms` - First contentful paint in milliseconds
- `transferSize_kb` - Total transfer size in kilobytes
- `resourceCount` - Number of resources loaded
- `jsHeapSize_mb` - JavaScript heap size in megabytes
- `timestamp` - ISO timestamp of the benchmark run

Results from multiple benchmark runs are appended to the same CSV file, allowing for statistical analysis over time.

## Development Workflow

1. Implement features in each application following their respective philosophies
2. Build production versions: `npm run build` in each app directory
3. Preview production builds: `npm run preview` in each app directory
4. Run benchmarks to compare performance
5. Document findings and iterate

## Next Steps

- [ ] Implement identical features across all four applications
- [ ] Apply optimization techniques to vue-optimized
- [ ] Implement Islands architecture in vue-islands
- [ ] Create HTMX-based interactions in htmx-app
- [ ] Run comprehensive benchmarks
- [ ] Document performance differences and trade-offs
