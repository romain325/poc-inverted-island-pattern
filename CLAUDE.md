# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a frontend philosophy benchmark POC that implements identical D&D 5e API Explorer functionality across four different frontend architectures to compare performance metrics (load time, bundle size, memory usage). Each implementation uses a shared TypeScript API client.

## Project Structure

- `api-client/` - Shared TypeScript client generated from D&D 5e API OpenAPI spec using openapi-generator-cli
- `benchmark/` - Puppeteer-based benchmarking tool that measures performance across all apps
- `vue-standard/` - Standard Vue 3 + Vite SPA (baseline, port 5001)
- `vue-optimized/` - Vue 3 with optimization techniques (code splitting, lazy loading, virtual scrolling, port 5002)
- `vue-islands/` - Vue 3 Islands architecture with Mustache templates for static content (port 5003)
- `htmx-app/` - Express server with HTMX for HTML-over-the-wire (port 5004)

## Common Commands

### API Client (Required First)
```bash
cd api-client
npm install
npm run generate    # Generate TypeScript client from OpenAPI spec
npm run build       # Build the client package
```

### Individual Apps
```bash
# Development (run each in separate terminal)
cd vue-standard && npm run dev      # Port 5001
cd vue-optimized && npm run dev     # Port 5002
cd vue-islands && npm run dev       # Port 5003
cd htmx-app && npm run dev          # Port 5004

# Production builds
cd <app-name> && npm run build
cd <app-name> && npm run preview    # Preview production build (Vue apps only)
```

### Benchmarking
```bash
cd benchmark
npm install

# Single run (default)
npm run benchmark

# Multiple iterations with CSV export
npm run benchmark:5     # Run 5 iterations, save to benchmark-results.csv
npm run benchmark:10    # Run 10 iterations, save to benchmark-results.csv

# Custom iterations and CSV path
npm run benchmark:custom -- --iterations=20 --csv=./my-results.csv

# Note: All 4 apps must be running before executing benchmarks
```

## Architecture Philosophies

### vue-standard (Baseline)
- Full client-side SPA with Vue Router
- All data fetched client-side via `@poc/api-client`
- Component-based architecture with Composition API (`<script setup>`)
- Reactive state management

### vue-optimized
- Same as vue-standard but with:
  - Route-based code splitting
  - Lazy component loading
  - Virtual scrolling for long lists
  - Optimized bundle configuration
  - Memoization and computed caching

### vue-islands
- Islands architecture: static HTML with selective hydration
- Uses Mustache templates for static content (see `src/hooks/template.ts`)
- Only interactive components are hydrated with Vue
- `templateDirective` custom directive for client-side template rendering
- Progressive enhancement approach

### htmx-app
- Express server with EJS/HTML templates
- Server-driven UI updates via HTMX attributes
- Minimal JavaScript bundle (htmx.org only)
- HTML-over-the-wire pattern
- Uses Pico CSS for styling

## Code Style (from CRUSH.md)

### General
- No comments unless explicitly requested
- Follow existing patterns in each app's codebase
- TypeScript strict mode enabled across all projects

### Vue Projects
- Use Composition API with `<script setup>` syntax
- Single File Components (.vue files)
- Import order: Vue imports, third-party, local components, types

### HTMX Project
- Keep JavaScript minimal
- Use HTMX attributes for interactivity
- Server-side rendering focus

### Naming Conventions
- Components: PascalCase (e.g., `MyComponent.vue`)
- Files: kebab-case for utilities, PascalCase for components
- Variables/functions: camelCase

### Types
- Explicit types for function parameters and returns
- Use interfaces for object shapes
- Avoid `any` type

## Benchmarking Methodology

The benchmark tool measures:
- **Load Time**: Total page load duration
- **DOM Content Loaded**: Time until DOM is ready
- **First Contentful Paint (FCP)**: Time to first visual content
- **Transfer Size**: Total bytes transferred
- **Resource Count**: Number of resources loaded
- **JS Heap Size**: JavaScript memory usage

**Important**: All four apps must be running before executing benchmarks. Results show comparative performance to demonstrate trade-offs between different frontend philosophies.

## Application Features (from DESIGN.md)

Each implementation should provide:
- Navigation between resource types (Spells, Monsters, Classes, Equipment, Races, Feats, Rules)
- Filter and search functionality
- Split-pane UI: resource list (left) + detail panel (right)
- Infinite scroll or pagination
- Loading and error states

## API Client Notes

- Generated from https://www.dnd5eapi.co/ OpenAPI specification
- Located at `api-client/src/generated/`
- Used as `@poc/api-client` (file: dependency in other projects)
- Re-run `npm run generate && npm run build` after OpenAPI spec changes
- All apps use this shared client for consistency

## Development Workflow

1. Make changes to `api-client` first if API types change
2. Rebuild `api-client` with `npm run build`
3. Implement identical features across all four apps following their respective philosophies
4. Build production versions to test
5. Start all apps and run benchmarks to compare
6. Document performance differences
