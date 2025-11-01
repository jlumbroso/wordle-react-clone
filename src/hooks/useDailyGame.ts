import { useEffect, useState, useCallback } from "react"
import { DailyGameManager } from "../dailyGameManager"
import { IDailyGameState } from "../gameStateManager"
import { LetterStatus } from "../helpers"
import strings from "../strings"

export interface UseDailyGameReturn {
  gameState: IDailyGameState | null
  isGameCompleted: boolean
  canPlayToday: boolean
  completionData: {
    won: boolean
    attempts: number
    guesses: string[]
  } | null
  initializeGame: (currentWord: string) => IDailyGameState
  updateGameState: (updates: Partial<IDailyGameState>) => void
  completeGame: (won: boolean, attempts: number, guesses: string[]) => void
  checkForDateChange: (newWord: string) => boolean
  gameStats: {
    date: string
    hasPlayed: boolean
    completed: boolean
    won: boolean
    attempts: number
    guesses: string[]
  }
}

/**
 * Custom hook for managing daily game state and logic
 */
export function useDailyGame(): UseDailyGameReturn {
  const [gameState, setGameState] = useState<IDailyGameState | null>(null)
  const [isGameCompleted, setIsGameCompleted] = useState(false)
  const [canPlayToday, setCanPlayToday] = useState(true)
  const [completionData, setCompletionData] = useState<{
    won: boolean
    attempts: number
    guesses: string[]
  } | null>(null)

  // Initialize game access validation
  useEffect(() => {
    const accessValidation = DailyGameManager.validateGameAccess()
    setCanPlayToday(accessValidation.canPlay)
    
    if (!accessValidation.canPlay && accessValidation.completionData) {
      setCompletionData(accessValidation.completionData)
      setIsGameCompleted(true)
    }
  }, [])

  /**
   * Initialize the game with a specific word
   */
  const initializeGame = useCallback((currentWord: string): IDailyGameState => {
    const newGameState = DailyGameManager.initializeGameState(currentWord)
    setGameState(newGameState)
    setIsGameCompleted(newGameState.completed)
    
    if (newGameState.completed) {
      setCompletionData({
        won: newGameState.won,
        attempts: newGameState.attempts,
        guesses: newGameState.guesses
      })
      setCanPlayToday(false)
    }
    
    return newGameState
  }, [])

  /**
   * Update the current game state
   */
  const updateGameState = useCallback((updates: Partial<IDailyGameState>) => {
    if (!gameState) return

    try {
      DailyGameManager.updateGameState(updates)
      const updatedState = { ...gameState, ...updates }
      setGameState(updatedState)
      
      // Update completion status if game is now completed
      if (updates.completed !== undefined) {
        setIsGameCompleted(updates.completed)
        if (updates.completed) {
          setCanPlayToday(false)
          setCompletionData({
            won: updates.won || gameState.won,
            attempts: updates.attempts || gameState.attempts,
            guesses: updates.guesses || gameState.guesses
          })
        }
      }
    } catch (error) {
      console.error(strings.errors.updatingGameState, error)
    }
  }, [gameState])

  /**
   * Mark the game as completed
   */
  const completeGame = useCallback((won: boolean, attempts: number, guesses: string[]) => {
    try {
      DailyGameManager.completeGame(won, attempts, guesses)
      setIsGameCompleted(true)
      setCanPlayToday(false)
      setCompletionData({ won, attempts, guesses })
      
      // Update local state
      if (gameState) {
        setGameState({
          ...gameState,
          completed: true,
          won,
          attempts,
          guesses,
          gameOver: true
        })
      }
    } catch (error) {
      console.error(strings.errors.completingGame, error)
    }
  }, [gameState])

  /**
   * Check for date change and reset if needed
   */
  const checkForDateChange = useCallback((newWord: string): boolean => {
    const result = DailyGameManager.handleDateChange(newWord)
    
    if (result.dateChanged && result.newGameState) {
      setGameState(result.newGameState)
      setIsGameCompleted(false)
      setCanPlayToday(true)
      setCompletionData(null)
      return true
    }
    
    return false
  }, [])

  /**
   * Get current game statistics
   */
  const gameStats = DailyGameManager.getCurrentGameStats()

  return {
    gameState,
    isGameCompleted,
    canPlayToday,
    completionData,
    initializeGame,
    updateGameState,
    completeGame,
    checkForDateChange,
    gameStats
  }
}