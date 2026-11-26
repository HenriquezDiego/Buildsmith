import { createApp } from "vue";
import { createPinia } from "pinia";
import "virtual:uno.css";
import "@unocss/reset/tailwind.css";
import "./styles/loadout.css";
import App from "./App.vue";
import { i18n } from "./i18n";
import { router } from "./router";

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(i18n);
app.mount("#app");
