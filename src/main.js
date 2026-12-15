import { createApp } from 'vue'

import App from './App.vue'
import Vue3Toastify from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import {pinia} from "@/plugins/pinia";
import vuetify from "@/plugins/vuetify";
import router from "@/router";

import '@/styles/main.css'

const app = createApp(App)
app.use(pinia)
app.use(router)
app.use(vuetify)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: 'top-right',
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
})


app.mount('#app')
