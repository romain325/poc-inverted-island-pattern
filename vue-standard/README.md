# Vue Standard Implementation

Standard Vue 3 + Vite implementation of the D&D 5e API Explorer.

## Features

- Full SPA with client-side rendering
- Reactive state management with Vue Composition API
- Tab-based navigation between resource types
- Real-time search filtering
- Split-panel layout with resource list and detail view
- Styled with Pico CSS for clean, semantic design

## Tech Stack

- Vue 3 with `<script setup>` syntax
- TypeScript for type safety
- Pico CSS for styling
- Shared `@poc/api-client` for API calls
- Vite for build tooling

## Running

```bash
npm run dev
```

Runs on http://localhost:5001

## Building

```bash
npm run build
npm run preview
```

## Implementation Details

### State Management
- Uses Vue `ref` and `computed` for reactive state
- Caches loaded resources to avoid redundant API calls
- Separate loading states for list and detail views

### API Integration
- Configured API client with base path `https://www.dnd5eapi.co`
- Lazy loads resource lists on tab change
- Fetches individual item details on selection

### UI Components
- Single-file component architecture
- Responsive grid layout
- Mobile-friendly with media queries
- Accessible form controls and navigation

### Performance Characteristics
- **Bundle Size**: Full Vue runtime + all components
- **Initial Load**: Loads Vue framework + app code
- **Interactivity**: Fully client-side reactive
- **Memory**: Maintains all loaded data in memory
- **Network**: Multiple API calls for list + details

This serves as the baseline implementation for comparison with optimized versions.
