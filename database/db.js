const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

const dbPath = path.join(__dirname, 'food_delivery.db')

let dbInstance = null

const initializeDB = () => {
  // ✅ return same instance (singleton)
  if (dbInstance) {
    return dbInstance
  }

  try {
    // connect DB
    const db = new Database(dbPath)

    // check schema exists
    const tableCheck = db
      .prepare(
        `SELECT name 
         FROM sqlite_master 
         WHERE type='table' AND name='users'`
      )
      .get()

    // initialize schema if not exists
    if (!tableCheck) {
      console.log('Initializing database schema...')

      const schemaPath = path.join(__dirname, 'schema.sql')

      if (!fs.existsSync(schemaPath)) {
        throw new Error('schema.sql file not found')
      }

      const schemaSql = fs.readFileSync(schemaPath, 'utf8')
      db.exec(schemaSql)

      // optional seed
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

  } catch (err) {
    console.error('Database initialization error:', err.message)
    throw err
  }
}

module.exports = initializeDB