import express from 'express'
import { join } from 'path'
import { createUser, getUser, saveGameSubmission, getUserGameHistory } from '../database/userManager'
import { randomUUID } from 'crypto'

const app = express()
const port = process.env.PORT || 3000

// Middleware
app.use(express.json())
app.use(express.static(join(__dirname, '../../build')))

// API Routes
app.post('/api/user/create', async (req, res) => {
  try {
    const userId = randomUUID()
    const user = await createUser(userId)
    res.json({ success: true, user })
  } catch (error) {
    console.error('Error creating user:', error)
    res.status(500).json({ success: false, error: 'Failed to create user' })
  }
})

app.get('/api/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const user = await getUser(userId)
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }
    
    res.json({ success: true, user })
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch user' })
  }
})

app.post('/api/game/submit', async (req, res) => {
  try {
    const { userId, wordSubmitted, attemptsCount, attemptWords } = req.body
    
    if (!userId || !wordSubmitted || !attemptsCount || !attemptWords) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: userId, wordSubmitted, attemptsCount, attemptWords' 
      })
    }
    
    // Verify user exists
    const user = await getUser(userId)
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }
    
    const submissionId = await saveGameSubmission({
      user_id: userId,
      word_submitted: wordSubmitted,
      attempts_count: attemptsCount,
      attempt_words: Array.isArray(attemptWords) ? attemptWords.join(',') : attemptWords
    })
    
    res.json({ success: true, submissionId })
  } catch (error) {
    console.error('Error saving game submission:', error)
    res.status(500).json({ success: false, error: 'Failed to save game submission' })
  }
})

app.get('/api/user/:userId/history', async (req, res) => {
  try {
    const { userId } = req.params
    const history = await getUserGameHistory(userId)
    res.json({ success: true, history })
  } catch (error) {
    console.error('Error fetching user history:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch user history' })
  }
})

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../../build/index.html'))
})

app.listen(port, () => {
  console.log(`Server running on port ${port}`)
})

export default app