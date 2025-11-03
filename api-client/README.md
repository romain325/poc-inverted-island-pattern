# API Client

TypeScript client generated from the [5e-bits OpenAPI specification](https://github.com/5e-bits/docs).

## Generation

The client is generated using OpenAPI Generator CLI:

```bash
npm run generate
```

This will:
1. Read the `openapi.json` specification
2. Generate TypeScript fetch-based client code in `src/generated/`
3. Create type-safe API clients for all endpoints

## Building

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` directory.

## Usage in Projects

### Installation

From any of the benchmark projects:

```bash
npm install ../api-client
```

### Example Usage

```typescript
import { Configuration, SpellsApi } from '@poc/api-client'

const config = new Configuration({
  basePath: 'https://www.dnd5eapi.co'
})

const spellsApi = new SpellsApi(config)

const spells = await spellsApi.api2014SpellsGet()
console.log(spells)
```

## Available APIs

- `CharacterDataApi` - Alignments, backgrounds
- `ClassApi` - Character classes
- `ClassLevelsApi` - Class level progression
- `EquipmentApi` - Equipment and items
- `FeatsApi` - Character feats
- `FeaturesApi` - Class features
- `MonstersApi` - Monster data
- `RacesApi` - Character races
- `SpellsApi` - Spell information
- `SubclassesApi` - Class specializations
- And more...

## Cleaning

```bash
npm run clean
```

Removes generated code and build artifacts.
