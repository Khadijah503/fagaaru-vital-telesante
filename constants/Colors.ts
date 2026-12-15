/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

export const Colors = {
  primary: '#2ED8B6',      // Vert menthe
  secondary: '#e6fcf7',    // Vert très clair pour les fonds secondaires
  text: '#111',            // Texte principal
  white: '#fff',
  danger: '#e74c3c',
  // Pour compatibilité avec ThemedView, ThemedText, etc.
  light: {
    background: '#fff',
    tint: '#2ED8B6',
    text: '#111',
    textSecondary: '#7f8c8d',
    border: '#e6fcf7',
    error: '#e74c3c',
  },
  dark: {
    background: '#000',
    tint: '#2ED8B6',
    text: '#fff',
    textSecondary: '#bdc3c7',
    border: '#333',
    error: '#e74c3c',
  },
};
