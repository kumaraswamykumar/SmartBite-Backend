const bcrypt = require('bcryptjs')

const jwt = require('jsonwebtoken')

const initializeDB = require('../database/db')


// REGISTER USER
const registerUser = async (
  request,
  response,
) => {
  try {
    const db = await initializeDB()

    const {
      name,
      email,
      password,
      role,
    } = request.body

    // VALIDATION
    if (
      !name ||
      !email ||
      !password ||
      !role
    ) {
      return response.status(400).json({
        error: 'All fields are required',
      })
    }

    // VALID ROLES
    const validRoles = [
      'customer',
      'owner',
      'delivery',
      'admin',
    ]

    if (!validRoles.includes(role)) {
      return response.status(400).json({
        error: 'Invalid role',
      })
    }

    // CHECK USER EXISTS
    const checkUserQuery = `
      SELECT * FROM users
      WHERE email = ?
    `

    const existingUser = await db.get(
      checkUserQuery,
      [email],
    )

    if (existingUser) {
      return response.status(400).json({
        error: 'User already exists',
      })
    }

    // HASH PASSWORD
    const hashedPassword =
      await bcrypt.hash(password, 10)

    // INSERT USER
    const createUserQuery = `
      INSERT INTO users (
        name,
        email,
        password,
        role
      )
      VALUES (?, ?, ?, ?)
    `

    await db.run(createUserQuery, [
      name,
      email,
      hashedPassword,
      role,
    ])

    response.status(201).json({
      message:
        'User registered successfully',
    })
  } catch (error) {
    response.status(500).json({
      error: error.message,
    })
  }
}


// LOGIN USER
const loginUser = async (
  request,
  response,
) => {
  try {
    const db = await initializeDB()

    const {email, password} =
      request.body

    // GET USER
    const getUserQuery = `
      SELECT * FROM users
      WHERE email = ?
    `

    const user = await db.get(
      getUserQuery,
      [email],
    )

    if (!user) {
      return response.status(400).json({
        error: 'Invalid email',
      })
    }

    // CHECK PASSWORD
    const isPasswordMatched =
      await bcrypt.compare(
        password,
        user.password,
      )

    if (!isPasswordMatched) {
      return response.status(400).json({
        error: 'Invalid password',
      })
    }

    // JWT PAYLOAD
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    }

    // CREATE TOKEN
    const jwtToken = jwt.sign(
      payload,
      process.env.JWT_SECRET,
    )

    // SEND RESPONSE
    response.json({
      jwtToken,
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
  } catch (error) {
    response.status(500).json({
      error: error.message,
    })
  }
}


// GET USERS
const getUsers = async (
  request,
  response,
) => {
  try {
    const db = await initializeDB()

    const {role} = request.query

    let query = `
      SELECT
        id,
        name,
        email,
        role
      FROM users
    `

    const params = []

    if (role) {
      query += ' WHERE role = ?'

      params.push(role)
    }

    const users = await db.all(
      query,
      params,
    )

    response.json(users)
  } catch (error) {
    response.status(500).json({
      error: error.message,
    })
  }
}

module.exports = {
  registerUser,
  loginUser,
  getUsers,
}