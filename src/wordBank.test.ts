/**
 * Tests for Afrikaans Word Bank Manager
 */

import { WordBankManager } from './wordBank'

// Mock fetch for testing
global.fetch = jest.fn()

describe('WordBankManager', () => {
  let wordBankManager: WordBankManager
  
  beforeEach(() => {
    wordBankManager = new WordBankManager()
    jest.clearAllMocks()
  })

  describe('loadWordBank', () => {
    it('should load and process words from woorde.txt', async () => {
      const mockWordList = 'aande\naanry\naarde\nadres\nafdek\n'
      ;(fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(mockWordList)
      })

      const result = await wordBankManager.loadWordBank()
      
      expect(fetch).toHaveBeenCalledWith('/woorde.txt')
      expect(result.size).toBe(5)
      expect(result.has('AANDE')).toBe(true)
      expect(result.has('AANRY')).toBe(true)
    })

    it('should filter out non-5-letter words', async () => {
      const mockWordList = 'aande\naa\naarde\ntoolongword\nafdek\n'
      ;(fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(mockWordList)
      })

      const result = await wordBankManager.loadWordBank()
      
      expect(result.size).toBe(3) // Only 5-letter words
      expect(result.has('AANDE')).toBe(true)
      expect(result.has('AA')).toBe(false)
      expect(result.has('TOOLONGWORD')).toBe(false)
    })

    it('should use fallback words when loading fails', async () => {
      ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

      const result = await wordBankManager.loadWordBank()
      
      expect(result.size).toBe(5)
      expect(result.has('WOORD')).toBe(true)
      expect(result.has('SPEEL')).toBe(true)
    })
  })

  describe('getWordByIndex', () => {
    beforeEach(async () => {
      const mockWordList = 'aande\naanry\naarde\nadres\nafdek\n'
      ;(fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(mockWordList)
      })
      await wordBankManager.loadWordBank()
    })

    it('should return word at specified index', () => {
      const word = wordBankManager.getWordByIndex(0)
      expect(word).toBeDefined()
      expect(word.length).toBe(5)
    })

    it('should throw error for invalid index', () => {
      expect(() => wordBankManager.getWordByIndex(-1)).toThrow()
      expect(() => wordBankManager.getWordByIndex(1000)).toThrow()
    })
  })

  describe('getWordCount', () => {
    it('should return correct word count', async () => {
      const mockWordList = 'aande\naanry\naarde\n'
      ;(fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(mockWordList)
      })
      
      await wordBankManager.loadWordBank()
      expect(wordBankManager.getWordCount()).toBe(3)
    })
  })

  describe('isValidWord', () => {
    beforeEach(async () => {
      const mockWordList = 'aande\naanry\naarde\n'
      ;(fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(mockWordList)
      })
      await wordBankManager.loadWordBank()
    })

    it('should validate existing words', () => {
      expect(wordBankManager.isValidWord('AANDE')).toBe(true)
      expect(wordBankManager.isValidWord('aande')).toBe(true) // case insensitive
    })

    it('should reject non-existing words', () => {
      expect(wordBankManager.isValidWord('INVALID')).toBe(false)
    })
  })
})