<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Configuration, SpellsApi, MonstersApi, ClassApi, EquipmentApi, RacesApi, FeatsApi } from '@poc/api-client'
import TemplatedDetail from './components/TemplatedDetail.vue'
import TemplatedResourceList from './components/TemplatedResourceList.vue'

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
      <TemplatedResourceList
        :items="paginatedList"
        :loading="loading"
        :error="error"
        :emoji="getItemEmoji(activeTab)"
        :selected-item="selectedItem"
        :current-page="currentPage"
        :total-pages="totalPages"
        @select-item="loadItemDetails"
        @next-page="nextPage"
        @prev-page="prevPage"
      />

      <section class="detail-panel">
        <TemplatedDetail
          :resource-type="activeTab"
          :item-details="itemDetails"
          :loading="detailLoading"
          :selected-item="selectedItem"
        />
      </section>
    </main>

    <footer class="app-footer">
      Showing {{ paginatedList.length }} of {{ filteredList.length }} {{ activeTab }} ({{ currentList.length }} total) | Data from D&D 5e API
    </footer>
  </div>
</template>
