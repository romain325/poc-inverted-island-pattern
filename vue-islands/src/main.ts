import { createApp } from 'vue'
import '@picocss/pico/css/pico.min.css'
import './style.css'
import App from './App.vue'
import { templateDirective } from './hooks/template'

const app = createApp(App)

app.directive('template', templateDirective)

app.mount('#app')
