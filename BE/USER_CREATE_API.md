# User Creation API Documentation

## Create User API

Creates a new user with workspace assignments and role mappings in a multi-tenant environment.

---

## Endpoint

### Create User
```http
POST /api/v1/users/create
```

**Authentication**: Required (Bearer token)
**Authorization**: Superadmin or Admin with user management rights

---

## Request

### Headers
```
Authorization: Bearer <auth_token>
Content-Type: application/json
```

### Request Body
```json
{
  "name": "ABC DS",
  "email": "abc@school.com",
  "username": "abc_ds",
  "password": "Temp@123",
  "workspace_config": [
    {
      "workspace_id": 1,
      "role_name": "Workspace Administrator"
    },
    {
      "workspace_id": 2,
      "role_name": "Business Analyst"
    }
  ]
}
```

### Request Parameters

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `name` | string | Yes | Full name of the user | 2-100 characters |
| `email` | string | Yes | Email address | Valid email format, unique per tenant |
| `username` | string | Yes | Username for login | 3-100 characters, alphanumeric + underscore only, unique per tenant |
| `password` | string | Yes | User password | Min 6 chars, must contain uppercase, lowercase, number, and special character |
| `workspace_config` | array | Yes | Workspace and role assignments | At least 1 workspace required |
| `workspace_config[].workspace_id` | integer | Yes | Workspace ID | Must exist and belong to the same tenant |
| `workspace_config[].role_name` | string | Yes | Role name | Must be a valid role (e.g., "Workspace Administrator", "Business Analyst") |

---

## Response Format

### Success Response (201 Created)

```json
{
  "statusCode": 201,
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user_id": 1234,
    "tenant_id": 1,
    "username": "abc_ds",
    "email": "abc@school.com",
    "is_superadmin": false,
    "created_at": "2026-02-02T10:30:00.000Z",
    "workspaces": [
      {
        "workspace_id": 433,
        "workspace_name": "Sunbeam Delhi",
        "role_id": 2,
        "role_name": "Workspace Administrator"
      },
      {
        "workspace_id": 434,
        "workspace_name": "Sunbeam Noida",
        "role_id": 3,
        "role_name": "Business Analyst"
      }
    ]
  }
}
```

### Error Responses

#### 401 Unauthorized (Missing/Invalid Token)
```json
{
  "status": "fail",
  "statusCode": 401,
  "message": "Not authorized to access this route"
}
```

#### 400 Bad Request (Validation Error)
```json
{
  "status": "fail",
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    },
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    }
  ]
}
```

#### 409 Conflict (Duplicate Email/Username)
```json
{
  "status": "fail",
  "statusCode": 409,
  "message": "Email already exists for this tenant"
}
```

#### 404 Not Found (Invalid Workspace/Role)
```json
{
  "status": "fail",
  "statusCode": 404,
  "message": "Workspace with ID 433 not found or doesn't belong to this tenant"
}
```

---

## Business Logic

### Authentication & Authorization
1. **Extract JWT token** from `Authorization` header
2. **Verify token** and decode user information
3. **Check permissions**: User must be either:
   - Superadmin (`is_superadmin: true`), OR
   - Admin with user management rights (workspace-level admin)

### Validation
1. **Input validation** using express-validator:
   - Name: 2-100 characters
   - Email: Valid email format
   - Username: 3-100 characters, alphanumeric + underscore only
   - Password: Min 6 chars, must contain uppercase, lowercase, number, and special character
   - Workspace config: At least 1 workspace required

2. **Business validation**:
   - Check for duplicate email in the same tenant
   - Check for duplicate username in the same tenant
   - Verify all workspace_ids belong to the authenticated user's tenant
   - Verify all role names exist in the roles table

### User Creation Process
1. **Start database transaction** (ensures atomicity)
2. **Check duplicates**: Query for existing user with same email/username in tenant
3. **Hash password**: Use bcrypt with salt rounds = 10
4. **Insert user**: Create record in `users` table with:
   - tenant_id (from authenticated user's token)
   - username, email, name
   - password_hash (bcrypt hashed)
   - is_superadmin: false (default for created users)

5. **Process workspace assignments**:
   - For each workspace_config item:
     - **Verify workspace exists** and belongs to the same tenant
     - **Lookup role_id** from role name
     - **Create user_workspace record** with user_id, workspace_id, role_id

6. **Commit transaction** if all successful, **rollback** on any error

7. **Return response** with user details and workspace assignments

---

## Database Operations

### Tables Affected

1. **users** - Main user record
```sql
INSERT INTO users (tenant_id, username, email, password_hash, name, is_superadmin, created_at)
VALUES (1, 'abc_ds', 'abc@school.com', '$2a$10$...', 'ABC DS', false, NOW());
```

2. **user_workspaces** - Workspace-role mappings
```sql
INSERT INTO user_workspaces (user_id, workspace_id, role_id)
VALUES (1234, 433, 2), (1234, 434, 3);
```

### Transaction Safety
- All operations wrapped in a database transaction
- On error: Automatic rollback, no partial data created
- On success: Commit all changes atomically

---

## Security Features

✅ **JWT Authentication** - Token-based access control  
✅ **Authorization** - Superadmin or Admin privileges required  
✅ **Password Hashing** - bcrypt with salt rounds = 10  
✅ **Input Validation** - Comprehensive field validation  
✅ **SQL Injection Protection** - Sequelize ORM parameterized queries  
✅ **Tenant Isolation** - Users cannot create users in other tenants  
✅ **Workspace Verification** - Ensures workspace belongs to same tenant  
✅ **Transaction Safety** - Atomic operations, rollback on error  

---

## Usage Examples

### cURL
```bash
# First, get auth token from login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Create user
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ABC DS",
    "email": "abc@school.com",
    "username": "abc_ds",
    "password": "Temp@123",
    "workspace_config": [
      {
        "workspace_id": 1,
        "role_name": "Workspace Administrator"
      },
      {
        "workspace_id": 2,
        "role_name": "Business Analyst"
      }
    ]
  }'
```

### JavaScript (Fetch)
```javascript
const createUser = async (token, userData) => {
  const response = await fetch('http://localhost:3001/api/v1/users/create', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();
  
  if (data.status === 'success') {
    console.log('User created:', data.data);
  } else {
    console.error('Error:', data.message);
  }
  
  return data;
};

// Usage
const newUser = {
  name: "ABC DS",
  email: "abc@school.com",
  username: "abc_ds",
  password: "Temp@123",
  workspace_config: [
    {
      workspace_id: 433,
      role_name: "Workspace Administrator"
    },
    {
      workspace_id: 434,
      role_name: "Business Analyst"
    }
  ]
};

const token = localStorage.getItem('token');
createUser(token, newUser);
```

### Axios
```javascript
import axios from 'axios';

const createUser = async (userData) => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await axios.post(
      'http://localhost:3001/api/v1/users/create',
      userData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data.data;
  } catch (error) {
    if (error.response) {
      throw error.response.data;
    }
    throw error;
  }
};
```

### React Hook Example
```javascript
import { useState } from 'react';

const useCreateUser = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createUser = async (userData) => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:3001/api/v1/users/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.status === 'success') {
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

  return { createUser, loading, error };
};

// Usage in component
function CreateUserForm() {
  const { createUser, loading, error } = useCreateUser();

  const handleSubmit = async (formData) => {
    try {
      const newUser = await createUser(formData);
      console.log('User created:', newUser);
      // Show success message, redirect, etc.
    } catch (err) {
      console.error('Failed to create user:', err);
    }
  };

  return (
    // Your form JSX
  );
}
```

---

## Testing

### Test Data Setup
```sql
-- Insert test tenant
INSERT INTO tenants (tenant_id, name, created_at) 
VALUES (1, 'Test School', NOW());

-- Insert test workspaces
INSERT INTO workspaces (workspace_id, tenant_id, name, created_at)
VALUES 
  (1, 1, 'Sunbeam Delhi', NOW()),
  (2, 1, 'Sunbeam Noida', NOW());

-- Insert test roles
INSERT INTO roles (role_id, name, description)
VALUES 
  (1, 'Superadmin', 'Full system access'),
  (2, 'Workspace Administrator', 'Workspace management access'),
  (3, 'Business Analyst', 'Analytics and reporting access'),
  (4, 'Teacher', 'Teaching and student management access');
```

### Test Cases

1. **Valid user creation**
```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","username":"testuser","password":"Test@123","workspace_config":[{"workspace_id":1,"role_name":"Business Analyst"}]}'
```

2. **Duplicate email**
```bash
# Create same user again - should get 409 Conflict
```

3. **Invalid workspace**
```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test2@example.com","username":"test2","password":"Test@123","workspace_config":[{"workspace_id":99999,"role_name":"Admin"}]}'
```

4. **Weak password**
```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test3@example.com","username":"test3","password":"weak","workspace_config":[{"workspace_id":433,"role_name":"Teacher"}]}'
```

---

## Implementation Files

```
BE/src/
├── models/mysql/
│   ├── User.js              ✅ Updated (added name field)
│   ├── Workspace.js         ✅ Existing
│   ├── Role.js              ✅ Existing
│   └── UserWorkspace.js     ✅ Existing
├── services/
│   └── userService.js       ✨ NEW (Complete rewrite)
├── controllers/
│   └── userController.js    ✨ NEW (Complete rewrite)
├── validators/
│   └── userValidator.js     ✨ NEW
├── middlewares/
│   └── authMiddleware.js    ✅ Updated (tenant_id extraction)
└── routes/
    ├── userRoutes.js        ✅ Updated
    └── index.js             ✅ Already configured
```

---

## Notes

- Password is never returned in API responses
- All operations are tenant-scoped (users can only create users in their own tenant)
- Transaction ensures data consistency - either all operations succeed or none do
- Workspace verification prevents assigning users to workspaces in other tenants
- Role names must exactly match entries in the roles table
- Multiple workspace assignments are supported
- Created users are never superadmins by default (security measure)

---

## Next Steps

1. **Create seed data** for testing (tenants, workspaces, roles)
2. **Test the endpoint** with Postman or cURL
3. **Implement role-based permissions** for more granular access control
4. **Add user update/delete endpoints**
5. **Add user listing with pagination**
