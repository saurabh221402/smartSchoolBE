const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const config = require('../config/config');

/**
 * Protect routes - Verify JWT token
 * Uses data from JWT payload (no DB query) for better performance
 * Trade-off: User changes (disable/delete) only take effect after token expires
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Check if token exists
  if (!token) {
    throw new ApiError(401, 'Not authorized to access this route');
  }

  try {
    // Verify token and get payload
    console.log('==> Decoded JWT:', token);
    const decoded = jwt.verify(token, config.jwt.secret);
    
    console.log('==> Decoded JWT:', decoded);
    
    // Validate payload has required fields
    if (!decoded.id || !decoded.tenant_id) {
      throw new ApiError(401, 'Invalid token payload');
    }

    // Attach user data from JWT to request (no DB query needed!)
    req.user = {
      id: decoded.id,
      tenant_id: decoded.tenant_id,
      username: decoded.username,
      email: decoded.email,
      is_superadmin: decoded.is_superadmin || false,
    };
    
    console.log('==> User data attached to request:', req.user);
    next();
  } catch (error) {
    // If it's already an ApiError, just re-throw it
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Handle JWT-specific errors
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(401, 'Invalid token');
    } else if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired');
    }
    
    // Generic error
    throw new ApiError(401, 'Not authorized to access this route');
  }
});

/**
 * Require superadmin access
 */
const requireSuperAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user || !req.user.is_superadmin) {
    throw new ApiError(403, 'Access denied. Superadmin privileges required.');
  }
  next();
});

/**
 * Require superadmin or admin with specific permissions
 * This is a simplified version - you can expand it to check specific permissions
 */
const requireAdminOrSuperAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new ApiError(403, 'Access denied. Authentication required.');
  }

  // Allow if superadmin
  if (req.user.is_superadmin) {
    return next();
  }

  // TODO: Add logic to check if user has admin role in any workspace
  // For now, we'll just check if they're authenticated
  // You can expand this to query UserWorkspace and check for admin roles
  
  next();
});

/**
 * Grant access to specific roles
 * @deprecated Use requireSuperAdmin or requireAdminOrSuperAdmin instead
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `User role '${req.user.role}' is not authorized to access this route`
      );
    }
    next();
  };
};

module.exports = { 
  protect, 
  authorize, 
  requireSuperAdmin,
  requireAdminOrSuperAdmin,
};
