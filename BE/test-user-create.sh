#!/bin/bash

echo "========================================="
echo "Testing User Creation API - Complete Flow"
echo "========================================="
echo ""

BASE_URL="http://localhost:3001/api/v1"

# Step 1: Login
echo "📝 Step 1: Logging in as superadmin..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "saurabh_gupta",
    "password": "test@123"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  echo "$LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful!"
echo "Token: ${TOKEN:0:30}..."
echo ""

# Step 2: Create User
echo "📝 Step 2: Creating new user..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/users/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test_'$(date +%s)'@school.com",
    "username": "testuser_'$(date +%s)'",
    "password": "Test@1234",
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
  }')

echo "$CREATE_RESPONSE"
echo ""

# Check if response contains "success" or status code 201
if echo "$CREATE_RESPONSE" | grep -q '"status":"success"'; then
  echo "✅ User created successfully!"
elif echo "$CREATE_RESPONSE" | grep -q '"statusCode":201'; then
  echo "✅ User created successfully!"
else
  echo "❌ User creation failed!"
  if echo "$CREATE_RESPONSE" | grep -q '"message"'; then
    MESSAGE=$(echo "$CREATE_RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    echo "   Error: $MESSAGE"
  fi
fi

echo ""
echo "========================================="
echo "Test Complete"
echo "========================================="
