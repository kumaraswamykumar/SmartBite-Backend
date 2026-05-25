const sqlite3 = require('sqlite3')
const {open} = require('sqlite')
const path = require('path')
const fs = require('fs')

const dbPath = path.join(__dirname, 'food_delivery.db')

let dbInstance = null

const initializeDB = async () => {
  if (dbInstance) {
    return dbInstance
  }

  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  })

  // Check if users table exists
  const tableCheck = await db.get(`
    SELECT name FROM sqlite_master WHERE type='table' AND name='users'
  `)

  if (!tableCheck) {
    console.log('Database tables not found. Initializing database schema...')
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schemaSql = fs.readFileSync(schemaPath, 'utf8')
    await db.exec(schemaSql)

    // Now seed the database
    const seedPath = path.join(__dirname, 'seed.sql')
    if (fs.existsSync(seedPath)) {
      console.log('Seeding initial database data...')
      const seedSql = fs.readFileSync(seedPath, 'utf8')
      await db.exec(seedSql)
    }
  }

  dbInstance = db
  return db
}

module.exports = initializeDB