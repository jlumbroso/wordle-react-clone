import { GameStateManager, IDailyGameState } from "./gameStateManager"

export class DailyGameManager {
  private static currentDate: string = ""
  private static gameState: IDailyGameState | null = null

  /**
   * Get the current local date in YYYY-MM-DD format
   */
  private static getCurrentDateString(): string {
    return new Date().toLocaleDateString('en-CA')
  }

  /**
   * Check if the current date has changed since last check
   */
  static checkForDateChange(): boolean {
    const newDate = this.getCurrentDateString()
    const dateChanged = this.currentDate !== "" && this.currentDate !== newDate
    this.currentDate = newDate
    return dateChanged
  }

  /**
   * Check if the current date has a completed game
   */
  static isCurrentDateCompleted(): boolean {
    const currentDate = this.getCurrentDateString()
    return GameStateManager.isGameCompleted(currentDate)
  }

  /**
   * Check if a game can be started for the current date
   */
  static canStartNewGame(): boolean {
    return !this.isCurrentDateCompleted()
  }

  /**
   * Get the completion status for the current date
   */
  static getCurrentDateCompletionStatus(): {
    completed: boolean
    won: boolean
    attempts: number
    guesses: string[]
  } {
    const currentDate = this.getCurrentDateString()
    const gameState = GameStateManager.loadGameState(currentDate)

    if (!gameState) {
      return {
        completed: false,
        won: false,
        attempts: 0,
        guesses: []
      }
    }

    return {
      completed: gameState.completed,
      won: gameState.won,
      attempts: gameState.attempts,
      guesses: gameState.guesses
    }
  }

  /**
   * Initialize or get the current game state
   */
  static initializeGameState(currentWord: string): IDailyGameState {
    const currentDate = this.getCurrentDateString()
    
    // Check if date has changed and reset if needed
    if (this.checkForDateChange() && this.gameState) {
      this.gameState = null
    }

    // Load or create game state
    if (!this.gameState) {
      this.gameState = GameStateManager.getCurrentGameState(currentWord)
    }

    return this.gameState
  }

  /**
   * Update the current game state
   */
  static updateGameState(updates: Partial<IDailyGameState>): void {
    if (!this.gameState) {
      throw new Error("No active game state to update")
    }

    // Update the in-memory state
    this.gameState = { ...this.gameState, ...updates }

    // Save to localStorage
    GameStateManager.saveGameState(this.gameState)
  }

  /**
   * Mark the current game as completed
   */
  static completeGame(won: boolean, finalAttempts: number, finalGuesses: string[]): void {
    if (!this.gameState) {
      throw new Error("No active game state to complete")
    }

    this.updateGameState({
      completed: true,
      won,
      attempts: finalAttempts,
      guesses: finalGuesses,
      gameOver: true
    })
  }

  /**
   * Reset game state for a new day
   */
  static resetForNewDay(newWord: string): IDailyGameState {
    this.gameState = GameStateManager.resetForNewDay(newWord)
    this.currentDate = this.getCurrentDateString()
    return this.gameState
  }

  /**
   * Get the current active game state
   */
  static getCurrentGameState(): IDailyGameState | null {
    return this.gameState
  }

  /**
   * Prevent multiple games per day by checking completion status
   */
  static validateGameAccess(): {
    canPlay: boolean
    reason?: string
    completionData?: {
      won: boolean
      attempts: number
      guesses: string[]
    }
  } {
    const completionStatus = this.getCurrentDateCompletionStatus()

    if (completionStatus.completed) {
      return {
        canPlay: false,
        reason: "already_completed",
        completionData: {
          won: completionStatus.won,
          attempts: completionStatus.attempts,
          guesses: completionStatus.guesses
        }
      }
    }

    return { canPlay: true }
  }

  /**
   * Handle date change detection and automatic reset
   */
  static handleDateChange(newWord: string): {
    dateChanged: boolean
    newGameState?: IDailyGameState
  } {
    const dateChanged = this.checkForDateChange()

    if (dateChanged) {
      const newGameState = this.resetForNewDay(newWord)
      return {
        dateChanged: true,
        newGameState
      }
    }

    return { dateChanged: false }
  }

  /**
   * Get game statistics for the current date
   */
  static getCurrentGameStats(): {
    date: string
    hasPlayed: boolean
    completed: boolean
    won: boolean
    attempts: number
    guesses: string[]
  } {
    const currentDate = this.getCurrentDateString()
    const gameState = GameStateManager.loadGameState(currentDate)

    if (!gameState) {
      return {
        date: currentDate,
        hasPlayed: false,
        completed: false,
        won: false,
        attempts: 0,
        guesses: []
      }
    }

    return {
      date: currentDate,
      hasPlayed: gameState.attempts > 0 || gameState.guesses.length > 0,
      completed: gameState.completed,
      won: gameState.won,
      attempts: gameState.attempts,
      guesses: gameState.guesses
    }
  }

  /**
   * Clean up and prepare for app shutdown
   */
  static cleanup(): void {
    if (this.gameState) {
      GameStateManager.saveGameState(this.gameState)
    }
  }
}