# DreamProject Backend - Production-Grade Express.js Server

A robust, scalable, and production-ready Node.js Express.js REST API with best practices and enterprise-level folder structure.

## 🚀 Features

- **Express.js** - Fast, unopinionated web framework
- **MongoDB** with Mongoose - Database and ODM
- **JWT Authentication** - Secure token-based authentication
- **Input Validation** - Express-validator for request validation
- **Error Handling** - Centralized error handling
- **Logging** - Winston logger with file rotation
- **Security** - Helmet, CORS, Rate Limiting
- **Compression** - Response compression
- **Environment Configuration** - dotenv for environment variables
- **Code Quality** - ESLint and Prettier configuration

## 📁 Project Structure

```
BE/
├── src/
│   ├── config/          # Configuration files
│   │   ├── config.js
│   │   └── database.js
│   ├── controllers/     # Route controllers
│   │   ├── authController.js
│   │   └── userController.js
│   ├── middlewares/     # Custom middlewares
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/          # Mongoose models
│   │   └── User.js
│   ├── routes/          # API routes
│   │   ├── index.js
│   │   ├── authRoutes.js
│   │   └── userRoutes.js
│   ├── services/        # Business logic
│   │   ├── authService.js
│   │   └── userService.js
│   ├── utils/           # Utility functions
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   └── logger.js
│   ├── validators/      # Input validation schemas
│   │   └── authValidator.js
│   ├── app.js          # Express app setup
│   └── server.js       # Server entry point
├── logs/               # Log files (auto-generated)
├── .env.example        # Environment variables template
├── .eslintrc.json      # ESLint configuration
├── .prettierrc.json    # Prettier configuration
├── .gitignore
├── package.json
└── README.md
```

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   cd BE
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update the values according to your setup.

3. **Start MongoDB:**
   Make sure MongoDB is running on your system or update the `MONGODB_URI` in `.env`.

## 🚦 Usage

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

### Run tests:
```bash
npm test
```

### Lint code:
```bash
npm run lint
npm run lint:fix
```

### Format code:
```bash
npm run format
```

## 📡 API Endpoints

### Health Check
- `GET /health` - Check server health

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user (Protected)
- `GET /api/v1/auth/me` - Get current user (Protected)

### Users
- `GET /api/v1/users` - Get all users (Protected)
- `GET /api/v1/users/:id` - Get user by ID (Protected)
- `PUT /api/v1/users/:id` - Update user (Protected)
- `DELETE /api/v1/users/:id` - Delete user (Protected, Admin only)

## 🔐 Authentication

This API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_token_here>
```

## 🏗️ Architecture Patterns

### Layered Architecture
- **Routes** → **Controllers** → **Services** → **Models**
- Separation of concerns for better maintainability
- Business logic in services, not controllers

### Error Handling
- Custom `ApiError` class for operational errors
- Centralized error handling middleware
- Async error handling with `asyncHandler` wrapper

### Response Format
```json
{
  "statusCode": 200,
  "status": "success",
  "message": "Success message",
  "data": {}
}
```

## 🔒 Security Features

- **Helmet** - Sets various HTTP headers for security
- **CORS** - Configurable Cross-Origin Resource Sharing
- **Rate Limiting** - Prevent brute-force attacks
- **Input Validation** - Validate and sanitize user input
- **Password Hashing** - bcryptjs for secure password storage
- **JWT** - Secure token-based authentication

## 📝 Environment Variables

```env
NODE_ENV=development
PORT=5000
API_VERSION=v1

MONGODB_URI=mongodb://localhost:27017/dreamproject
DB_NAME=dreamproject

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRE=30d

ALLOWED_ORIGINS=http://localhost:3000

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

LOG_LEVEL=debug
```

## 🧪 Testing

Tests are set up with Jest and Supertest. Add your tests in `__tests__/` directory.

## 📦 Dependencies

### Core
- express
- mongoose
- dotenv

### Security
- helmet
- cors
- express-rate-limit
- bcryptjs
- jsonwebtoken

### Validation & Utils
- express-validator
- compression
- morgan
- winston

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## 📄 License

ISC

---

**Happy Coding! 🎉**
