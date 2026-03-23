# MySQL Authentication API Documentation

## Login API

Multi-tenant user authentication with workspace and role information.

---

## Endpoint

### User Login
```http
POST /api/v1/auth/login
```

**Authentication**: Not required (Public endpoint)

**Request Body**:
```json
{
  "identifier": "saurabh",
  "password": "password123"
}
```

**Parameters**:
- `identifier` (string, required) - Username or email address
- `password` (string, required) - User password (min 6 characters)

---

## Response Format

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": "usr_4234",
      "name": "Saurabh Gupta",
      "email": "admin@abcschool.com",
      "is_superadmin": true
    },
    "auth": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_at": 1700000000
    },
    "workspaces": [
      {
        "workspace_id": "ws_1",
        "name": "Sunbeam Delhi",
        "role": "Workspace Administrator"
      },
      {
        "workspace_id": "ws_2",
        "name": "Sunbeam Noida",
        "role": "Business Analyst"
      }
    ]
  }
}
```

### Error Responses

#### 400 Bad Request (Validation Error)
```json
{
  "status": "fail",
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "identifier",
      "message": "Username or email is required"
    }
  ]
}
```

#### 401 Unauthorized (Invalid Credentials)
```json
{
  "status": "fail",
  "statusCode": 401,
  "message": "Invalid credentials"
}
```

---

## Database Schema

### Tables Used

1. **users** - User authentication data
2. **workspaces** - Workspace information
3. **roles** - User roles
4. **user_workspaces** - User-workspace-role mapping

### SQL Schema
```sql
-- Users table
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    tenant_id INT NOT NULL,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_superadmin BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, email),
    UNIQUE (tenant_id, username)
);

-- Workspaces table
CREATE TABLE workspaces (
    workspace_id INT PRIMARY KEY AUTO_INCREMENT,
    tenant_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, name)
);

-- Roles table
CREATE TABLE roles (
    role_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

-- User-Workspace mapping
CREATE TABLE user_workspaces (
    user_id INT NOT NULL,
    workspace_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, workspace_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (workspace_id) REFERENCES workspaces(workspace_id),
    FOREIGN KEY (role_id) REFERENCES roles(role_id)
);
```

---

## Usage Examples

### cURL
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "saurabh",
    "password": "password123"
  }'
```

### JavaScript (Fetch)
```javascript
const login = async (identifier, password) => {
  const response = await fetch('http://localhost:3001/api/v1/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ identifier, password }),
  });

  const data = await response.json();
  
  if (data.status === 'success') {
    // Store token
    localStorage.setItem('token', data.data.auth.token);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    localStorage.setItem('workspaces', JSON.stringify(data.data.workspaces));
  }
  
  return data;
};

// Usage
login('admin@abcschool.com', 'password123')
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

### Axios
```javascript
import axios from 'axios';

const login = async (identifier, password) => {
  try {
    const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
      identifier,
      password,
    });
    
    return response.data.data;
  } catch (error) {
    throw error.response.data;
  }
};
```

### React Hook Example
```javascript
import { useState } from 'react';

const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (identifier, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        localStorage.setItem('token', data.data.auth.token);
        return data.data;
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, error };
};
```

---

## Authentication Flow

1. User submits `identifier` (username or email) and `password`
2. Server validates input
3. Server finds user by username OR email
4. Server verifies password using bcrypt
5. Server fetches user's workspaces with roles
6. Server generates JWT token
7. Server returns user info, token, and workspaces

---

## JWT Token Usage

After login, use the token for authenticated requests:

```javascript
fetch('http://localhost:3001/api/v1/protected-route', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
```

---

## Folder Structure

```
BE/src/
├── models/mysql/
│   ├── Tenant.js           ✨ NEW
│   ├── User.js             ✨ NEW (Updated)
│   ├── Workspace.js        ✨ NEW
│   ├── Role.js             ✨ NEW
│   ├── Permission.js       ✨ NEW
│   ├── UserWorkspace.js    ✨ NEW
│   └── index.js            ✅ Updated
├── services/
│   └── mysqlAuthService.js ✨ NEW
├── controllers/
│   └── mysqlAuthController.js ✨ NEW
├── validators/
│   └── authValidator.js    ✨ NEW
└── routes/
    ├── mysqlAuthRoutes.js  ✨ NEW
    └── index.js            ✅ Updated
```

---

## Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Input validation
- ✅ SQL injection protection (Sequelize)
- ✅ Token expiration
- ✅ Multi-tenant isolation

---

## Testing

```bash
# Test with valid credentials
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier": "admin", "password": "password123"}'

# Test with invalid password
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier": "admin", "password": "wrongpass"}'

# Test with missing fields
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier": "admin"}'
```

---

## Notes

- Identifier can be either username or email
- Password must be at least 6 characters
- Token expires based on JWT_EXPIRE config (default: 7 days)
- User can have multiple workspaces with different roles
- Superadmin flag indicates global admin access
