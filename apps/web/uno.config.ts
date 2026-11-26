import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetUno,
} from "unocss";

export default defineConfig({
  presets: [presetUno(), presetAttributify(), presetIcons()],
  theme: {
    colors: {
      ink: {
        950: "#0c1210",
        900: "#121a17",
        700: "#2a3a34",
      },
      bone: {
        100: "#e8efe9",
        300: "#c5d4c9",
      },
      ember: {
        500: "#c45c2a",
        600: "#a3481f",
      },
      moss: {
        500: "#3d6b4f",
      },
    },
    fontFamily: {
      display: '"DM Serif Display", "Times New Roman", serif',
      body: '"Source Sans 3", "Segoe UI", sans-serif',
    },
  },
});
