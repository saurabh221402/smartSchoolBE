#!/bin/bash

echo "=== Complete API Testing Flow ==="
echo ""

BASE_URL="http://localhost:3001/api/v1"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Test login
echo -e "${YELLOW}Step 1: Login to get authentication token${NC}"
LOGIN_RESPONSE=$(curl -s -X POST ${BASE_URL}/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "saurabh_gupta",
    "password": "test@123"
  }')

echo "$LOGIN_RESPONSE" | jq '.'

# Extract token
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.auth.token // empty')

if [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Login failed! Cannot proceed.${NC}"
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Login successful!${NC}"
echo "Token: ${TOKEN:0:30}..."
echo ""

# Step 2: Test user creation with VALID data
echo -e "${YELLOW}Step 2: Create user with valid data${NC}"
TIMESTAMP=$(date +%s)
CREATE_RESPONSE=$(curl -s -X POST ${BASE_URL}/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User '${TIMESTAMP}'",
    "email": "test'${TIMESTAMP}'@school.com",
    "username": "test'${TIMESTAMP}'",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 1,
        "role_name": "Workspace Administrator"
      }
    ]
  }')

echo "$CREATE_RESPONSE" | jq '.'

STATUS=$(echo $CREATE_RESPONSE | jq -r '.statusCode // .status')
if [ "$STATUS" == "201" ] || [ "$STATUS" == "success" ]; then
  echo -e "${GREEN}✅ User created successfully!${NC}"
else
  echo -e "${RED}❌ User creation failed!${NC}"
fi
echo ""

# Step 3: Test duplicate email (should fail)
echo -e "${YELLOW}Step 3: Try to create user with duplicate email (should fail)${NC}"
DUPLICATE_RESPONSE=$(curl -s -X POST ${BASE_URL}/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Another User",
    "email": "test'${TIMESTAMP}'@school.com",
    "username": "another'${TIMESTAMP}'",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "Teacher"
      }
    ]
  }')

echo "$DUPLICATE_RESPONSE" | jq '.'

STATUS=$(echo $DUPLICATE_RESPONSE | jq -r '.statusCode')
if [ "$STATUS" == "409" ]; then
  echo -e "${GREEN}✅ Duplicate email correctly rejected!${NC}"
else
  echo -e "${RED}❌ Should have rejected duplicate email${NC}"
fi
echo ""

# Step 4: Test invalid workspace (should fail)
echo -e "${YELLOW}Step 4: Try to create user with invalid workspace (should fail)${NC}"
INVALID_WS_RESPONSE=$(curl -s -X POST ${BASE_URL}/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid WS User",
    "email": "invalid'${TIMESTAMP}'@school.com",
    "username": "invalid'${TIMESTAMP}'",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 99999,
        "role_name": "Teacher"
      }
    ]
  }')

echo "$INVALID_WS_RESPONSE" | jq '.'

STATUS=$(echo $INVALID_WS_RESPONSE | jq -r '.statusCode')
if [ "$STATUS" == "404" ]; then
  echo -e "${GREEN}✅ Invalid workspace correctly rejected!${NC}"
else
  echo -e "${RED}❌ Should have rejected invalid workspace${NC}"
fi
echo ""

# Step 5: Test invalid role (should fail)
echo -e "${YELLOW}Step 5: Try to create user with invalid role (should fail)${NC}"
INVALID_ROLE_RESPONSE=$(curl -s -X POST ${BASE_URL}/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Role User",
    "email": "invalidrole'${TIMESTAMP}'@school.com",
    "username": "invalidrole'${TIMESTAMP}'",
    "password": "Test@123",
    "workspace_config": [
      {
        "workspace_id": 433,
        "role_name": "NonExistentRole"
      }
    ]
  }')

echo "$INVALID_ROLE_RESPONSE" | jq '.'

STATUS=$(echo $INVALID_ROLE_RESPONSE | jq -r '.statusCode')
if [ "$STATUS" == "404" ]; then
  echo -e "${GREEN}✅ Invalid role correctly rejected!${NC}"
else
  echo -e "${RED}❌ Should have rejected invalid role${NC}"
fi
echo ""

# Step 6: Test multiple workspaces
echo -e "${YELLOW}Step 6: Create user with multiple workspaces${NC}"
MULTI_WS_RESPONSE=$(curl -s -X POST ${BASE_URL}/users/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Multi Workspace User",
    "email": "multi'${TIMESTAMP}'@school.com",
    "username": "multi'${TIMESTAMP}'",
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
  }')

echo "$MULTI_WS_RESPONSE" | jq '.'

STATUS=$(echo $MULTI_WS_RESPONSE | jq -r '.statusCode')
WORKSPACE_COUNT=$(echo $MULTI_WS_RESPONSE | jq -r '.data.workspaces | length')
if [ "$STATUS" == "201" ] && [ "$WORKSPACE_COUNT" == "2" ]; then
  echo -e "${GREEN}✅ Multi-workspace user created successfully!${NC}"
else
  echo -e "${RED}❌ Multi-workspace creation failed${NC}"
fi
echo ""

echo -e "${GREEN}=== Testing Complete ===${NC}"
