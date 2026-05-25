const jwt = require('jsonwebtoken')

const authenticateToken = (
  request,
  response,
  next,
) => {
  try {
    const authHeader =
      request.headers.authorization

    // CHECK HEADER
    if (!authHeader) {
      return response.status(401).json({
        error: 'Authorization token missing',
      })
    }

    // FORMAT:
    // Bearer token
    const jwtToken =
      authHeader.split(' ')[1]

    if (!jwtToken) {
      return response.status(401).json({
        error: 'Invalid token format',
      })
    }

    // VERIFY TOKEN
    jwt.verify(
      jwtToken,
      process.env.JWT_SECRET,
      (error, payload) => {
        if (error) {
          return response.status(401).json({
            error: 'Invalid JWT Token',
          })
        }

        // SAVE USER DATA
        request.user = payload

        next()
      },
    )
  } catch (error) {
    response.status(500).json({
      error: error.message,
    })
  }
}

module.exports = authenticateToken