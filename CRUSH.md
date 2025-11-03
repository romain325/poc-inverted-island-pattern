# CRUSH.md - Project Guidelines

## Commands

### Individual Apps
```bash
# Vue Standard (port 5001)
cd vue-standard && npm run dev
cd vue-standard && npm run build
cd vue-standard && npm run preview

# Vue Optimized (port 5002)
cd vue-optimized && npm run dev
cd vue-optimized && npm run build

# Vue Islands (port 5003)
cd vue-islands && npm run dev
cd vue-islands && npm run build

# HTMX App (port 5004)
cd htmx-app && npm run dev
cd htmx-app && npm run build

# Benchmark
cd benchmark && npm run benchmark

# API Client
cd api-client && npm run generate
cd api-client && npm run build
```

### Run All Apps
Start all four apps in separate terminals before benchmarking.

## Code Style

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

### Naming
- Components: PascalCase (e.g., `MyComponent.vue`)
- Files: kebab-case for utilities, PascalCase for components
- Variables/functions: camelCase

### Types
- Explicit types for function parameters and returns
- Use interfaces for object shapes
- Avoid `any` type

## Benchmarking
- Always start all four apps before running benchmarks
- Benchmark measures: load time, FCP, transfer size, JS heap
- Results show comparative performance across implementations
