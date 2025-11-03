import { getConnection } from './connection'
import { twoWordMnemonicSync } from '../utils/mnemonicGenerator'
import { readFileSync } from 'fs'
import { join } from 'path'

export interface User {
  id: string
  mnemonic: string
  created_at: Date
}

export interface GameSubmission {
  id?: number
  user_id: string
  word_submitted: string
  submission_date?: Date
  attempts_count: number
  attempt_words: string
}

// Load word lists for server-side mnemonic generation
let adjectives: string[] = []
let nouns: string[] = []

function loadWordLists(): void {
  if (adjectives.length === 0 || nouns.length === 0) {
    try {
      const adjectivesPath = join(process.cwd(), 'src', 'adjectives.txt')
      const nounsPath = join(process.cwd(), 'src', 'nouns.txt')
      
      adjectives = readFileSync(adjectivesPath, 'utf-8').trim().split('\n').map(word => word.trim())
      nouns = readFileSync(nounsPath, 'utf-8').trim().split('\n').map(word => word.trim())
    } catch (error) {
      console.error('Failed to load word lists:', error)
      // Fallback word lists
      adjectives = ['Happy', 'Clever', 'Swift', 'Bright', 'Kind']
      nouns = ['Cat', 'Dog', 'Bird', 'Fish', 'Tree']
    }
  }
}

export async function createUser(userId: string): Promise<User> {
  loadWordLists()
  
  const connection = await getConnection()
  const mnemonic = twoWordMnemonicSync(userId, adjectives, nouns)
  
  const [result] = await connection.execute(
    'INSERT INTO users (id, mnemonic) VALUES (?, ?)',
    [userId, mnemonic]
  )
  
  return {
    id: userId,
    mnemonic,
    created_at: new Date()
  }
}

export async function getUser(userId: string): Promise<User | null> {
  const connection = await getConnection()
  
  const [rows] = await connection.execute(
    'SELECT * FROM users WHERE id = ?',
    [userId]
  ) as any[]
  
  if (rows.length === 0) {
    return null
  }
  
  return rows[0] as User
}

export async function getUserByMnemonic(mnemonic: string): Promise<User | null> {
  const connection = await getConnection()
  
  const [rows] = await connection.execute(
    'SELECT * FROM users WHERE mnemonic = ?',
    [mnemonic]
  ) as any[]
  
  if (rows.length === 0) {
    return null
  }
  
  return rows[0] as User
}

export async function saveGameSubmission(submission: GameSubmission): Promise<number> {
  const connection = await getConnection()
  
  const [result] = await connection.execute(
    'INSERT INTO game_submissions (user_id, word_submitted, attempts_count, attempt_words) VALUES (?, ?, ?, ?)',
    [submission.user_id, submission.word_submitted, submission.attempts_count, submission.attempt_words]
  ) as any
  
  return result.insertId
}

export async function getUserGameHistory(userId: string): Promise<GameSubmission[]> {
  const connection = await getConnection()
  
  const [rows] = await connection.execute(
    'SELECT * FROM game_submissions WHERE user_id = ? ORDER BY submission_date DESC',
    [userId]
  ) as any[]
  
  return rows as GameSubmission[]
}