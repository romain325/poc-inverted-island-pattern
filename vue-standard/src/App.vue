<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Configuration, SpellsApi, MonstersApi, ClassApi, EquipmentApi, RacesApi, FeatsApi } from '@poc/api-client'
import type { Spell, Monster, Class as DndClass, Equipment, Race, Feat } from '@poc/api-client'

type ResourceType = 'spells' | 'monsters' | 'classes' | 'equipment' | 'races' | 'feats'

interface ResourceItem {
  index: string
  name: string
  url: string
}

const config = new Configuration({
  basePath: 'https://www.dnd5eapi.co'
})

const spellsApi = new SpellsApi(config)
const monstersApi = new MonstersApi(config)
const classApi = new ClassApi(config)
const equipmentApi = new EquipmentApi(config)
const racesApi = new RacesApi(config)
const featsApi = new FeatsApi(config)

const activeTab = ref<ResourceType>('spells')
const searchQuery = ref('')
const selectedItem = ref<string | null>(null)
const itemDetails = ref<any>(null)
const loading = ref(false)
const detailLoading = ref(false)
const error = ref<string | null>(null)

const allSpells = ref<ResourceItem[]>([])
const allMonsters = ref<ResourceItem[]>([])
const allClasses = ref<ResourceItem[]>([])
const allEquipment = ref<ResourceItem[]>([])
const allRaces = ref<ResourceItem[]>([])
const allFeats = ref<ResourceItem[]>([])

const spellLevelFilter = ref('all')
const spellSchoolFilter = ref('all')
const monsterCRFilter = ref('all')
const equipmentCategoryFilter = ref('all')

const currentPage = ref(1)
const itemsPerPage = 50

const tabs = [
  { id: 'spells' as ResourceType, label: '⚡ Spells', emoji: '⚡' },
  { id: 'monsters' as ResourceType, label: '🐉 Monsters', emoji: '🐉' },
  { id: 'classes' as ResourceType, label: '⚔️ Classes', emoji: '⚔️' },
  { id: 'equipment' as ResourceType, label: '🛡️ Equipment', emoji: '🛡️' },
  { id: 'races' as ResourceType, label: '👤 Races', emoji: '👤' },
  { id: 'feats' as ResourceType, label: '🌟 Feats', emoji: '🌟' }
]

const currentList = computed(() => {
  switch (activeTab.value) {
    case 'spells': return allSpells.value
    case 'monsters': return allMonsters.value
    case 'classes': return allClasses.value
    case 'equipment': return allEquipment.value
    case 'races': return allRaces.value
    case 'feats': return allFeats.value
    default: return []
  }
})

const filteredList = computed(() => {
  let list = currentList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    list = list.filter(item => item.name.toLowerCase().includes(query))
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredList.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredList.value.length / itemsPerPage)
})

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

function goToPage(page: number) {
  currentPage.value = page
}

async function loadResources() {
  loading.value = true
  error.value = null
  selectedItem.value = null
  itemDetails.value = null

  try {
    switch (activeTab.value) {
      case 'spells':
        if (allSpells.value.length === 0) {
          const response = await spellsApi.api2014SpellsGet()
          allSpells.value = response.results || []
        }
        break
      case 'monsters':
        if (allMonsters.value.length === 0) {
          const response = await monstersApi.api2014MonstersGet()
          allMonsters.value = response.results || []
        }
        break
      case 'classes':
        if (allClasses.value.length === 0) {
          const response = await classApi.api2014ClassesGet()
          allClasses.value = response.results || []
        }
        break
      case 'equipment':
        if (allEquipment.value.length === 0) {
          const response = await equipmentApi.api2014EquipmentGet()
          allEquipment.value = response.results || []
        }
        break
      case 'races':
        if (allRaces.value.length === 0) {
          const response = await racesApi.api2014RacesGet()
          allRaces.value = response.results || []
        }
        break
      case 'feats':
        if (allFeats.value.length === 0) {
          const response = await featsApi.api2014FeatsGet()
          allFeats.value = response.results || []
        }
        break
    }
  } catch (e) {
    error.value = `Failed to load ${activeTab.value}`
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function loadItemDetails(index: string) {
  selectedItem.value = index
  detailLoading.value = true
  itemDetails.value = null

  try {
    switch (activeTab.value) {
      case 'spells':
        itemDetails.value = await spellsApi.api2014SpellsIndexGet({ index })
        break
      case 'monsters':
        itemDetails.value = await monstersApi.api2014MonstersIndexGet({ index })
        break
      case 'classes':
        itemDetails.value = await classApi.api2014ClassesIndexGet({ index })
        break
      case 'equipment':
        itemDetails.value = await equipmentApi.api2014EquipmentIndexGet({ index })
        break
      case 'races':
        itemDetails.value = await racesApi.api2014RacesIndexGet({ index })
        break
      case 'feats':
        itemDetails.value = await featsApi.api2014FeatsIndexGet({ index })
        break
    }
  } catch (e) {
    error.value = 'Failed to load details'
    console.error(e)
  } finally {
    detailLoading.value = false
  }
}

function resetFilters() {
  searchQuery.value = ''
  spellLevelFilter.value = 'all'
  spellSchoolFilter.value = 'all'
  monsterCRFilter.value = 'all'
  equipmentCategoryFilter.value = 'all'
  currentPage.value = 1
}

function getItemEmoji(type: ResourceType): string {
  return tabs.find(t => t.id === type)?.emoji || '📄'
}

watch(activeTab, () => {
  resetFilters()
  loadResources()
})

watch([searchQuery, spellLevelFilter, spellSchoolFilter, monsterCRFilter, equipmentCategoryFilter], () => {
  currentPage.value = 1
})

loadResources()
</script>

<template>
  <div id="app">
    <header class="app-header">
      <h1>D&D 5e API Explorer</h1>
    </header>

    <nav class="nav-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <section class="filters-section">
      <div class="search-bar">
        <input
          type="search"
          v-model="searchQuery"
          placeholder="Search..."
          aria-label="Search"
        />
      </div>

      <div class="filter-controls">
        <template v-if="activeTab === 'spells'">
          <div>
            <label>Level</label>
            <select v-model="spellLevelFilter">
              <option value="all">All Levels</option>
              <option value="0">Cantrip</option>
              <option value="1">1st Level</option>
              <option value="2">2nd Level</option>
              <option value="3">3rd Level</option>
              <option value="4">4th Level</option>
              <option value="5">5th Level</option>
              <option value="6">6th Level</option>
              <option value="7">7th Level</option>
              <option value="8">8th Level</option>
              <option value="9">9th Level</option>
            </select>
          </div>
          <div>
            <label>School</label>
            <select v-model="spellSchoolFilter">
              <option value="all">All Schools</option>
              <option value="abjuration">Abjuration</option>
              <option value="conjuration">Conjuration</option>
              <option value="divination">Divination</option>
              <option value="enchantment">Enchantment</option>
              <option value="evocation">Evocation</option>
              <option value="illusion">Illusion</option>
              <option value="necromancy">Necromancy</option>
              <option value="transmutation">Transmutation</option>
            </select>
          </div>
        </template>

        <template v-if="activeTab === 'monsters'">
          <div>
            <label>Challenge Rating</label>
            <select v-model="monsterCRFilter">
              <option value="all">All CRs</option>
              <option value="0">0</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="20">20+</option>
            </select>
          </div>
        </template>

        <template v-if="activeTab === 'equipment'">
          <div>
            <label>Category</label>
            <select v-model="equipmentCategoryFilter">
              <option value="all">All Categories</option>
              <option value="weapon">Weapons</option>
              <option value="armor">Armor</option>
              <option value="adventuring-gear">Adventuring Gear</option>
            </select>
          </div>
        </template>

        <button @click="resetFilters">Reset Filters</button>
      </div>
    </section>

    <main class="main-content">
      <aside class="resource-list">
        <div v-if="loading" class="loading">
          <p>Loading...</p>
        </div>

        <div v-else-if="error" class="error">
          {{ error }}
        </div>

        <div v-else-if="filteredList.length === 0" class="loading">
          <p>No results found</p>
        </div>

        <template v-else>
          <div class="resource-list-items">
            <div
              v-for="item in paginatedList"
              :key="item.index"
              class="resource-item"
              :class="{ active: selectedItem === item.index }"
              @click="loadItemDetails(item.index)"
            >
              <h3>
                <span>{{ getItemEmoji(activeTab) }}</span>
                {{ item.name }}
              </h3>
              <p>{{ item.index }}</p>
            </div>
          </div>

          <div v-if="totalPages > 1" class="pagination">
            <button @click="prevPage" :disabled="currentPage === 1">Previous</button>
            <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
            <button @click="nextPage" :disabled="currentPage === totalPages">Next</button>
          </div>
        </template>
      </aside>

      <section class="detail-panel">
        <div v-if="!selectedItem" class="detail-empty">
          <p>Select an item to view details</p>
        </div>

        <div v-else-if="detailLoading" class="loading">
          <p>Loading details...</p>
        </div>

        <div v-else-if="itemDetails" class="detail-content">
          <h2>{{ itemDetails.name }}</h2>

          <template v-if="activeTab === 'spells'">
            <div class="stats-grid">
              <div class="stat-item">
                <strong>Level</strong>
                {{ itemDetails.level === 0 ? 'Cantrip' : `Level ${itemDetails.level}` }}
              </div>
              <div class="stat-item">
                <strong>School</strong>
                {{ itemDetails.school?.name }}
              </div>
              <div class="stat-item">
                <strong>Casting Time</strong>
                {{ itemDetails.casting_time }}
              </div>
              <div class="stat-item">
                <strong>Range</strong>
                {{ itemDetails.range }}
              </div>
              <div class="stat-item">
                <strong>Duration</strong>
                {{ itemDetails.duration }}
              </div>
              <div class="stat-item">
                <strong>Components</strong>
                {{ itemDetails.components?.join(', ') }}
              </div>
            </div>

            <div class="detail-section">
              <h3>Description</h3>
              <p v-for="(desc, i) in itemDetails.desc" :key="i">{{ desc }}</p>
            </div>

            <div v-if="itemDetails.higher_level?.length" class="detail-section">
              <h3>At Higher Levels</h3>
              <p v-for="(desc, i) in itemDetails.higher_level" :key="i">{{ desc }}</p>
            </div>

            <div v-if="itemDetails.classes?.length" class="detail-section">
              <h3>Classes</h3>
              <p>{{ itemDetails.classes.map((c: any) => c.name).join(', ') }}</p>
            </div>
          </template>

          <template v-else-if="activeTab === 'monsters'">
            <div class="stats-grid">
              <div class="stat-item">
                <strong>Size</strong>
                {{ itemDetails.size }}
              </div>
              <div class="stat-item">
                <strong>Type</strong>
                {{ itemDetails.type }}
              </div>
              <div class="stat-item">
                <strong>Alignment</strong>
                {{ itemDetails.alignment }}
              </div>
              <div class="stat-item">
                <strong>Challenge Rating</strong>
                {{ itemDetails.challenge_rating }}
              </div>
              <div class="stat-item">
                <strong>Armor Class</strong>
                {{ itemDetails.armor_class?.[0]?.value }}
              </div>
              <div class="stat-item">
                <strong>Hit Points</strong>
                {{ itemDetails.hit_points }}
              </div>
            </div>

            <div class="detail-section">
              <h3>Ability Scores</h3>
              <div class="stats-grid">
                <div class="stat-item">
                  <strong>STR</strong>
                  {{ itemDetails.strength }}
                </div>
                <div class="stat-item">
                  <strong>DEX</strong>
                  {{ itemDetails.dexterity }}
                </div>
                <div class="stat-item">
                  <strong>CON</strong>
                  {{ itemDetails.constitution }}
                </div>
                <div class="stat-item">
                  <strong>INT</strong>
                  {{ itemDetails.intelligence }}
                </div>
                <div class="stat-item">
                  <strong>WIS</strong>
                  {{ itemDetails.wisdom }}
                </div>
                <div class="stat-item">
                  <strong>CHA</strong>
                  {{ itemDetails.charisma }}
                </div>
              </div>
            </div>
          </template>

          <template v-else-if="activeTab === 'classes'">
            <div class="stats-grid">
              <div class="stat-item">
                <strong>Hit Die</strong>
                d{{ itemDetails.hit_die }}
              </div>
              <div v-if="itemDetails.spellcasting" class="stat-item">
                <strong>Spellcasting Ability</strong>
                {{ itemDetails.spellcasting?.spellcasting_ability?.name }}
              </div>
            </div>

            <div v-if="itemDetails.proficiencies?.length" class="detail-section">
              <h3>Proficiencies</h3>
              <p>{{ itemDetails.proficiencies.map((p: any) => p.name).join(', ') }}</p>
            </div>

            <div v-if="itemDetails.saving_throws?.length" class="detail-section">
              <h3>Saving Throws</h3>
              <p>{{ itemDetails.saving_throws.map((s: any) => s.name).join(', ') }}</p>
            </div>
          </template>

          <template v-else-if="activeTab === 'equipment'">
            <div class="stats-grid">
              <div class="stat-item">
                <strong>Category</strong>
                {{ itemDetails.equipment_category?.name }}
              </div>
              <div v-if="itemDetails.cost" class="stat-item">
                <strong>Cost</strong>
                {{ itemDetails.cost?.quantity }} {{ itemDetails.cost?.unit }}
              </div>
              <div v-if="itemDetails.weight" class="stat-item">
                <strong>Weight</strong>
                {{ itemDetails.weight }} lb
              </div>
            </div>

            <div v-if="itemDetails.desc?.length" class="detail-section">
              <h3>Description</h3>
              <p v-for="(desc, i) in itemDetails.desc" :key="i">{{ desc }}</p>
            </div>
          </template>

          <template v-else-if="activeTab === 'races'">
            <div class="stats-grid">
              <div class="stat-item">
                <strong>Speed</strong>
                {{ itemDetails.speed }} ft
              </div>
              <div class="stat-item">
                <strong>Size</strong>
                {{ itemDetails.size }}
              </div>
              <div class="stat-item">
                <strong>Alignment</strong>
                {{ itemDetails.alignment }}
              </div>
            </div>

            <div v-if="itemDetails.ability_bonuses?.length" class="detail-section">
              <h3>Ability Score Increase</h3>
              <p>{{ itemDetails.ability_bonuses.map((b: any) => `${b.ability_score.name} +${b.bonus}`).join(', ') }}</p>
            </div>

            <div v-if="itemDetails.traits?.length" class="detail-section">
              <h3>Traits</h3>
              <p>{{ itemDetails.traits.map((t: any) => t.name).join(', ') }}</p>
            </div>
          </template>

          <template v-else-if="activeTab === 'feats'">
            <div v-if="itemDetails.desc?.length" class="detail-section">
              <h3>Description</h3>
              <p v-for="(desc, i) in itemDetails.desc" :key="i">{{ desc }}</p>
            </div>

            <div v-if="itemDetails.prerequisites?.length" class="detail-section">
              <h3>Prerequisites</h3>
              <p v-for="(prereq, i) in itemDetails.prerequisites" :key="i">
                {{ prereq.ability_score?.name }}: {{ prereq.minimum_score }}
              </p>
            </div>
          </template>
        </div>
      </section>
    </main>

    <footer class="app-footer">
      Showing {{ paginatedList.length }} of {{ filteredList.length }} {{ activeTab }} ({{ currentList.length }} total) | Data from D&D 5e API
    </footer>
  </div>
</template>
