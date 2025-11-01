/**
 * Edge Case Tests for Daily Word Selector
 * Focuses on timezone handling, date transitions, and error scenarios
 */

import { DailyWordSelector } from './dailyWordSelector'

// Mock the wordBankManager for testing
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

describe('DailyWordSelector Edge Cases', () => {
  let selector: DailyWordSelector
  let originalDateNow: () => number
  let originalToLocaleDateString: (locales?: string | string[], options?: Intl.DateTimeFormatOptions) => string

  beforeEach(() => {
    selector = new DailyWordSelector()
    jest.clearAllMocks()
    
    // Store original methods for restoration
    originalDateNow = Date.now
    originalToLocaleDateString = Date.prototype.toLocaleDateString
  })

  afterEach(() => {
    // Restore original methods
    Date.now = originalDateNow
    Date.prototype.toLocaleDateString = originalToLocaleDateString
  })

  describe('Timezone and Date Handling Edge Cases', () => {
    it('should handle timezone offset changes (DST transitions)', () => {
      // Mock different timezone scenarios
      const testCases = [
        { mockDate: '2024-03-10', description: 'Spring DST transition' },
        { mockDate: '2024-11-03', description: 'Fall DST transition' },
        { mockDate: '2024-12-31', description: 'Year boundary' },
        { mockDate: '2024-02-29', description: 'Leap year day' }
      ]

      testCases.forEach(({ mockDate, description }) => {
        jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue(mockDate)
        
        const dateString = selector.getLocalDateString()
        expect(dateString).toBe(mockDate)
        expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        
        // Should produce consistent word index
        const index1 = selector.calculateWordIndex(dateString)
        const index2 = selector.calculateWordIndex(dateString)
        expect(index1).toBe(index2)
        expect(index1).toBeGreaterThanOrEqual(0)
        expect(index1).toBeLessThan(5)
      })
    })

    it('should handle invalid toLocaleDateString responses', () => {
      // Test various invalid responses
      const invalidResponses = [
        'invalid-format',
        '24-01-15', // Wrong format
        '2024/01/15', // Wrong separator
        '', // Empty string
        null as any, // Null
        undefined as any // Undefined
      ]

      invalidResponses.forEach(invalidResponse => {
        jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue(invalidResponse)
        
        // Should not throw and should provide fallback
        expect(() => {
          const dateString = selector.getLocalDateString()
          expect(typeof dateString).toBe('string')
          expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        }).not.toThrow()
      })
    })

    it('should handle Date constructor failures', () => {
      // Mock Date constructor to throw
      const OriginalDate = global.Date
      global.Date = jest.fn(() => {
        throw new Error('Date constructor failed')
      }) as any
      
      // Add static methods that might be needed
      global.Date.now = OriginalDate.now
      global.Date.UTC = OriginalDate.UTC
      global.Date.parse = OriginalDate.parse

      expect(() => {
        const dateString = selector.getLocalDateString()
        expect(typeof dateString).toBe('string')
      }).not.toThrow()

      // Restore original Date
      global.Date = OriginalDate
    })

    it('should handle extreme date values', () => {
      const extremeDates = [
        '1970-01-01', // Unix epoch
        '2038-01-19', // 32-bit timestamp limit
        '2099-12-31', // Far future
        '2000-02-29', // Leap year
        '1900-02-28'  // Non-leap year
      ]

      extremeDates.forEach(date => {
        jest.spyOn(Date.prototype, 'toLocaleDateString').mockReturnValue(date)
        
        const dateString = selector.getLocalDateString()
        expect(dateString).toBe(date)
        
        const index = selector.calculateWordIndex(dateString)
        expect(index).toBeGreaterThanOrEqual(0)
        expect(index).toBeLessThan(5)
      })
    })
  })

  describe('Word Index Calculation Edge Cases', () => {
    it('should handle empty date strings', () => {
      expect(() => {
        selector.calculateWordIndex('')
      }).toThrow('Invalid date string')
    })

    it('should handle malformed date strings', () => {
      const malformedDates = [
        '2024-13-01', // Invalid month
        '2024-01-32', // Invalid day
        '2024-02-30', // Invalid day for February
        '2024-1-1',   // Single digit month/day
        '24-01-01',   // Two digit year
        '2024-01',    // Missing day
        '2024',       // Only year
        'abcd-ef-gh'  // Non-numeric
      ]

      malformedDates.forEach(malformedDate => {
        expect(() => {
          selector.calculateWordIndex(malformedDate)
        }).toThrow()
      })
    })

    it('should handle word bank size changes', () => {
      const { wordBankManager } = require('./wordBank')
      
      // Test with different word bank sizes
      const testSizes = [1, 2, 10, 100, 1000]
      
      testSizes.forEach(size => {
        wordBankManager.getWordCount.mockReturnValue(size)
        
        const index = selector.calculateWordIndex('2024-01-15')
        expect(index).toBeGreaterThanOrEqual(0)
        expect(index).toBeLessThan(size)
      })
    })

    it('should handle zero word bank size', () => {
      const { wordBankManager } = require('./wordBank')
      wordBankManager.getWordCount.mockReturnValue(0)
      
      expect(() => {
        selector.calculateWordIndex('2024-01-15')
      }).toThrow('Word bank is empty')
    })

    it('should produce different indices for consecutive dates', () => {
      const consecutiveDates = [
        '2024-01-01',
        '2024-01-02',
        '2024-01-03',
        '2024-01-04',
        '2024-01-05'
      ]

      const indices = consecutiveDates.map(date => selector.calculateWordIndex(date))
      
      // While not guaranteed, consecutive dates should typically produce different indices
      // At least some should be different
      const uniqueIndices = new Set(indices)
      expect(uniqueIndices.size).toBeGreaterThan(1)
    })
  })

  describe('Date Change Detection Edge Cases', () => {
    it('should handle rapid date checks around midnight', () => {
      // Simulate rapid calls around midnight transition
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')
        .mockReturnValueOnce('2024-01-16')

      // First check - should return true (first time)
      const change1 = selector.checkForDateChange()
      expect(change1).toBe(true)

      // Second check - same date, should return false
      const change2 = selector.checkForDateChange()
      expect(change2).toBe(false)

      // Third check - date changed, should return true
      const change3 = selector.checkForDateChange()
      expect(change3).toBe(true)

      // Fourth check - same new date, should return false
      const change4 = selector.checkForDateChange()
      expect(change4).toBe(false)
    })

    it('should handle date calculation errors during change detection', () => {
      // Mock toLocaleDateString to throw error
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
        throw new Error('Date calculation failed')
      })

      // Should not throw and should provide fallback behavior
      expect(() => {
        const hasChanged = selector.checkForDateChange()
        expect(typeof hasChanged).toBe('boolean')
      }).not.toThrow()
    })
  })

  describe('Error Notification and Recovery', () => {
    it('should track date calculation errors', () => {
      // Mock toLocaleDateString to fail multiple times
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockImplementationOnce(() => { throw new Error('Error 1') })
        .mockImplementationOnce(() => { throw new Error('Error 2') })
        .mockReturnValue('2024-01-15')

      // First call - should increment error count
      selector.getLocalDateString()
      expect(selector.getDateCalculationErrors()).toBe(1)
      expect(selector.isUsingFallbackDate()).toBe(true)

      // Second call - should increment error count again
      selector.getLocalDateString()
      expect(selector.getDateCalculationErrors()).toBe(2)

      // Third call - should succeed and reset error count
      selector.getLocalDateString()
      expect(selector.getDateCalculationErrors()).toBe(0)
      expect(selector.isUsingFallbackDate()).toBe(false)
    })

    it('should call error notification callback', () => {
      const mockCallback = jest.fn()
      selector.setErrorNotificationCallback(mockCallback)

      // Mock toLocaleDateString to fail
      jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
        throw new Error('Date calculation failed')
      })

      selector.getLocalDateString()

      expect(mockCallback).toHaveBeenCalledWith(
        expect.stringContaining('fallback'),
        true
      )
    })
  })

  describe('Date Change Listeners', () => {
    it('should notify listeners when date changes', async () => {
      const listener1 = jest.fn()
      const listener2 = jest.fn()

      selector.addDateChangeListener(listener1)
      selector.addDateChangeListener(listener2)

      // Mock date progression
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      // Initialize with first date
      await selector.getCurrentWord()

      // Trigger date change
      await selector.getCurrentWord()

      expect(listener1).toHaveBeenCalled()
      expect(listener2).toHaveBeenCalled()
    })

    it('should handle listener errors gracefully', async () => {
      const errorListener = jest.fn(() => {
        throw new Error('Listener error')
      })
      const goodListener = jest.fn()

      selector.addDateChangeListener(errorListener)
      selector.addDateChangeListener(goodListener)

      // Mock date change
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      await selector.getCurrentWord()
      
      // Should not throw even with error in listener
      expect(async () => {
        await selector.getCurrentWord()
      }).not.toThrow()

      expect(goodListener).toHaveBeenCalled()
    })

    it('should remove listeners correctly', () => {
      const listener = jest.fn()
      
      selector.addDateChangeListener(listener)
      selector.removeDateChangeListener(listener)

      // Mock date change
      jest.spyOn(Date.prototype, 'toLocaleDateString')
        .mockReturnValueOnce('2024-01-15')
        .mockReturnValueOnce('2024-01-16')

      // Listener should not be called after removal
      selector.checkForDateChange()
      selector.checkForDateChange()

      expect(listener).not.toHaveBeenCalled()
    })
  })
})