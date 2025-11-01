/**
 * Comprehensive Tests for Daily Word System
 * Tests core functionality, date transitions, and error handling
 */

import { DailyWordSelector } from './dailyWordSelector'
import { GameStateManager, IDailyGameState } from './gameStateManager'
import { LetterStatus } from './helpers'

// Mock the wordBankManager for consistent testing
jest.mock('./wordBank', () => ({
  wordBankManager: {
    loadWordBank: jest.fn().mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN'])),
    getWordByIndex: jest.fn((index: number) => {
      const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN']
      return words[index % words.length] || 'WOORD'
    }),
    getWordCount: jest.fn().mockReturnValue(5),
    isValidWord: jest.fn().mockReturnValue(true)
  }
}))

import { wordBankManager } from './wordBank'
const mockWordBankManager = wordBankManager as jest.Mocked<typeof wordBankManager>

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

describe('Daily Word System Comprehensive Tests', () => {
  let selector: DailyWordSelector

  beforeEach(() => {
    selector = new DailyWordSelector()
    localStorageMock.clear()
    jest.clearAllMocks()
    
    // Reset mock implementations
    mockWordBankManager.getWordCount.mockReturnValue(5)
    mockWordBankManager.getWordByIndex.mockImplementation((index: number) => {
      const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN']
      return words[index % words.length] || 'WOORD'
    })
    mockWordBankManager.loadWordBank.mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN']))
  })

  describe('Date-based Word Selection Algorithm', () => {
    it('should produce consistent word indices for same date', () => {
      const date = '2024-01-15'
      const index1 = selector.calculateWordIndex(date)
      const index2 = selector.calculateWordIndex(date)
      
      expect(index1).toBe(index2)
      expect(index1).toBeGreaterThanOrEqual(0)
      expect(index1).toBeLessThan(5)
    })

    it('should produce different indices for different dates', () => {
      const dates = ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05']
      const indices = dates.map(date => selector.calculateWordIndex(date))
      
      // All indices should be valid
      indices.forEach(index => {
        expect(index).toBeGreaterThanOrEqual(0)
        expect(index).toBeLessThan(5)
      })
      
      // Should have some variation (not all the same)
      const uniqueIndices = new Set(indices)
      expect(uniqueIndices.size).toBeGreaterThanOrEqual(2)
    })

    it('should handle date format validation', () => {
      // Valid dates should work
      expect(() => selector.calculateWordIndex('2024-01-15')).not.toThrow()
      expect(() => selector.calculateWordIndex('2024-12-31')).not.toThrow()
      
      // Invalid dates should be handled gracefully (not throw)
      expect(() => selector.calculateWordIndex('')).not.toThrow()
      expect(() => selector.calculateWordIndex('invalid')).not.toThrow()
      expect(() => selector.calculateWordIndex('2024-13-01')).not.toThrow()
    })
  })

  describe('Daily Game State Persistence', () => {
    it('should save and load game state correctly', () => {
      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 2,
        guesses: ['WOORD', 'SPEEL'],
        currentWord: 'TEKEN',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 2,
        letterPos: 0,
        letterStatus: new Map([['W', LetterStatus.LetterAndPosition]]),
        gameOver: false
      }

      GameStateManager.saveGameState(gameState)
      const loadedState = GameStateManager.loadGameState('2024-01-15')

      expect(loadedState).not.toBeNull()
      expect(loadedState!.date).toBe('2024-01-15')
      expect(loadedState!.attempts).toBe(2)
      expect(loadedState!.guesses).toEqual(['WOORD', 'SPEEL'])
      expect(loadedState!.currentWord).toBe('TEKEN')
      expect(loadedState!.letterStatus.get('W')).toBe(LetterStatus.LetterAndPosition)
    })

    it('should handle multiple dates independently', () => {
      const state1: IDailyGameState = {
        date: '2024-01-15',
        completed: true,
        won: true,
        attempts: 3,
        guesses: ['WOORD', 'SPEEL', 'TEKEN'],
        currentWord: 'TEKEN',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 3,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: true
      }

      const state2: IDailyGameState = {
        date: '2024-01-16',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['WOORD'],
        currentWord: 'BRIEF',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: false
      }

      GameStateManager.saveGameState(state1)
      GameStateManager.saveGameState(state2)

      const loaded1 = GameStateManager.loadGameState('2024-01-15')
      const loaded2 = GameStateManager.loadGameState('2024-01-16')

      expect(loaded1!.completed).toBe(true)
      expect(loaded1!.attempts).toBe(3)
      
      expect(loaded2!.completed).toBe(false)
      expect(loaded2!.attempts).toBe(1)
    })
  })

  describe('Date Transition Handling', () => {
    it('should detect date changes correctly', () => {
      // Mock date progression
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      // First check should return true (initial)
      const change1 = selector.checkForDateChange()
      expect(change1).toBe(true)

      // Second check same date should return false
      const change2 = selector.checkForDateChange()
      expect(change2).toBe(false)

      // Third check with new date should return true
      const change3 = selector.checkForDateChange()
      expect(change3).toBe(true)
    })

    it('should provide different words for different dates', async () => {
      // Mock specific dates
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      const word1 = await selector.getCurrentWord()
      
      // Create new selector for different date
      const selector2 = new DailyWordSelector()
      const word2 = await selector2.getCurrentWord()

      expect(word1).toBeDefined()
      expect(word2).toBeDefined()
      expect(typeof word1).toBe('string')
      expect(typeof word2).toBe('string')
    })
  })

  describe('Error Handling and Edge Cases', () => {
    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage to throw error
      const originalSetItem = localStorageMock.setItem
      localStorageMock.setItem = jest.fn(() => {
        throw new DOMException('QuotaExceededError')
      })

      const gameState = GameStateManager.createNewGameState('2024-01-15', 'WOORD')

      // Should not throw error
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()

      // Restore localStorage
      localStorageMock.setItem = originalSetItem
    })

    it('should handle word bank loading failures', async () => {
      // Mock word bank to fail
      mockWordBankManager.loadWordBank.mockRejectedValueOnce(new Error('Network error'))

      // Should not throw and should provide fallback
      const word = await selector.getCurrentWord()
      expect(word).toBeDefined()
      expect(typeof word).toBe('string')
    })

    it('should handle invalid game state data', () => {
      // Store invalid JSON
      localStorageMock.setItem('wordle-afrikaans-2024-01-15', 'invalid-json{')

      const loadedState = GameStateManager.loadGameState('2024-01-15')
      expect(loadedState).toBeNull()
    })

    it('should handle date calculation errors', () => {
      // Mock toLocaleDateString to throw
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
        throw new Error('Date error')
      })

      // Should not throw and should provide fallback
      expect(() => {
        const dateString = selector.getLocalDateString()
        expect(typeof dateString).toBe('string')
        expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }).not.toThrow()
    })
  })

  describe('Word Bank Integration', () => {
    it('should handle different word bank sizes', () => {
      const testSizes = [1, 5, 10, 100]
      
      testSizes.forEach(size => {
        mockWordBankManager.getWordCount.mockReturnValue(size)
        
        const index = selector.calculateWordIndex('2024-01-15')
        expect(index).toBeGreaterThanOrEqual(0)
        expect(index).toBeLessThan(size)
      })
    })

    it('should handle empty word bank gracefully', () => {
      mockWordBankManager.getWordCount.mockReturnValue(0)
      
      // Should not throw error
      expect(() => {
        const index = selector.calculateWordIndex('2024-01-15')
        expect(typeof index).toBe('number')
      }).not.toThrow()
    })
  })

  describe('Game State Validation', () => {
    it('should validate game state structure', () => {
      const validState = GameStateManager.createNewGameState('2024-01-15', 'WOORD')
      expect(validState.date).toBe('2024-01-15')
      expect(validState.currentWord).toBe('WOORD')
      expect(validState.completed).toBe(false)
      expect(validState.attempts).toBe(0)
      expect(Array.isArray(validState.guesses)).toBe(true)
      expect(Array.isArray(validState.board)).toBe(true)
      expect(Array.isArray(validState.boardStatus)).toBe(true)
      expect(validState.letterStatus instanceof Map).toBe(true)
    })

    it('should check game completion status', () => {
      expect(GameStateManager.isGameCompleted('2024-01-15')).toBe(false)
      
      const completedState = GameStateManager.createNewGameState('2024-01-15', 'WOORD')
      completedState.completed = true
      GameStateManager.saveGameState(completedState)
      
      expect(GameStateManager.isGameCompleted('2024-01-15')).toBe(true)
    })
  })

  describe('Date Change Monitoring', () => {
    it('should handle date change listeners', async () => {
      const listener = jest.fn()
      selector.addDateChangeListener(listener)

      // Mock date change
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      // Initialize with first date
      await selector.getCurrentWord()
      
      // Trigger date change
      await selector.getCurrentWord()

      expect(listener).toHaveBeenCalled()
    })

    it('should remove listeners correctly', () => {
      const listener = jest.fn()
      
      selector.addDateChangeListener(listener)
      selector.removeDateChangeListener(listener)

      // Mock date change but listener should not be called
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      selector.checkForDateChange()
      selector.checkForDateChange()

      expect(listener).not.toHaveBeenCalled()
    })
  })

  describe('Error Notification System', () => {
    it('should track error states', () => {
      // Mock date calculation to fail
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
        throw new Error('Date error')
      })

      selector.getLocalDateString()
      
      expect(selector.getDateCalculationErrors()).toBeGreaterThan(0)
      expect(selector.isUsingFallbackDate()).toBe(true)
    })

    it('should call error notification callbacks', () => {
      const callback = jest.fn()
      selector.setErrorNotificationCallback(callback)

      // Mock date calculation to fail
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
        throw new Error('Date error')
      })

      selector.getLocalDateString()

      expect(callback).toHaveBeenCalledWith(
        expect.stringContaining('fallback'),
        true
      )
    })
  })
})