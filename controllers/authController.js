
const initializeDB = require('../database/db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'smart_food_secret'


// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const db = initializeDB()
    const { name, email, password, role } = req.body

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    // check if user exists
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' })
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // insert user
    const result = db.prepare(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`
    ).run(name, email, hashedPassword, role)

    return res.status(201).json({
      message: 'User registered successfully',
      userId: Number(result.lastInsertRowid)
    })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
}



// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const db = initializeDB()
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    // find user
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    if (!user) {
      return res.status(400).json({ error: 'User not found' })
    }

    // check password (bcrypt)
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password' })
    }

    // create JWT token
    const jwtToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({
      message: 'Login successful',
      jwtToken,
      role: user.role,
      name: user.name,
      email: user.email
    })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
}

// GET ALL USERS (ADMIN)
const getUsers = async (req, res) => {
  try {
    const db = initializeDB()
    const users = db.prepare('SELECT id, name, email, role FROM users').all()
    return res.json({ users })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
}

module.exports = {
  registerUser,
  loginUser,
  getUsers
}