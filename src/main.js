import { createApp } from 'vue'
import { createPinia } from 'pinia' // 1. Import
import App from './App.vue'
import router from './router' // A router is necessary for pages

const app = createApp(App)

app.use(createPinia()) // 2. Use Pinia
app.use(router)

app.mount('#app')
