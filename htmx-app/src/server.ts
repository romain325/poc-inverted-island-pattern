import express, { Request, Response } from 'express'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { Configuration, SpellsApi, MonstersApi, ClassApi, EquipmentApi, RacesApi, FeatsApi } from '@poc/api-client'
import { renderLayout } from './layout'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = 5004

const config = new Configuration({
  basePath: 'https://www.dnd5eapi.co'
})

const spellsApi = new SpellsApi(config)
const monstersApi = new MonstersApi(config)
const classApi = new ClassApi(config)
const equipmentApi = new EquipmentApi(config)
const racesApi = new RacesApi(config)
const featsApi = new FeatsApi(config)

app.use(express.static(join(__dirname, '../public')))
app.use('/htmx', express.static(join(__dirname, '../node_modules/htmx.org/dist')))
app.use('/pico', express.static(join(__dirname, '../node_modules/@picocss/pico/css')))

interface ResourceItem {
  index: string
  name: string
  url: string
}

let cachedSpells: ResourceItem[] = []
let cachedMonsters: ResourceItem[] = []
let cachedClasses: ResourceItem[] = []
let cachedEquipment: ResourceItem[] = []
let cachedRaces: ResourceItem[] = []
let cachedFeats: ResourceItem[] = []


function renderResourceList(items: ResourceItem[], type: string, page: number = 1, search: string = '') {
  const itemsPerPage = 50
  let filteredItems = items

  if (search) {
    filteredItems = items.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase())
    )
  }

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const start = (page - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(start, start + itemsPerPage)

  const emoji = {
    spells: '⚡',
    monsters: '🐉',
    classes: '⚔️',
    equipment: '🛡️',
    races: '👤',
    feats: '🌟'
  }[type] || '📄'

  return `
    <section class="filters-section">
      <div class="search-bar">
        <input 
          type="search" 
          name="search" 
          placeholder="Search..." 
          value="${search}"
          hx-get="/list/${type}"
          hx-trigger="keyup changed delay:300ms"
          hx-target="#resource-list-container"
          hx-include="[name='page']"
        />
      </div>
    </section>

    <main class="main-content">
      <aside class="resource-list" id="resource-list-container">
        <div class="resource-list-items">
          ${paginatedItems.map(item => `
            <div class="resource-item" 
                 hx-get="/detail/${type}/${item.index}" 
                 hx-target="#detail-panel"
                 hx-swap="innerHTML">
              <h3>
                <span>${emoji}</span>
                ${item.name}
              </h3>
              <p>${item.index}</p>
            </div>
          `).join('')}
        </div>

        ${totalPages > 1 ? `
          <div class="pagination">
            <button 
              ${page === 1 ? 'disabled' : ''}
              hx-get="/list/${type}?page=${page - 1}&search=${search}"
              hx-target="#resource-list-container">
              Previous
            </button>
            <span class="page-info">Page ${page} of ${totalPages}</span>
            <button 
              ${page === totalPages ? 'disabled' : ''}
              hx-get="/list/${type}?page=${page + 1}&search=${search}"
              hx-target="#resource-list-container">
              Next
            </button>
          </div>
        ` : ''}
      </aside>

      <section class="detail-panel" id="detail-panel">
        <div class="detail-empty">
          <p>Select an item to view details</p>
        </div>
      </section>
    </main>
  `
}

function renderSpellDetail(spell: any) {
  return `
    <div class="detail-content">
      <h2>${spell.name}</h2>
      
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Level</strong>
          ${spell.level === 0 ? 'Cantrip' : `Level ${spell.level}`}
        </div>
        <div class="stat-item">
          <strong>School</strong>
          ${spell.school?.name || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Casting Time</strong>
          ${spell.casting_time || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Range</strong>
          ${spell.range || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Duration</strong>
          ${spell.duration || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Components</strong>
          ${spell.components?.join(', ') || 'N/A'}
        </div>
      </div>

      ${spell.desc?.length ? `
        <div class="detail-section">
          <h3>Description</h3>
          ${spell.desc.map((d: string) => `<p>${d}</p>`).join('')}
        </div>
      ` : ''}

      ${spell.higher_level?.length ? `
        <div class="detail-section">
          <h3>At Higher Levels</h3>
          ${spell.higher_level.map((d: string) => `<p>${d}</p>`).join('')}
        </div>
      ` : ''}

      ${spell.classes?.length ? `
        <div class="detail-section">
          <h3>Classes</h3>
          <p>${spell.classes.map((c: any) => c.name).join(', ')}</p>
        </div>
      ` : ''}
    </div>
  `
}

function renderMonsterDetail(monster: any) {
  return `
    <div class="detail-content">
      <h2>${monster.name}</h2>
      
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Size</strong>
          ${monster.size || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Type</strong>
          ${monster.type || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Alignment</strong>
          ${monster.alignment || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Challenge Rating</strong>
          ${monster.challenge_rating || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Armor Class</strong>
          ${monster.armor_class?.[0]?.value || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Hit Points</strong>
          ${monster.hit_points || 'N/A'}
        </div>
      </div>

      <div class="detail-section">
        <h3>Ability Scores</h3>
        <div class="stats-grid">
          <div class="stat-item"><strong>STR</strong> ${monster.strength || 0}</div>
          <div class="stat-item"><strong>DEX</strong> ${monster.dexterity || 0}</div>
          <div class="stat-item"><strong>CON</strong> ${monster.constitution || 0}</div>
          <div class="stat-item"><strong>INT</strong> ${monster.intelligence || 0}</div>
          <div class="stat-item"><strong>WIS</strong> ${monster.wisdom || 0}</div>
          <div class="stat-item"><strong>CHA</strong> ${monster.charisma || 0}</div>
        </div>
      </div>
    </div>
  `
}

function renderClassDetail(cls: any) {
  return `
    <div class="detail-content">
      <h2>${cls.name}</h2>
      
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Hit Die</strong>
          d${cls.hit_die || 'N/A'}
        </div>
        ${cls.spellcasting ? `
          <div class="stat-item">
            <strong>Spellcasting Ability</strong>
            ${cls.spellcasting?.spellcasting_ability?.name || 'N/A'}
          </div>
        ` : ''}
      </div>

      ${cls.proficiencies?.length ? `
        <div class="detail-section">
          <h3>Proficiencies</h3>
          <p>${cls.proficiencies.map((p: any) => p.name).join(', ')}</p>
        </div>
      ` : ''}

      ${cls.saving_throws?.length ? `
        <div class="detail-section">
          <h3>Saving Throws</h3>
          <p>${cls.saving_throws.map((s: any) => s.name).join(', ')}</p>
        </div>
      ` : ''}
    </div>
  `
}

function renderEquipmentDetail(equipment: any) {
  return `
    <div class="detail-content">
      <h2>${equipment.name}</h2>
      
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Category</strong>
          ${equipment.equipment_category?.name || 'N/A'}
        </div>
        ${equipment.cost ? `
          <div class="stat-item">
            <strong>Cost</strong>
            ${equipment.cost.quantity} ${equipment.cost.unit}
          </div>
        ` : ''}
        ${equipment.weight ? `
          <div class="stat-item">
            <strong>Weight</strong>
            ${equipment.weight} lb
          </div>
        ` : ''}
      </div>

      ${equipment.desc?.length ? `
        <div class="detail-section">
          <h3>Description</h3>
          ${equipment.desc.map((d: string) => `<p>${d}</p>`).join('')}
        </div>
      ` : ''}
    </div>
  `
}

function renderRaceDetail(race: any) {
  return `
    <div class="detail-content">
      <h2>${race.name}</h2>
      
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Speed</strong>
          ${race.speed || 'N/A'} ft
        </div>
        <div class="stat-item">
          <strong>Size</strong>
          ${race.size || 'N/A'}
        </div>
        <div class="stat-item">
          <strong>Alignment</strong>
          ${race.alignment || 'N/A'}
        </div>
      </div>

      ${race.ability_bonuses?.length ? `
        <div class="detail-section">
          <h3>Ability Score Increase</h3>
          <p>${race.ability_bonuses.map((b: any) => `${b.ability_score.name} +${b.bonus}`).join(', ')}</p>
        </div>
      ` : ''}

      ${race.traits?.length ? `
        <div class="detail-section">
          <h3>Traits</h3>
          <p>${race.traits.map((t: any) => t.name).join(', ')}</p>
        </div>
      ` : ''}
    </div>
  `
}

function renderFeatDetail(feat: any) {
  return `
    <div class="detail-content">
      <h2>${feat.name}</h2>

      ${feat.desc?.length ? `
        <div class="detail-section">
          <h3>Description</h3>
          ${feat.desc.map((d: string) => `<p>${d}</p>`).join('')}
        </div>
      ` : ''}

      ${feat.prerequisites?.length ? `
        <div class="detail-section">
          <h3>Prerequisites</h3>
          ${feat.prerequisites.map((p: any) => `
            <p>${p.ability_score?.name}: ${p.minimum_score}</p>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `
}

app.get('/', async (req: Request, res: Response) => {
  if (cachedSpells.length === 0) {
    const response = await spellsApi.api2014SpellsGet()
    cachedSpells = response.results || []
  }

  const content = renderResourceList(cachedSpells, 'spells')
  res.send(renderLayout(content, 'spells'))
})

app.get('/tab/:type', async (req: Request, res: Response) => {
  const { type } = req.params
  let items: ResourceItem[] = []

  try {
    switch (type) {
      case 'spells':
        if (cachedSpells.length === 0) {
          const response = await spellsApi.api2014SpellsGet()
          cachedSpells = response.results || []
        }
        items = cachedSpells
        break
      case 'monsters':
        if (cachedMonsters.length === 0) {
          const response = await monstersApi.api2014MonstersGet()
          cachedMonsters = response.results || []
        }
        items = cachedMonsters
        break
      case 'classes':
        if (cachedClasses.length === 0) {
          const response = await classApi.api2014ClassesGet()
          cachedClasses = response.results || []
        }
        items = cachedClasses
        break
      case 'equipment':
        if (cachedEquipment.length === 0) {
          const response = await equipmentApi.api2014EquipmentGet()
          cachedEquipment = response.results || []
        }
        items = cachedEquipment
        break
      case 'races':
        if (cachedRaces.length === 0) {
          const response = await racesApi.api2014RacesGet()
          cachedRaces = response.results || []
        }
        items = cachedRaces
        break
      case 'feats':
        if (cachedFeats.length === 0) {
          const response = await featsApi.api2014FeatsGet()
          cachedFeats = response.results || []
        }
        items = cachedFeats
        break
    }

    res.send(renderResourceList(items, type))
  } catch (error) {
    res.status(500).send('<div class="error">Failed to load resources</div>')
  }
})

app.get('/list/:type', async (req: Request, res: Response) => {
  const { type } = req.params
  const page = parseInt(req.query.page as string) || 1
  const search = (req.query.search as string) || ''

  let items: ResourceItem[] = []

  switch (type) {
    case 'spells': items = cachedSpells; break
    case 'monsters': items = cachedMonsters; break
    case 'classes': items = cachedClasses; break
    case 'equipment': items = cachedEquipment; break
    case 'races': items = cachedRaces; break
    case 'feats': items = cachedFeats; break
  }

  const itemsPerPage = 50
  let filteredItems = items

  if (search) {
    filteredItems = items.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase())
    )
  }

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const start = (page - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(start, start + itemsPerPage)

  const emoji = {
    spells: '⚡',
    monsters: '🐉',
    classes: '⚔️',
    equipment: '🛡️',
    races: '👤',
    feats: '🌟'
  }[type] || '📄'

  res.send(`
    <div class="resource-list-items">
      ${paginatedItems.map(item => `
        <div class="resource-item" 
             hx-get="/detail/${type}/${item.index}" 
             hx-target="#detail-panel"
             hx-swap="innerHTML">
          <h3>
            <span>${emoji}</span>
            ${item.name}
          </h3>
          <p>${item.index}</p>
        </div>
      `).join('')}
    </div>

    ${totalPages > 1 ? `
      <div class="pagination">
        <button 
          ${page === 1 ? 'disabled' : ''}
          hx-get="/list/${type}?page=${page - 1}&search=${search}"
          hx-target="#resource-list-container">
          Previous
        </button>
        <span class="page-info">Page ${page} of ${totalPages}</span>
        <button 
          ${page === totalPages ? 'disabled' : ''}
          hx-get="/list/${type}?page=${page + 1}&search=${search}"
          hx-target="#resource-list-container">
          Next
        </button>
      </div>
    ` : ''}
  `)
})

app.get('/detail/:type/:index', async (req: Request, res: Response) => {
  const { type, index } = req.params

  try {
    let detail: any

    switch (type) {
      case 'spells':
        detail = await spellsApi.api2014SpellsIndexGet({ index })
        res.send(renderSpellDetail(detail))
        break
      case 'monsters':
        detail = await monstersApi.api2014MonstersIndexGet({ index })
        res.send(renderMonsterDetail(detail))
        break
      case 'classes':
        detail = await classApi.api2014ClassesIndexGet({ index })
        res.send(renderClassDetail(detail))
        break
      case 'equipment':
        detail = await equipmentApi.api2014EquipmentIndexGet({ index })
        res.send(renderEquipmentDetail(detail))
        break
      case 'races':
        detail = await racesApi.api2014RacesIndexGet({ index })
        res.send(renderRaceDetail(detail))
        break
      case 'feats':
        detail = await featsApi.api2014FeatsIndexGet({ index })
        res.send(renderFeatDetail(detail))
        break
      default:
        res.status(404).send('<div class="error">Not found</div>')
    }
  } catch (error) {
    res.status(500).send('<div class="error">Failed to load details</div>')
  }
})

app.listen(PORT, () => {
  console.log(`HTMX app running on http://localhost:${PORT}`)
})
