import { useState, useEffect } from 'react'
import { apiService, User } from '../services/apiService'

const USER_ID_KEY = 'wordle_user_id'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    initializeUser()
  }, [])

  const initializeUser = async () => {
    try {
      setLoading(true)
      setError(null)

      // Check if user ID exists in localStorage
      let userId = localStorage.getItem(USER_ID_KEY)
      let currentUser: User | null = null

      if (userId) {
        // Try to fetch existing user
        currentUser = await apiService.getUser(userId)
      }

      if (!currentUser) {
        // Create new user if none exists or fetch failed
        currentUser = await apiService.createUser()
        localStorage.setItem(USER_ID_KEY, currentUser.id)
      }

      setUser(currentUser)
    } catch (err) {
      console.error('Failed to initialize user:', err)
      setError(err instanceof Error ? err.message : 'Failed to initialize user')
    } finally {
      setLoading(false)
    }
  }

  const submitGameResult = async (
    wordSubmitted: string,
    attemptsCount: number,
    attemptWords: string[]
  ) => {
    if (!user) {
      throw new Error('No user available')
    }

    try {
      const submissionId = await apiService.submitGame({
        userId: user.id,
        wordSubmitted,
        attemptsCount,
        attemptWords,
      })

      return submissionId
    } catch (err) {
      console.error('Failed to submit game result:', err)
      throw err
    }
  }

  const getUserHistory = async () => {
    if (!user) {
      throw new Error('No user available')
    }

    try {
      return await apiService.getUserHistory(user.id)
    } catch (err) {
      console.error('Failed to fetch user history:', err)
      throw err
    }
  }

  return {
    user,
    loading,
    error,
    submitGameResult,
    getUserHistory,
    refreshUser: initializeUser,
  }
}