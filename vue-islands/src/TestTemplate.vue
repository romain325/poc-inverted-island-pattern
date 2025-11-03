<script setup lang="ts">
const simpleData = { name: 'Vue' }
const asyncData = new Promise(resolve => 
  setTimeout(() => resolve({ name: 'Async Vue' }), 1000)
)
</script>

<template>
  <div>
    <h2>Template Directive Test</h2>
    <div v-once v-template="{ template: '/templates/helloworld.mustache', data: simpleData }"></div>
    <div v-once v-template="{ template: '/templates/helloworld.mustache', data: asyncData }"></div>
  </div>
</template>
