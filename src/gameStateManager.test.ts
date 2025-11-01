import { GameStateManager, IDailyGameState } from './gameStateManager'
import { LetterStatus } from './helpers'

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

describe('GameStateManager', () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  describe('createNewGameState', () => {
    it('should create a new game state with correct initial values', () => {
      const date = '2024-01-15'
      const word = 'HELLO'
      
      const gameState = GameStateManager.createNewGameState(date, word)
      
      expect(gameState.date).toBe(date)
      expect(gameState.currentWord).toBe(word)
      expect(gameState.completed).toBe(false)
      expect(gameState.won).toBe(false)
      expect(gameState.attempts).toBe(0)
      expect(gameState.guesses).toEqual([])
      expect(gameState.currentAttempt).toBe(0)
      expect(gameState.letterPos).toBe(0)
      expect(gameState.gameOver).toBe(false)
      expect(gameState.board).toHaveLength(6)
      expect(gameState.boardStatus).toHaveLength(6)
    })
  })

  describe('saveGameState and loadGameState', () => {
    it('should save and load game state correctly', () => {
      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: false,
        won: false,
        attempts: 2,
        guesses: ['HELLO', 'WORLD'],
        currentWord: 'TESTS',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 2,
        letterPos: 0,
        letterStatus: new Map([['H', LetterStatus.LetterAndPosition]]),
        gameOver: false
      }

      GameStateManager.saveGameState(gameState)
      const loadedState = GameStateManager.loadGameState('2024-01-15')

      expect(loadedState).not.toBeNull()
      expect(loadedState!.date).toBe(gameState.date)
      expect(loadedState!.attempts).toBe(gameState.attempts)
      expect(loadedState!.guesses).toEqual(gameState.guesses)
      expect(loadedState!.currentWord).toBe(gameState.currentWord)
      expect(loadedState!.letterStatus.get('H')).toBe(LetterStatus.LetterAndPosition)
    })

    it('should return null for non-existent game state', () => {
      const loadedState = GameStateManager.loadGameState('2024-01-16')
      expect(loadedState).toBeNull()
    })
  })

  describe('isGameCompleted', () => {
    it('should return false for non-existent game', () => {
      const isCompleted = GameStateManager.isGameCompleted('2024-01-15')
      expect(isCompleted).toBe(false)
    })

    it('should return true for completed game', () => {
      const gameState: IDailyGameState = {
        date: '2024-01-15',
        completed: true,
        won: true,
        attempts: 3,
        guesses: ['HELLO', 'WORLD', 'TESTS'],
        currentWord: 'TESTS',
        board: Array(6).fill(null).map(() => Array(5).fill("")),
        boardStatus: Array(6).fill(null).map(() => Array(5).fill(LetterStatus.Unknown)),
        currentAttempt: 3,
        letterPos: 0,
        letterStatus: new Map(),
        gameOver: true
      }

      GameStateManager.saveGameState(gameState)
      const isCompleted = GameStateManager.isGameCompleted('2024-01-15')
      expect(isCompleted).toBe(true)
    })
  })

  describe('getCurrentGameState', () => {
    it('should create new game state when none exists', () => {
      const currentWord = 'HELLO'
      const gameState = GameStateManager.getCurrentGameState(currentWord)
      
      expect(gameState.currentWord).toBe(currentWord)
      expect(gameState.completed).toBe(false)
      expect(gameState.attempts).toBe(0)
    })

    it('should return existing game state when available', () => {
      const existingState: IDailyGameState = {
        date: new Date().toLocaleDateString('en-CA'),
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

      GameStateManager.saveGameState(existingState)
      const gameState = GameStateManager.getCurrentGameState('WORLD')
      
      expect(gameState.attempts).toBe(1)
      expect(gameState.guesses).toEqual(['HELLO'])
    })
  })
})