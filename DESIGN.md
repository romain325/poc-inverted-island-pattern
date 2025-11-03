# POC Philosophy & Design

## Goal

Create a visual browser for the D&D 5e API that allows users to explore all available resources (spells, monsters, classes, equipment, etc.) with filtering, searching, and detail views. This application will be implemented across four different frontend philosophies to benchmark their performance characteristics.

## Application Wireframe

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                          D&D 5e API Explorer                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  Navigation Bar                                                             │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐          │
│  │Spells│ │Monstr│ │Class │ │Equipm│ │Races │ │Feats │ │Rules │          │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘          │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  Filters & Search                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Search: [________________________]  🔍                              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Level: [ All ▼]  School: [ All ▼]  Class: [ All ▼]  [Reset Filters]     │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┬──────────────────────────────────────────────┐
│  Resource List               │  Detail Panel                                │
│  (Scrollable)                │                                              │
│                              │                                              │
│  ┌────────────────────────┐  │  ┌────────────────────────────────────────┐ │
│  │ ⚡ Fireball            │  │  │  Fireball                              │ │
│  │ Level 3 Evocation      │◄─┼──┤  3rd-level evocation                   │ │
│  │ Range: 150 ft          │  │  │                                        │ │
│  └────────────────────────┘  │  │  Casting Time: 1 action                │ │
│                              │  │  Range: 150 feet                       │ │
│  ┌────────────────────────┐  │  │  Components: V, S, M                   │ │
│  │ 🔮 Magic Missile       │  │  │  Duration: Instantaneous               │ │
│  │ Level 1 Evocation      │  │  │                                        │ │
│  │ Range: 120 ft          │  │  │  Description:                          │ │
│  └────────────────────────┘  │  │  A bright streak flashes from your     │ │
│                              │  │  pointing finger to a point you        │ │
│  ┌────────────────────────┐  │  │  choose within range and then          │ │
│  │ ⚔️ Lightning Bolt      │  │  │  blossoms with a low roar into an      │ │
│  │ Level 3 Evocation      │  │  │  explosion of flame...                 │ │
│  │ Range: 100 ft          │  │  │                                        │ │
│  └────────────────────────┘  │  │  At Higher Levels:                     │ │
│                              │  │  When you cast this spell using a      │ │
│  ┌────────────────────────┐  │  │  spell slot of 4th level or higher... │ │
│  │ 🛡️ Shield              │  │  │                                        │ │
│  │ Level 1 Abjuration     │  │  │  Classes: Sorcerer, Wizard             │ │
│  │ Range: Self            │  │  │                                        │ │
│  └────────────────────────┘  │  └────────────────────────────────────────┘ │
│                              │                                              │
│  ┌────────────────────────┐  │                                              │
│  │ 🌟 Cure Wounds         │  │                                              │
│  │ Level 1 Evocation      │  │                                              │
│  │ Range: Touch           │  │                                              │
│  └────────────────────────┘  │                                              │
│                              │                                              │
│  [Load More...]              │                                              │
│                              │                                              │
└──────────────────────────────┴──────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  Footer: Showing 5 of 319 spells | Data from D&D 5e API                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Layout Breakdown

### 1. Header (Fixed)

- Application title
- Branding/logo area

### 2. Navigation Bar (Fixed)

- Tab-based navigation between resource types:
  - **Spells** - Browse all spells with level/school filters
  - **Monsters** - Browse creatures with CR/type filters
  - **Classes** - View character classes and subclasses
  - **Equipment** - Browse weapons, armor, gear with category filters
  - **Races** - View playable races and subraces
  - **Feats** - Browse character feats
  - **Rules** - View game rules and mechanics

### 3. Filters & Search Bar (Fixed)

- **Search input** - Real-time text search
- **Dynamic filters** - Change based on selected resource type:
  - Spells: Level, School, Casting Time, Concentration
  - Monsters: Challenge Rating, Type, Size, Alignment
  - Equipment: Category, Weapon Type, Armor Class
  - Classes: Hit Die, Spellcasting ability
- **Reset button** - Clear all filters

### 4. Main Content Area (Split View)

#### Left Panel - Resource List (30-40% width)

- **Scrollable list** of resources matching current filters
- **Card-based items** showing:
  - Icon/emoji indicator
  - Resource name
  - Key stats (2-3 lines)
- **Hover state** - Highlight on hover
- **Active state** - Selected item highlighted
- **Infinite scroll** or "Load More" pagination
- **Loading states** - Skeleton screens while fetching

#### Right Panel - Detail View (60-70% width)

- **Full details** of selected resource
- **Structured information**:
  - Title and subtitle
  - Stats table
  - Description text (formatted)
  - Related resources (links)
- **Empty state** - "Select an item to view details"
- **Loading state** - Skeleton while fetching details

### 5. Footer (Fixed)

- Result count
- API attribution
- Performance metrics (for benchmarking)

## Interaction Patterns

### Navigation Flow

1. User selects resource type (e.g., "Spells")
2. List loads with default items
3. User applies filters or searches
4. List updates to show matching items
5. User clicks an item
6. Detail panel loads and displays full information

### Performance Considerations

- **Initial Load**: Measure time to first interactive state
- **Filter/Search**: Measure response time to user input
- **Detail View**: Measure time to load individual resource
- **Memory**: Track JS heap size during navigation
- **Bundle Size**: Compare total transferred bytes

## Implementation Philosophy Differences

### Vue Standard

- Full SPA with client-side routing
- All data fetched client-side
- Component-based architecture
- Reactive state management

### Vue Optimized

- Code splitting by route
- Lazy loading components
- Virtual scrolling for lists
- Optimized bundle size
- Memoization and computed caching

### Vue Islands

- Static HTML shell
- Hydrate interactive components only
- Minimal JavaScript for non-interactive content
- Progressive enhancement approach

### HTMX

- Server-driven UI updates
- Minimal JavaScript bundle
- HTML-over-the-wire approach
- Form-based interactions
- Partial page updates

## Data Strategy

All implementations will:

- Use the shared `@poc/api-client` TypeScript client
- Fetch from `https://www.dnd5eapi.co/api`
- Cache responses appropriately
- Handle loading and error states
- Display the same information

## Success Metrics

The benchmark will compare:

1. **Initial Load Time** - Time to interactive
2. **First Contentful Paint** - Visual feedback speed
3. **Bundle Size** - Total JavaScript transferred
4. **Memory Usage** - JS heap size
5. **Navigation Speed** - Time to switch between views
6. **Filter Response** - Time to update list after filter change
7. **Detail Load** - Time to display individual resource

## Next Steps

1. Implement the design in `vue-standard` as baseline
2. Copy and optimize for `vue-optimized`
3. Adapt to Islands architecture in `vue-islands`
4. Rebuild with HTMX in `htmx-app`
5. Run comprehensive benchmarks
6. Document findings and trade-offs
