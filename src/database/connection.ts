import mysql from 'mysql2/promise'

interface DatabaseConfig {
  host: string
  port: number
  user: string
  password: string
  database: string
}

let connection: mysql.Connection | null = null

export async function getConnection(): Promise<mysql.Connection> {
  if (connection) {
    return connection
  }

  // Parse Upsun database relationship
  const relationships = process.env.PLATFORM_RELATIONSHIPS
  let config: DatabaseConfig

  if (relationships) {
    const relationshipsData = JSON.parse(Buffer.from(relationships, 'base64').toString())
    const dbConfig = relationshipsData.database[0]
    
    config = {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.path
    }
  } else {
    // Fallback for local development
    config = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'wordle'
    }
  }

  connection = await mysql.createConnection(config)
  return connection
}

export async function closeConnection(): Promise<void> {
  if (connection) {
    await connection.end()
    connection = null
  }
}