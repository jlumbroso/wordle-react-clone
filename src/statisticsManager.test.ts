import { StatisticsManager } from './statisticsManager'

// Mock localStorage
const localStorageMock = (() => {
  let store: { [key: string]: string } = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    }
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

describe('StatisticsManager', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('recordGameCompletion', () => {
    it('should record a won game correctly', () => {
      StatisticsManager.recordGameCompletion(true, 3, ['WOORD', 'SPEEL', 'TEKEN'])
      
      const stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(1)
      expect(stats.gamesWon).toBe(1)
      expect(stats.winPercentage).toBe(100)
      expect(stats.currentStreak).toBe(1)
      expect(stats.maxStreak).toBe(1)
      expect(stats.guessDistribution[3]).toBe(1)
      expect(stats.averageGuesses).toBe(3)
    })

    it('should record a lost game correctly', () => {
      StatisticsManager.recordGameCompletion(false, 6, ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER'])
      
      const stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(1)
      expect(stats.gamesWon).toBe(0)
      expect(stats.winPercentage).toBe(0)
      expect(stats.currentStreak).toBe(0)
      expect(stats.maxStreak).toBe(0)
      expect(stats.averageGuesses).toBe(0)
    })

    it('should update game statistics when replaying same day', () => {
      // Record first attempt (lost)
      StatisticsManager.recordGameCompletion(false, 6, ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER'])
      
      let stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(1)
      expect(stats.gamesWon).toBe(0)
      
      // Update same day with won game (this simulates correcting the record)
      StatisticsManager.recordGameCompletion(true, 4, ['WOORD', 'SPEEL', 'TEKEN', 'BRIEF'])
      
      stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(1) // Still 1 game (same day)
      expect(stats.gamesWon).toBe(1) // Now won
      expect(stats.winPercentage).toBe(100)
      expect(stats.currentStreak).toBe(1)
      expect(stats.guessDistribution[4]).toBe(1)
    })
  })

  describe('getDailyStats', () => {
    it('should return null for non-existent date', () => {
      const stats = StatisticsManager.getDailyStats('2023-01-01')
      expect(stats).toBeNull()
    })

    it('should return daily stats for existing date', () => {
      StatisticsManager.recordGameCompletion(true, 3, ['WOORD', 'SPEEL', 'TEKEN'])
      
      const currentDate = new Date().toLocaleDateString('en-CA')
      const dailyStats = StatisticsManager.getDailyStats(currentDate)
      
      expect(dailyStats).not.toBeNull()
      expect(dailyStats?.played).toBe(true)
      expect(dailyStats?.won).toBe(true)
      expect(dailyStats?.attempts).toBe(3)
      expect(dailyStats?.guesses).toEqual(['WOORD', 'SPEEL', 'TEKEN'])
    })
  })

  describe('getOverallStats', () => {
    it('should return default stats when no games played', () => {
      const stats = StatisticsManager.getOverallStats()
      
      expect(stats.gamesPlayed).toBe(0)
      expect(stats.gamesWon).toBe(0)
      expect(stats.winPercentage).toBe(0)
      expect(stats.currentStreak).toBe(0)
      expect(stats.maxStreak).toBe(0)
      expect(stats.guessDistribution).toEqual({})
      expect(stats.averageGuesses).toBe(0)
      expect(stats.lastPlayedDate).toBe("")
    })
  })

  describe('resetAllStats', () => {
    it('should clear all statistics', () => {
      // Record a game first
      StatisticsManager.recordGameCompletion(true, 3, ['WOORD', 'SPEEL', 'TEKEN'])
      
      // Verify stats exist
      let stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(1)
      
      // Reset all stats
      StatisticsManager.resetAllStats()
      
      // Verify stats are cleared
      stats = StatisticsManager.getOverallStats()
      expect(stats.gamesPlayed).toBe(0)
      expect(stats.gamesWon).toBe(0)
      expect(stats.currentStreak).toBe(0)
    })
  })

  describe('exportStats', () => {
    it('should export statistics as JSON string', () => {
      StatisticsManager.recordGameCompletion(true, 3, ['WOORD', 'SPEEL', 'TEKEN'])
      
      const exportedStats = StatisticsManager.exportStats()
      expect(exportedStats).toBeTruthy()
      
      const parsed = JSON.parse(exportedStats)
      expect(parsed.overall).toBeDefined()
      expect(parsed.recent).toBeDefined()
      expect(parsed.exportDate).toBeDefined()
      expect(parsed.overall.gamesPlayed).toBe(1)
    })
  })
})