const authorizeRoles = (...roles) => {
  return (request, response, next) => {
    if (!roles.includes(request.user.role)) {
      return response.status(403).json({
        error: 'Access denied',
      })
    }

    next()
  }
}

module.exports = authorizeRoles