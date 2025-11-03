<script setup lang="ts">
import { markRaw, ref, watch } from 'vue'

interface Props {
  resourceType: string
  itemDetails: any | null
  loading: boolean
  selectedItem: string | null
}

const props = defineProps<Props>()

const templatePath = ref('/templates/detail-empty.mustache')
const templateData = ref(markRaw({ message: 'Select an item to view details' }))

function prepareTemplateData(details: any, type: string): any {
  if (!details) return null

  const baseData = { ...details }

  switch (type) {
    case 'spells':
      return markRaw({
        ...baseData,
        isCantrip: details.level === 0,
        componentsText: details.components?.join(', ') || '',
        classesText: details.classes?.map((c: any) => c.name).join(', ') || ''
      })
    case 'monsters':
      return markRaw({
        ...baseData,
        armorClass: details.armor_class?.[0]?.value || 'N/A'
      })
    case 'classes':
      return markRaw({
        ...baseData,
        proficienciesText: details.proficiencies?.map((p: any) => p.name).join(', ') || '',
        savingThrowsText: details.saving_throws?.map((s: any) => s.name).join(', ') || ''
      })
    case 'races':
      return markRaw({
        ...baseData,
        abilityBonusesText: details.ability_bonuses?.map((b: any) => `${b.ability_score.name} +${b.bonus}`).join(', ') || '',
        traitsText: details.traits?.map((t: any) => t.name).join(', ') || ''
      })
    default:
      return markRaw(baseData)
  }
}

function updateTemplate() {
  if (!props.selectedItem) {
    templatePath.value = '/templates/detail-empty.mustache'
    templateData.value = markRaw({ message: 'Select an item to view details' })
    return
  }

  if (props.loading) {
    templatePath.value = '/templates/detail-loading.mustache'
    templateData.value = markRaw({ message: 'Loading details...' })
    return
  }

  templatePath.value = `/templates/${props.resourceType.slice(0, -1)}-detail.mustache`
  templateData.value = props.itemDetails ? prepareTemplateData(props.itemDetails, props.resourceType) : markRaw({})
}

watch([() => props.itemDetails, () => props.loading, () => props.selectedItem], () => {
  updateTemplate()
}, { immediate: true })
</script>

<template>
  <div v-template="{ template: templatePath, data: templateData }"></div>
</template>
