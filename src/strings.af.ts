/**
 * Afrikaans strings for internationalization
 * Example of how to add translations
 */

import { IStrings } from './strings'

// Afrikaans translations
export const afrikaansStrings: IStrings = {
  // App Title and Navigation
  appTitle: "Woordel 🌶️",
  viewStatistics: "📊",
  dismissNotification: "×",
  retry: "Probeer weer",

  // Game Messages
  wordNotFound: "Woord nie gevind nie",
  defaultWord: "WOORD",

  // Daily Word Notifications
  newDailyWordAvailable: "Nuwe daaglikse woord beskikbaar! Vandag se woord is gereed.",
  errorLoadingNewWord: "Fout met laai van nuwe daaglikse woord. Verfris asseblief die bladsy.",
  refreshPageMessage: "Verfris asseblief die bladsy.",

  // Word Bank Messages
  wordBankLoadSuccess: (count: number) => `Woordbank suksesvol gelaai met ${count} woorde!`,
  wordBankLoadFailed: (attempt: number, maxAttempts: number) =>
    `Kon nie woordbank laai nie (poging ${attempt}/${maxAttempts}). Probeer weer...`,
  wordBankRetryFailed: "Herprobeer het gefaal. Gaan jou internetverbinding na en probeer weer.",
  wordBankUsingBackup: (count: number) =>
    `Kon nie hoofwoordbank na 3 pogings laai nie. Gebruik rugsteunwoordlys met ${count} woorde.`,
  wordBankUsingEmbedded: (count: number) =>
    `Gebruik ingebedde woordlys met ${count} woorde (lêerlaai het gefaal)`,

  // Game Over Messages
  dailyWordelComplete: "Daaglikse Woordel Voltooi!",
  congratulations: "🎉 Geluk!",
  solvedInAttempts: (attempts: number) =>
    `Jy het vandag se Woordel in ${attempts} poging${attempts !== 1 ? 's' : ''} opgelos!`,
  betterLuckTomorrow: "Probeer môre weer!",
  youllGetNextOne: "Jy sal die volgende een kry!",
  todaysWord: "Vandag se woord:",
  statistics: "📊 Statistieke",
  comeBackTomorrow: "🕛 Kom môre terug vir 'n nuwe daaglikse uitdaging!",
  dailyChallengeInfo: "Elke dag bring 'n nuwe 5-letter Afrikaanse woord om te raai.",

  // Statistics
  overallPerformance: "Algehele Prestasie",
  played: "Gespeel",
  winRate: "Wen Koers",
  currentStreak: "Huidige Reeks",
  maxStreak: "Maks Reeks",
  guessDistribution: "Raai Verspreiding",
  averageGuesses: (avg: number) => `Gemiddelde raaiskote: ${avg}`,
  recentGames: "Onlangse Speletjies",
  lastSevenDays: "Laaste 7 Dae",
  noGamesPlayed: "Nog geen speletjies gespeel nie!",
  completeFirstGame: "Voltooi jou eerste daaglikse Woordel om statistieke te sien.",
  closeStatistics: "Statistieke",

  // Keyboard
  enter: "VOER IN",
  delete: "VEE UIT",

  // Date Formatting
  dateFormat: {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  },
  shortDateFormat: {
    month: 'short',
    day: 'numeric'
  },

  // Accessibility Labels
  a11y: {
    viewStatistics: "Statistieke",
    dismissNotification: "Maak kennisgewing toe",
    retryLoadingWordBank: "Probeer weer om woordbank te laai",
    closeStatistics: "Maak statistieke toe"
  },

  // Error Messages (for console/debugging)
  errors: {
    initializingGame: "Fout met initialiseer van spel:",
    updatingGameState: "Fout met opdatering van speltoestand:",
    completingGame: "Fout met voltooiing van spel:",
    loadingStatistics: "Fout met laai van statistieke:"
  }
}

export default afrikaansStrings