const express = require('express');
const mysql = require('mysql2/promise');
const { createHash } = require('crypto');
const { readFileSync } = require('fs');
const { join } = require('path');
const { randomUUID } = require('crypto');

const app = express();
const port = process.env.PORT || 3000;

// Add request logging for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Middleware
app.use(express.json());

// Serve static files from build directory
app.use(express.static(join(__dirname, 'build'), {
  maxAge: '1d',
  etag: false
}));

// Database connection pool
let pool = null;

function getPool() {
  if (pool) {
    return pool;
  }

  // Parse Upsun database relationship
  const relationships = process.env.PLATFORM_RELATIONSHIPS;
  let config;

  if (relationships) {
    const relationshipsData = JSON.parse(Buffer.from(relationships, 'base64').toString());
    const dbConfig = relationshipsData.database[0];
    
    config = {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.path,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      acquireTimeout: 60000,
      timeout: 60000,
      reconnect: true
    };
  } else {
    // Fallback for local development
    config = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'wordle',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      acquireTimeout: 60000,
      timeout: 60000,
      reconnect: true
    };
  }

  pool = mysql.createPool(config);
  return pool;
}

async function executeQuery(query, params = []) {
  const poolConnection = getPool();
  try {
    const [rows] = await poolConnection.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Load word lists for mnemonic generation
let adjectives = [];
let nouns = [];

function loadWordLists() {
  if (adjectives.length === 0 || nouns.length === 0) {
    try {
      const adjectivesPath = join(__dirname, 'src', 'adjectives.txt');
      const nounsPath = join(__dirname, 'src', 'nouns.txt');
      
      adjectives = readFileSync(adjectivesPath, 'utf-8').trim().split('\n').map(word => word.trim());
      nouns = readFileSync(nounsPath, 'utf-8').trim().split('\n').map(word => word.trim());
    } catch (error) {
      console.error('Failed to load word lists:', error);
      // Fallback word lists
      adjectives = ['Happy', 'Clever', 'Swift', 'Bright', 'Kind'];
      nouns = ['Cat', 'Dog', 'Bird', 'Fish', 'Tree'];
    }
  }
}

function twoWordMnemonic(inputString) {
  loadWordLists();
  
  const hash = createHash('sha256').update(inputString, 'utf-8').digest();
  
  // Convert hash to big integer equivalent
  let hashInt = BigInt(0);
  for (let i = 0; i < hash.length; i++) {
    hashInt = (hashInt << BigInt(8)) + BigInt(hash[i]);
  }
  
  const maxIndex1 = BigInt(adjectives.length);
  const maxIndex2 = BigInt(nouns.length);
  
  // Choose the two indices
  const index1 = Number(hashInt % maxIndex1);
  const index2 = Number((hashInt / maxIndex1) % maxIndex2);
  
  const adjective = adjectives[index1].charAt(0).toUpperCase() + adjectives[index1].slice(1).toLowerCase();
  const noun = nouns[index2].charAt(0).toUpperCase() + nouns[index2].slice(1).toLowerCase();
  
  return `${adjective}${noun}`;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.post('/api/user/create', async (req, res) => {
  try {
    const userId = randomUUID();
    const mnemonic = twoWordMnemonic(userId);
    
    await executeQuery(
      'INSERT INTO users (id, mnemonic) VALUES (?, ?)',
      [userId, mnemonic]
    );
    
    res.json({ 
      success: true, 
      user: { 
        id: userId, 
        mnemonic, 
        created_at: new Date().toISOString() 
      } 
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ success: false, error: 'Failed to create user' });
  }
});

app.get('/api/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const rows = await executeQuery(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, user: rows[0] });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
});

app.post('/api/game/submit', async (req, res) => {
  try {
    const { userId, wordSubmitted, attemptsCount, attemptWords } = req.body;
    
    if (!userId || !wordSubmitted || !attemptsCount || !attemptWords) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: userId, wordSubmitted, attemptsCount, attemptWords' 
      });
    }
    
    // Check if user exists, if not recreate them
    const userRows = await executeQuery('SELECT id FROM users WHERE id = ?', [userId]);
    if (userRows.length === 0) {
      // User record was deleted, recreate it with the same userId
      const mnemonic = twoWordMnemonic(userId);
      await executeQuery(
        'INSERT INTO users (id, mnemonic) VALUES (?, ?)',
        [userId, mnemonic]
      );
      console.log(`Recreated user record for userId: ${userId}`);
    }
    
    const attemptWordsString = Array.isArray(attemptWords) ? attemptWords.join(',') : attemptWords;
    
    const result = await executeQuery(
      'INSERT INTO game_submissions (user_id, word_submitted, attempts_count, attempt_words) VALUES (?, ?, ?, ?)',
      [userId, wordSubmitted, attemptsCount, attemptWordsString]
    );
    
    res.json({ success: true, submissionId: result.insertId });
  } catch (error) {
    console.error('Error saving game submission:', error);
    res.status(500).json({ success: false, error: 'Failed to save game submission' });
  }
});

app.get('/api/user/:userId/history', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const rows = await executeQuery(
      'SELECT * FROM game_submissions WHERE user_id = ? ORDER BY submission_date DESC',
      [userId]
    );
    
    res.json({ success: true, history: rows });
  } catch (error) {
    console.error('Error fetching user history:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch user history' });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  try {
    res.sendFile(join(__dirname, 'build/index.html'));
  } catch (error) {
    console.error('Error serving index.html:', error);
    res.status(500).send('Server Error');
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  if (pool) {
    await pool.end();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  if (pool) {
    await pool.end();
  }
  process.exit(0);
});