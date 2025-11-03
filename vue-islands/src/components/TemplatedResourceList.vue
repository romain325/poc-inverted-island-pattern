<script setup lang="ts">
import { markRaw, ref, watch, onMounted, onUpdated } from 'vue'

interface ResourceItem {
  index: string
  name: string
  url: string
}

interface Props {
  items: ResourceItem[]
  loading: boolean
  error: string | null
  emoji: string
  selectedItem: string | null
  currentPage: number
  totalPages: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  selectItem: [index: string]
  nextPage: []
  prevPage: []
}>()

const listContainerRef = ref<HTMLElement | null>(null)
const paginationContainerRef = ref<HTMLElement | null>(null)

const state = ref<'loading' | 'error' | 'empty' | 'items'>('loading')
const stateTemplate = ref('/templates/resource-list-loading.mustache')
const stateData = ref(markRaw({ message: 'Loading...' }))
const itemsData = ref<any[]>([])
const paginationData = ref(markRaw({
  currentPage: 1,
  totalPages: 1,
  prevDisabled: true,
  nextDisabled: true
}))
const showPagination = ref(false)

function updateState() {
  if (props.loading) {
    state.value = 'loading'
    stateTemplate.value = '/templates/resource-list-loading.mustache'
    stateData.value = markRaw({ message: 'Loading...' })
    showPagination.value = false
    return
  }

  if (props.error) {
    state.value = 'error'
    stateTemplate.value = '/templates/resource-list-error.mustache'
    stateData.value = markRaw({ message: props.error })
    showPagination.value = false
    return
  }

  if (props.items.length === 0) {
    state.value = 'empty'
    stateTemplate.value = '/templates/resource-list-empty.mustache'
    stateData.value = markRaw({ message: 'No results found' })
    showPagination.value = false
    return
  }

  state.value = 'items'
  itemsData.value = props.items.map(item => markRaw({
    ...item,
    emoji: props.emoji,
    isActive: item.index === props.selectedItem
  }))

  paginationData.value = markRaw({
    currentPage: props.currentPage,
    totalPages: props.totalPages,
    prevDisabled: props.currentPage === 1,
    nextDisabled: props.currentPage >= props.totalPages
  })

  showPagination.value = props.totalPages > 1
}

function attachEventListeners() {
  if (listContainerRef.value) {
    const items = listContainerRef.value.querySelectorAll('.resource-item')
    items.forEach((item, index) => {
      const itemData = props.items[index]
      if (itemData) {
        item.removeEventListener('click', handleItemClick)
        ;(item as any).__itemIndex = itemData.index
        item.addEventListener('click', handleItemClick)
      }
    })
  }

  if (paginationContainerRef.value) {
    const prevBtn = paginationContainerRef.value.querySelector('[data-action="prev"]')
    const nextBtn = paginationContainerRef.value.querySelector('[data-action="next"]')

    if (prevBtn) {
      prevBtn.removeEventListener('click', handlePrevClick)
      prevBtn.addEventListener('click', handlePrevClick)
    }
    if (nextBtn) {
      nextBtn.removeEventListener('click', handleNextClick)
      nextBtn.addEventListener('click', handleNextClick)
    }
  }
}

function handleItemClick(event: Event) {
  const itemIndex = (event.currentTarget as any).__itemIndex
  if (itemIndex) {
    emit('selectItem', itemIndex)
  }
}

function handlePrevClick() {
  emit('prevPage')
}

function handleNextClick() {
  emit('nextPage')
}

watch([() => props.items, () => props.loading, () => props.error, () => props.selectedItem, () => props.currentPage, () => props.totalPages], () => {
  updateState()
}, { immediate: true })

onMounted(() => {
  attachEventListeners()
})

onUpdated(() => {
  attachEventListeners()
})
</script>

<template>
  <aside class="resource-list">
    <div v-if="state !== 'items'" v-template="{
      template: stateTemplate,
      data: stateData
    }"></div>

    <template v-else>
      <div ref="listContainerRef" class="resource-list-items">
        <div
          v-for="item in itemsData"
          :key="item.index"
          class="resource-item"
          :class="{ active: item.isActive }"
          v-template="{ template: '/templates/resource-item.mustache', data: item }"
        ></div>
      </div>

      <div
        v-if="showPagination"
        ref="paginationContainerRef"
        v-template="{ template: '/templates/pagination.mustache', data: paginationData }"
      ></div>
    </template>
  </aside>
</template>
