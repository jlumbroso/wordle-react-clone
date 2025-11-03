/**
 * English strings for internationalization (backup)
 * Original English strings saved for safekeeping
 */

export interface IStrings {
  // App Title and Navigation
  appTitle: string
  viewStatistics: string
  dismissNotification: string
  retry: string

  // Game Messages
  wordNotFound: string
  defaultWord: string
  
  // Daily Word Notifications
  newDailyWordAvailable: string
  errorLoadingNewWord: string
  refreshPageMessage: string
  
  // Word Bank Messages
  wordBankLoadSuccess: (count: number) => string
  wordBankLoadFailed: (attempt: number, maxAttempts: number) => string
  wordBankRetryFailed: string
  wordBankUsingBackup: (count: number) => string
  wordBankUsingEmbedded: (count: number) => string
  
  // Game Over Messages
  dailyWordelComplete: string
  congratulations: string
  solvedInAttempts: (attempts: number) => string
  betterLuckTomorrow: string
  youllGetNextOne: string
  todaysWord: string
  statistics: string
  comeBackTomorrow: string
  dailyChallengeInfo: string
  
  // Statistics
  overallPerformance: string
  played: string
  winRate: string
  currentStreak: string
  maxStreak: string
  guessDistribution: string
  averageGuesses: (avg: number) => string
  recentGames: string
  lastSevenDays: string
  noGamesPlayed: string
  completeFirstGame: string
  closeStatistics: string
  
  // Keyboard
  enter: string
  delete: string
  
  // Date Formatting
  dateFormat: {
    weekday: 'long' | 'short' | 'narrow'
    year: 'numeric' | '2-digit'
    month: 'long' | 'short' | 'narrow' | 'numeric' | '2-digit'
    day: 'numeric' | '2-digit'
  }
  shortDateFormat: {
    month: 'short' | 'long' | 'narrow' | 'numeric' | '2-digit'
    day: 'numeric' | '2-digit'
  }
  
  // Accessibility Labels
  a11y: {
    viewStatistics: string
    dismissNotification: string
    retryLoadingWordBank: string
    closeStatistics: string
  }
  
  // Error Messages (for console/debugging)
  errors: {
    initializingGame: string
    updatingGameState: string
    completingGame: string
    loadingStatistics: string
  }
}

// English strings (backup)
export const englishStrings: IStrings = {
  // App Title and Navigation
  appTitle: "Woordel 🌶️",
  viewStatistics: "📊",
  dismissNotification: "×",
  retry: "Retry",

  // Game Messages
  wordNotFound: "Word not found",
  defaultWord: "WOORD",
  
  // Daily Word Notifications
  newDailyWordAvailable: "New daily word available! Today's word is ready.",
  errorLoadingNewWord: "Error loading new daily word. Please refresh the page.",
  refreshPageMessage: "Please refresh the page.",
  
  // Word Bank Messages
  wordBankLoadSuccess: (count: number) => `Word bank loaded successfully with ${count} words!`,
  wordBankLoadFailed: (attempt: number, maxAttempts: number) => 
    `Failed to load word bank (attempt ${attempt}/${maxAttempts}). Retrying...`,
  wordBankRetryFailed: "Retry failed. Please check your internet connection and try again.",
  wordBankUsingBackup: (count: number) => 
    `Unable to load main word bank after 3 attempts. Using backup word list with ${count} words.`,
  wordBankUsingEmbedded: (count: number) => 
    `Using embedded word list with ${count} words (file loading failed)`,
  
  // Game Over Messages
  dailyWordelComplete: "Daily Woordel Complete!",
  congratulations: "🎉 Congratulations!",
  solvedInAttempts: (attempts: number) => 
    `You solved today's Woordel in ${attempts} attempt${attempts !== 1 ? 's' : ''}!`,
  betterLuckTomorrow: "Better luck tomorrow!",
  youllGetNextOne: "You'll get the next one!",
  todaysWord: "Today's word:",
  statistics: "📊 Statistics",
  comeBackTomorrow: "🕛 Come back tomorrow for a new daily challenge!",
  dailyChallengeInfo: "Each day brings a new 5-letter Afrikaans word to guess.",
  
  // Statistics
  overallPerformance: "Overall Performance",
  played: "Played",
  winRate: "Win Rate",
  currentStreak: "Current Streak",
  maxStreak: "Max Streak",
  guessDistribution: "Guess Distribution",
  averageGuesses: (avg: number) => `Average guesses: ${avg}`,
  recentGames: "Recent Games",
  lastSevenDays: "Last 7 Days",
  noGamesPlayed: "No games played yet!",
  completeFirstGame: "Complete your first daily Woordel to see statistics.",
  closeStatistics: "Statistics",
  
  // Keyboard
  enter: "ENTER",
  delete: "DELETE",
  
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
    viewStatistics: "View statistics",
    dismissNotification: "Dismiss notification",
    retryLoadingWordBank: "Retry loading word bank",
    closeStatistics: "Close statistics"
  },
  
  // Error Messages (for console/debugging)
  errors: {
    initializingGame: "Error initializing game:",
    updatingGameState: "Error updating game state:",
    completingGame: "Error completing game:",
    loadingStatistics: "Error loading statistics:"
  }
}

export default englishStrings