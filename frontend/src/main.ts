import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import PrimeVue from 'primevue/config';

const app = createApp(App)

app.use(router)
app.use(PrimeVue, {
    unstyled: true
})

import './assets/globals.css'
import './assets/style.css'

app.mount('#app')
