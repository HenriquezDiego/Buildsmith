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
        950: "#0a0c0e",
        900: "#12151a",
        800: "#1a1f26",
        700: "#2a3140",
        600: "#3d4658",
      },
      bone: {
        50: "#f4f1ea",
        100: "#e8e4d9",
        300: "#a8a295",
      },
      gold: {
        400: "#d4b56a",
        500: "#c4a35a",
        600: "#9a7b3c",
      },
      ember: {
        400: "#e8a04a",
        500: "#c45c2a",
        600: "#a3481f",
      },
      moss: {
        400: "#6a9a6e",
        500: "#3d6b4f",
      },
      resist: {
        fire: "#d45a3a",
        water: "#4a8fd4",
        thunder: "#d4c34a",
        ice: "#7ec8e8",
        dragon: "#9b6ad4",
      },
    },
    fontFamily: {
      display: '"Cinzel", "Times New Roman", serif',
      body: '"Source Sans 3", "Segoe UI", sans-serif',
    },
  },
});
