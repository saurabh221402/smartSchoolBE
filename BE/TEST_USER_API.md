# Test User Creation API

## Prerequisites
1. Run seed script to populate database with test data
2. Get authentication token by logging in

## Step 1: Seed Database

```bash
cd /Users/saurabhgupta/DevelopmentProjects/DreamProject/SS/BE
node scripts/seedDatabase.js
```

This will create:
- Tenant: ABC School (ID: 1)
- Workspaces: Sunbeam Delhi (ID: 1), Sunbeam Noida (ID: 2)
- Roles: Superadmin, Workspace Administrator, Business Analyst, Teacher, Student
- Users:
  - Superadmin: saurabh / admin@abcschool.com / Admin@123
  - Admin: workspace_admin / workspace.admin@abcschool.com / Password@123
  - Teacher: teacher1 / teacher@abcschool.com / Teacher@123

## Step 2: Login to Get Token

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "saurabh",
    "password": "Admin@123"
  }'
```

Response:
```json
{
  "statusCode": 200,
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Saurabh Gupta",
      "email": "admin@abcschool.com",
      "is_superadmin": true
    },
    "auth": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_at": 1738761234
    },
    "workspaces": [...]
  }
}
```

**Copy the token from the response!**

## Step 3: Test User Creation

### Test 1: Valid User Creation

```bash
TOKEN="YOUR_TOKEN_HERE"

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

**Expected Result**: 201 Created with user details

### Test 2: Duplicate Email (Should Fail)

```bash
# Run the same command again
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Another User",
    "email": "abc@school.com",
    "username": "another_user",
    "password": "Temp@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      }
    ]
  }'
```

**Expected Result**: 409 Conflict - "Email already exists for this tenant"

### Test 3: Weak Password (Should Fail)

```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@school.com",
    "username": "testuser",
    "password": "weak",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      }
    ]
  }'
```

**Expected Result**: 400 Bad Request - Password validation error

### Test 4: Invalid Workspace (Should Fail)

```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test2@school.com",
    "username": "testuser2",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 99999,
        "role_name": "Teacher"
      }
    ]
  }'
```

**Expected Result**: 404 Not Found - "Workspace with ID 99999 not found or doesn't belong to this tenant"

### Test 5: Invalid Role (Should Fail)

```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test3@school.com",
    "username": "testuser3",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 1,
        "role_name": "Invalid Role"
      }
    ]
  }'
```

**Expected Result**: 404 Not Found - "Role 'Invalid Role' not found"

### Test 6: Multiple Workspaces with Different Roles

```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Multi Workspace User",
    "email": "multi@school.com",
    "username": "multi_user",
    "password": "Multi@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      },
      {
        "workspace_id": 434,
        "role_name": "Business Analyst"
      }
    ]
  }'
```

**Expected Result**: 201 Created with both workspace assignments

### Test 7: Unauthorized (No Token)

```bash
curl -X POST http://localhost:3001/api/v1/users/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test4@school.com",
    "username": "testuser4",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      }
    ]
  }'
```

**Expected Result**: 401 Unauthorized - "Not authorized to access this route"

## Quick Test Script

Save this as `test-user-api.sh`:

```bash
#!/bin/bash

echo "=== Testing User Creation API ==="
echo ""

# 1. Login
echo "1. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "saurabh",
    "password": "Admin@123"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  echo $LOGIN_RESPONSE | jq
  exit 1
fi

echo "✅ Login successful!"
echo "Token: ${TOKEN:0:20}..."
echo ""

# 2. Create user
echo "2. Creating new user..."
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test_'$(date +%s)'@school.com",
    "username": "testuser_'$(date +%s)'",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      },
      {
        "workspace_id": 434,
        "role_name": "Business Analyst"
      }
    ]
  }')

echo $CREATE_RESPONSE | jq

echo ""
echo "=== Test Complete ==="
```

Make it executable and run:
```bash
chmod +x test-user-api.sh
./test-user-api.sh
```

## Verification

After creating a user, verify in MySQL:

```sql
-- Check user was created
SELECT * FROM users WHERE email = 'abc@school.com';

-- Check workspace assignments
SELECT 
  u.username,
  u.email,
  w.name as workspace_name,
  r.name as role_name
FROM users u
JOIN user_workspaces uw ON u.user_id = uw.user_id
JOIN workspaces w ON uw.workspace_id = w.workspace_id
JOIN roles r ON uw.role_id = r.role_id
WHERE u.email = 'abc@school.com';
```
