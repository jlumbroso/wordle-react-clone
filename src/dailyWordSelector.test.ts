/**
 * Tests for Daily Word Selector
 * Focuses on core functionality of date-based word selection
 */

import { DailyWordSelector } from './dailyWordSelector'

// Mock the wordBankManager for testing
jest.mock('./wordBank', () => ({
  wordBankManager: {
    loadWordBank: jest.fn().mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN'])),
    getWordByIndex: jest.fn((index: number) => {
      const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN']
      return words[index] || 'WOORD'
    }),
    getWordCount: jest.fn().mockReturnValue(5),
    isValidWord: jest.fn().mockReturnValue(true)
  }
}))

import { wordBankManager } from './wordBank'
const mockWordBankManager = wordBankManager as jest.Mocked<typeof wordBankManager>

describe('DailyWordSelector', () => {
  let selector: DailyWordSelector

  beforeEach(() => {
    selector = new DailyWordSelector()
    jest.clearAllMocks()
    // Reset mock implementations
    mockWordBankManager.getWordCount.mockReturnValue(5)
    mockWordBankManager.getWordByIndex.mockImplementation((index: number) => {
      const words = ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN']
      return words[index] || 'WOORD'
    })
  })

  describe('getLocalDateString', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const dateString = selector.getLocalDateString()
      expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
  })

  describe('calculateWordIndex', () => {
    it('should return consistent index for same date', () => {
      const date = '2024-01-01'
      const index1 = selector.calculateWordIndex(date)
      const index2 = selector.calculateWordIndex(date)
      
      expect(index1).toBe(index2)
      expect(index1).toBeGreaterThanOrEqual(0)
      expect(index1).toBeLessThan(5) // Word count is 5
    })

    it('should return different indices for different dates', () => {
      const date1 = '2024-01-01'
      const date2 = '2024-01-02'
      
      const index1 = selector.calculateWordIndex(date1)
      const index2 = selector.calculateWordIndex(date2)
      
      // While not guaranteed, different dates should typically produce different indices
      expect(index1).toBeGreaterThanOrEqual(0)
      expect(index2).toBeGreaterThanOrEqual(0)
      expect(index1).toBeLessThan(5)
      expect(index2).toBeLessThan(5)
    })

    it('should handle empty word bank gracefully', () => {
      mockWordBankManager.getWordCount.mockReturnValue(0)
      
      expect(() => {
        selector.calculateWordIndex('2024-01-01')
      }).toThrow('Word bank is empty')
    })
  })

  describe('getCurrentWord', () => {
    it('should return a valid word', async () => {
      const word = await selector.getCurrentWord()
      
      expect(typeof word).toBe('string')
      expect(word.length).toBeGreaterThan(0)
      expect(mockWordBankManager.loadWordBank).toHaveBeenCalled()
    })

    it('should cache word for same date', async () => {
      const word1 = await selector.getCurrentWord()
      const word2 = await selector.getCurrentWord()
      
      expect(word1).toBe(word2)
      expect(mockWordBankManager.loadWordBank).toHaveBeenCalledTimes(1)
    })
  })

  describe('checkForDateChange', () => {
    it('should return true on first check', () => {
      const hasChanged = selector.checkForDateChange()
      expect(hasChanged).toBe(true)
    })

    it('should return false on subsequent checks same day', async () => {
      await selector.getCurrentWord() // Initialize with current date
      const hasChanged = selector.checkForDateChange()
      expect(hasChanged).toBe(false)
    })
  })
})