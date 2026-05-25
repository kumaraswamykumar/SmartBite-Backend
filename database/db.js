const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

const dbPath = path.join(__dirname, 'food_delivery.db')

let dbInstance = null

const initializeDB = () => {
  if (dbInstance) {
    return dbInstance
  }

  // Create / connect database
  const db = new Database(dbPath)

  // Check if database is already initialized
  const tableCheck = db
    .prepare(
      `SELECT name FROM sqlite_master WHERE type='table' AND name='users'`
    )
    .get()

  // If tables not found → initialize schema
  if (!tableCheck) {
    console.log('Initializing database schema...')

    const schemaPath = path.join(__dirname, 'schema.sql')
    const schemaSql = fs.readFileSync(schemaPath, 'utf8')

    db.exec(schemaSql)

    // Seed database if seed file exists
    const seedPath = path.join(__dirname, 'seed.sql')

    if (fs.existsSync(seedPath)) {
      console.log('Seeding database...')

      const seedSql = fs.readFileSync(seedPath, 'utf8')

      db.exec(seedSql)
    }

    console.log('Database initialized successfully')
  }

  dbInstance = db
  return dbInstance
}

module.exports = initializeDB