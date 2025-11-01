/**
 * Integration Tests for Daily Word System
 * Tests the complete flow of daily word selection, game state persistence, and date transitions
 */

import { DailyWordSelector } from './dailyWordSelector'
import { GameStateManager, IDailyGameState } from './gameStateManager'
import { DailyGameManager } from './dailyGameManager'
import { LetterStatus } from './helpers'

// Mock the wordBankManager for consistent testing
const mockWordBankManager = {
  loadWordBank: jest.fn().mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER', 'HUIS', 'BOOM', 'VUUR', 'LIEF'])),
  getWordByIndex: jest.fn((index: number) => {
    const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER', 'HUIS', 'BOOM', 'VUUR', 'LIEF']
    return words[index % words.length] || 'WOORD'
  }),
  getWordCount: jest.fn().mockReturnValue(10),
  isValidWord: jest.fn().mockReturnValue(true)
}

jest.mock('./wordBank', () => ({
  wordBankManager: mockWordBankManager
}))

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
    get length() {
      return Object.keys(store).length
    },
    key: (index: number) => Object.keys(store)[index] || null
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

describe('Daily Word System Integration Tests', () => {
  let selector: DailyWordSelector
  let originalDateNow: () => number

  beforeEach(() => {
    selector = new DailyWordSelector()
    localStorageMock.clear()
    jest.clearAllMocks()
    
    // Reset mock implementations
    mockWordBankManager.getWordCount.mockReturnValue(10)
    mockWordBankManager.getWordByIndex.mockImplementation((index: number) => {
      const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER', 'HUIS', 'BOOM', 'VUUR', 'LIEF']
      return words[index % words.length] || 'WOORD'
    })
    mockWordBankManager.loadWordBank.mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER', 'HUIS', 'BOOM', 'VUUR', 'LIEF']))
    
    // Store original Date.now for restoration
    originalDateNow = Date.now
  })

  afterEach(() => {
    // Restore original Date.now
    Date.now = originalDateNow
  })

  describe('Daily Word Selection and Game State Integration', () => {
    it('should maintain consistent word selection across game sessions', async () => {
      // Mock a specific date
      const mockDate = new Date('2024-01-15T10:00:00Z')
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')

      // Get word for the first time
      const word1 = await selector.getCurrentWord()
      expect(word1).toBeDefined()
      expect(word1.length).toBe(5)

      // Create game state with this word
      const gameState = GameStateManager.createNewGameState('2024-01-15', word1)
      GameStateManager.saveGameState(gameState)

      // Create new selector instance (simulating app restart)
      const newSelector = new DailyWordSelector()
      const word2 = await newSelector.getCurrentWord()

      // Should get the same word
      expect(word2).toBe(word1)

      // Game state should still be valid
      const loadedState = GameStateManager.loadGameState('2024-01-15')
      expect(loadedState).not.toBeNull()
      expect(loadedState!.currentWord).toBe(word1)
    })

    it('should handle complete game flow with daily persistence', async () => {
      // Mock specific date
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')

      // Initialize daily game
      const currentWord = await selector.getCurrentWord()
      const gameState = DailyGameManager.initializeGameState(currentWord)

      expect(gameState.date).toBe('2024-01-15')
      expect(gameState.currentWord).toBe(currentWord)
      expect(gameState.completed).toBe(false)

      // Simulate game progress
      DailyGameManager.updateGameState({
        attempts: 3,
        guesses: ['WOORD', 'SPEEL', 'TEKEN'],
        currentAttempt: 3
      })

      // Complete the game
      DailyGameManager.completeGame(true, 3, ['WOORD', 'SPEEL', 'TEKEN'])

      // Verify completion status
      const completionStatus = DailyGameManager.getCurrentDateCompletionStatus()
      expect(completionStatus.completed).toBe(true)
      expect(completionStatus.won).toBe(true)
      expect(completionStatus.attempts).toBe(3)

      // Verify game access is blocked
      const accessValidation = DailyGameManager.validateGameAccess()
      expect(accessValidation.canPlay).toBe(false)
      expect(accessValidation.reason).toBe('already_completed')
    })
  })

  describe('Date Transition Handling', () => {
    it('should reset game state when date changes', async () => {
      // Start with day 1
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')
      
      const word1 = await selector.getCurrentWord()
      const gameState1 = DailyGameManager.initializeGameState(word1)
      
      // Make some progress
      DailyGameManager.updateGameState({
        attempts: 2,
        guesses: ['WOORD', 'SPEEL'],
        currentAttempt: 2
      })

      // Simulate date change to day 2
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-16')
      
      const word2 = await selector.getCurrentWord()
      expect(word2).not.toBe(word1) // Should be different word

      // Handle date change
      const dateChangeResult = DailyGameManager.handleDateChange(word2)
      expect(dateChangeResult.dateChanged).toBe(true)
      expect(dateChangeResult.newGameState).toBeDefined()
      expect(dateChangeResult.newGameState!.date).toBe('2024-01-16')
      expect(dateChangeResult.newGameState!.currentWord).toBe(word2)
      expect(dateChangeResult.newGameState!.attempts).toBe(0) // Reset
      expect(dateChangeResult.newGameState!.guesses).toEqual([]) // Reset

      // Previous day's state should still exist
      const previousDayState = GameStateManager.loadGameState('2024-01-15')
      expect(previousDayState).not.toBeNull()
      expect(previousDayState!.attempts).toBe(2)
    })

    it('should handle midnight transition correctly', async () => {
      // Mock time just before midnight
      const beforeMidnight = new Date('2024-01-15T23:59:30Z')
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')
      
      const word1 = await selector.getCurrentWord()
      const gameState = DailyGameManager.initializeGameState(word1)
      
      // Simulate some game progress
      DailyGameManager.updateGameState({
        attempts: 1,
        guesses: ['WOORD'],
        currentAttempt: 1
      })

      // Mock time just after midnight
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-16')
      
      // Check for date change
      const hasChanged = selector.checkForDateChange()
      expect(hasChanged).toBe(true)

      // Get new word for new day
      const word2 = await selector.getCurrentWord()
      expect(word2).not.toBe(word1)

      // Verify new game can be started
      const canPlay = DailyGameManager.canStartNewGame()
      expect(canPlay).toBe(true)
    })
  })

  describe('Error Recovery and Edge Cases', () => {
    it('should handle localStorage errors gracefully', async () => {
      // Mock localStorage to throw errors
      const originalSetItem = localStorageMock.setItem
      localStorageMock.setItem = jest.fn(() => {
        throw new DOMException('QuotaExceededError')
      })

      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')
      
      const currentWord = await selector.getCurrentWord()
      const gameState = DailyGameManager.initializeGameState(currentWord)

      // Should not throw error even when localStorage fails
      expect(() => {
        DailyGameManager.updateGameState({
          attempts: 1,
          guesses: ['WOORD']
        })
      }).not.toThrow()

      // Restore localStorage
      localStorageMock.setItem = originalSetItem
    })

    it('should handle invalid date scenarios', () => {
      // Mock invalid date
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('invalid-date')
      
      // Should not throw error and provide fallback
      expect(() => {
        const dateString = selector.getLocalDateString()
        expect(typeof dateString).toBe('string')
      }).not.toThrow()
    })

    it('should handle word bank loading failures', async () => {
      // Mock word bank to fail loading
      const { wordBankManager } = require('./wordBank')
      wordBankManager.loadWordBank.mockRejectedValueOnce(new Error('Network error'))
      wordBankManager.getWordByIndex.mockReturnValue('WOORD') // Fallback word

      const word = await selector.getCurrentWord()
      expect(word).toBe('WOORD') // Should get fallback word
    })
  })

  describe('Multi-Day Game State Persistence', () => {
    it('should maintain separate game states for different dates', async () => {
      // Day 1
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')
      const word1 = await selector.getCurrentWord()
      const gameState1 = DailyGameManager.initializeGameState(word1)
      DailyGameManager.updateGameState({
        attempts: 2,
        guesses: ['WOORD', 'SPEEL']
      })

      // Day 2
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-16')
      const word2 = await selector.getCurrentWord()
      DailyGameManager.handleDateChange(word2)
      const gameState2 = DailyGameManager.initializeGameState(word2)
      DailyGameManager.updateGameState({
        attempts: 1,
        guesses: ['TEKEN']
      })

      // Day 3
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-17')
      const word3 = await selector.getCurrentWord()
      DailyGameManager.handleDateChange(word3)
      const gameState3 = DailyGameManager.initializeGameState(word3)
      DailyGameManager.completeGame(true, 4, ['BRIEF', 'GROEN', 'WATER', 'HUIS'])

      // Verify all states are preserved
      const state1 = GameStateManager.loadGameState('2024-01-15')
      const state2 = GameStateManager.loadGameState('2024-01-16')
      const state3 = GameStateManager.loadGameState('2024-01-17')

      expect(state1!.attempts).toBe(2)
      expect(state1!.completed).toBe(false)
      
      expect(state2!.attempts).toBe(1)
      expect(state2!.completed).toBe(false)
      
      expect(state3!.attempts).toBe(4)
      expect(state3!.completed).toBe(true)
      expect(state3!.won).toBe(true)
    })
  })
})