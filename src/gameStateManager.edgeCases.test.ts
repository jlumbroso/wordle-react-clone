/**
 * Edge Case Tests for Game State Manager
 * Focuses on localStorage edge cases, data corruption, and error recovery
 */

import { GameStateManager, IDailyGameState } from './gameStateManager'
import { LetterStatus } from './helpers'

// Mock localStorage with enhanced error simulation
const createMockLocalStorage = () => {
  let store: Record<string, string> = {}
  let shouldThrowQuotaError = false
  let shouldThrowSecurityError = false
  let shouldThrowGenericError = false

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      if (shouldThrowQuotaError) {
        const error = new DOMException('QuotaExceededError', 'QuotaExceededError')
        Object.defineProperty(error, 'code', { value: 22, writable: false })
        throw error
      }
      if (shouldThrowSecurityError) {
        const error = new DOMException('SecurityError', 'SecurityError')
        Object.defineProperty(error, 'code', { value: 18, writable: false })
        throw error
      }
      if (shouldThrowGenericError) {
        throw new Error('Generic storage error')
      }
      store[key] = value
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key]
    }),
    clear: jest.fn(() => {
      store = {}
    }),
    get length() {
      return Object.keys(store).length
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null),
    // Test utilities
    _setStore: (newStore: Record<string, string>) => { store = newStore },
    _getStore: () => store,
    _triggerQuotaError: (should: boolean) => { shouldThrowQuotaError = should },
    _triggerSecurityError: (should: boolean) => { shouldThrowSecurityError = should },
    _triggerGenericError: (should: boolean) => { shouldThrowGenericError = should }
  }
}

const mockLocalStorage = createMockLocalStorage()

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('GameStateManager Edge Cases', () => {
  beforeEach(() => {
    mockLocalStorage.clear()
    mockLocalStorage._triggerQuotaError(false)
    mockLocalStorage._triggerSecurityError(false)
    mockLocalStorage._triggerGenericError(false)
    jest.clearAllMocks()
  })

  describe('localStorage Error Handling', () => {
    it('should handle QuotaExceededError with cleanup', () => {
      // Create some old game states
      const oldStates = {
        'wordle-afrikaans-2023-12-01': JSON.stringify({ date: '2023-12-01', completed: true }),
        'wordle-afrikaans-2023-12-15': JSON.stringify({ date: '2023-12-15', completed: true }),
        'wordle-afrikaans-2024-01-01': JSON.stringify({ date: '2024-01-01', completed: false })
      }
      mockLocalStorage._setStore(oldStates)

      // Mock current date
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue('2024-01-15')

      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['HELLO'],
        currentWord: 'WORLD',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: false
      }

      // First save should trigger quota error
      mockLocalStorage._triggerQuotaError(true)
      
      // Should not throw error
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()

      // Should have attempted cleanup (removeItem calls for old states)
      expect(mockLocalStorage.removeItem).toHaveBeenCalled()
    })

    it('should handle SecurityError gracefully', () => {
      mockLocalStorage._triggerSecurityError(true)
      
      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['HELLO'],
        currentWord: 'WORLD',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: false
      }

      // Should not throw error
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
    })

    it('should handle generic storage errors', () => {
      mockLocalStorage._triggerGenericError(true)
      
      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['HELLO'],
        currentWord: 'WORLD',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: false
      }

      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
    })

    it('should handle localStorage unavailability', () => {
      // Mock localStorage to be completely unavailable
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        configurable: true
      })

      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['HELLO'],
        currentWord: 'WORLD',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: false
      }

      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()

      const loadedState = GameStateManager.loadGameState('2024-01-15')
      expect(loadedState).toBeNull()

      // Restore localStorage
      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        configurable: true
      })
    })
  })

  describe('Data Corruption and Invalid States', () => {
    it('should handle corrupted JSON data', () => {
      mockLocalStorage._setStore({
        'wordle-afrikaans-2024-01-15': 'invalid-json-data{'
      })

      const loadedState = GameStateManager.loadGameState('2024-01-15')
      expect(loadedState).toBeNull()
      
      // Should have removed the corrupted data
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('wordle-afrikaans-2024-01-15')
    })

    it('should handle missing required fields', () => {
      const invalidStates = [
        { date: '2024-01-15' }, // Missing other required fields
        { completed: true, won: false }, // Missing date
        { date: '2024-01-15', completed: 'not-boolean' }, // Wrong type
        { date: '2024-01-15', completed: true, attempts: 'not-number' }, // Wrong type
        null, // Null state
        'not-an-object' // String instead of object
      ]

      invalidStates.forEach((invalidState, index) => {
        const key = `wordle-afrikaans-2024-01-${String(index + 1).padStart(2, '0')}`
        mockLocalStorage._setStore({
          [key]: JSON.stringify(invalidState)
        })

        const loadedState = GameStateManager.loadGameState(`2024-01-${String(index + 1).padStart(2, '0')}`)
        expect(loadedState).toBeNull()
      })
    })

    it('should handle malformed letterStatus data', () => {
      const stateWithBadLetterStatus = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 1,
        guesses: ['HELLO'],
        currentWord: 'WORLD',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 1,
        letterPos: 0,
        letterStatus: 'not-a-map-or-object', // Invalid letterStatus
        gameOver: false
      }

      mockLocalStorage._setStore({
        'wordle-afrikaans-2024-01-15': JSON.stringify(stateWithBadLetterStatus)
      })

      const loadedState = GameStateManager.loadGameState('2024-01-15')
      expect(loadedState).not.toBeNull()
      expect(loadedState!.letterStatus).toBeInstanceOf(Map)
    })
  })

  describe('Date Handling Edge Cases', () => {
    it('should handle invalid date formats in storage keys', () => {
      // Create states with invalid date formats
      const invalidDateStates = {
        'wordle-afrikaans-invalid-date': JSON.stringify({ date: 'invalid-date', completed: true }),
        'wordle-afrikaans-2024/01/15': JSON.stringify({ date: '2024/01/15', completed: true }),
        'wordle-afrikaans-24-01-15': JSON.stringify({ date: '24-01-15', completed: true })
      }
      mockLocalStorage._setStore(invalidDateStates)

      // Should handle cleanup without errors
      expect(() => {
        // Trigger cleanup by causing quota error
        mockLocalStorage._triggerQuotaError(true)
        const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
    })

    it('should handle date calculation failures', () => {
      // Mock Date methods to fail
      const originalToLocaleDateString = Date.prototype.toLocaleDateString
      Date.prototype.toLocaleDateString = jest.fn(() => {
        throw new Error('Date calculation failed')
      })

      // Should not throw and should provide fallback
      expect(() => {
        const gameState = GameStateManager.getCurrentGameState('HELLO')
        expect(gameState).toBeDefined()
        expect(gameState.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }).not.toThrow()

      // Restore original method
      Date.prototype.toLocaleDateString = originalToLocaleDateString
    })
  })

  describe('Storage Cleanup Edge Cases', () => {
    it('should handle cleanup when no old states exist', () => {
      // Empty storage
      mockLocalStorage._setStore({})
      
      // Trigger quota error to initiate cleanup
      mockLocalStorage._triggerQuotaError(true)
      
      const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
      
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
    })

    it('should handle cleanup when all states are recent', () => {
      // Create only recent states (within 30 days)
      const recentDate = new Date()
      const recentStates: Record<string, string> = {}
      
      for (let i = 0; i < 5; i++) {
        const date = new Date(recentDate.getTime() - (i * 24 * 60 * 60 * 1000))
        const dateString = date.toLocaleDateString('en-CA')
        recentStates[`wordle-afrikaans-${dateString}`] = JSON.stringify({
          date: dateString,
          completed: true
        })
      }
      
      mockLocalStorage._setStore(recentStates)
      
      // Trigger quota error
      mockLocalStorage._triggerQuotaError(true)
      
      const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
      
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
    })

    it('should handle emergency cleanup when regular cleanup fails', () => {
      // Create many old states
      const manyOldStates: Record<string, string> = {}
      for (let i = 1; i <= 50; i++) {
        manyOldStates[`wordle-afrikaans-2023-01-${String(i).padStart(2, '0')}`] = JSON.stringify({
          date: `2023-01-${String(i).padStart(2, '0')}`,
          completed: true
        })
      }
      
      mockLocalStorage._setStore(manyOldStates)
      
      // Mock removeItem to fail for regular cleanup
      const originalRemoveItem = mockLocalStorage.removeItem
      let removeCallCount = 0
      mockLocalStorage.removeItem = jest.fn((key: string) => {
        removeCallCount++
        if (removeCallCount <= 10) {
          throw new Error('Remove failed')
        }
        delete mockLocalStorage._getStore()[key]
      })
      
      // Trigger quota error
      mockLocalStorage._triggerQuotaError(true)
      
      const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
      
      expect(() => {
        GameStateManager.saveGameState(gameState)
      }).not.toThrow()
      
      // Restore original removeItem
      mockLocalStorage.removeItem = originalRemoveItem
    })
  })

  describe('Legacy State Migration Edge Cases', () => {
    it('should handle corrupted legacy state', () => {
      mockLocalStorage._setStore({
        'wordle-game-state': 'corrupted-json{'
      })

      expect(() => {
        GameStateManager.migrateLegacyState()
      }).not.toThrow()
    })

    it('should handle legacy state with missing fields', () => {
      const incompleteLegacyState = {
        currAttempt: { attempt: 2 }
        // Missing other fields
      }

      mockLocalStorage._setStore({
        'wordle-game-state': JSON.stringify(incompleteLegacyState)
      })

      expect(() => {
        GameStateManager.migrateLegacyState()
      }).not.toThrow()
    })

    it('should not migrate legacy state with no progress', () => {
      const noProgressLegacyState = {
        currAttempt: { attempt: 0, letterPos: 0 },
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        gameOver: { gameOver: false, guessedWord: false }
      }

      mockLocalStorage._setStore({
        'wordle-game-state': JSON.stringify(noProgressLegacyState)
      })

      GameStateManager.migrateLegacyState()

      // Should not have created a new state since there was no progress
      const currentDate = new Date().toLocaleDateString('en-CA')
      const migratedState = GameStateManager.loadGameState(currentDate)
      expect(migratedState).toBeNull()
    })
  })

  describe('Concurrent Access Simulation', () => {
    it('should handle rapid save/load operations', () => {
      const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
      
      // Simulate rapid operations
      for (let i = 0; i < 10; i++) {
        gameState.attempts = i
        GameStateManager.saveGameState(gameState)
        
        const loadedState = GameStateManager.loadGameState('2024-01-15')
        expect(loadedState).not.toBeNull()
        expect(loadedState!.attempts).toBe(i)
      }
    })

    it('should handle save operations during storage errors', () => {
      const gameState = GameStateManager.createNewGameState('2024-01-15', 'HELLO')
      
      // Alternate between working and failing storage
      for (let i = 0; i < 5; i++) {
        mockLocalStorage._triggerGenericError(i % 2 === 0)
        
        expect(() => {
          gameState.attempts = i
          GameStateManager.saveGameState(gameState)
        }).not.toThrow()
      }
    })
  })
})