#!/bin/bash

BASE_URL="http://localhost:3001/api/v1/auth"

echo "🧪 Testing Auth Service with curl..."

# Login and capture cookies
echo -e "\n1. Login:"
LOGIN_RESPONSE=$(curl -s -v -X POST "$BASE_URL/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!@#"}' \
  -c cookies.txt 2>&1)

echo "$LOGIN_RESPONSE"

# Extract access token
ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
echo -e "\nAccess Token: $ACCESS_TOKEN"

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ No access token received"
  exit 1
fi

# Extract refresh token from cookies
REFRESH_TOKEN=$(grep "refreshToken" cookies.txt | cut -f7)
echo -e "Refresh Token from cookie: $REFRESH_TOKEN"

# Test /me endpoint
echo -e "\n2. Test /me endpoint:"
ME_RESPONSE=$(curl -s -X GET "$BASE_URL/me" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

echo "$ME_RESPONSE"

# Check if we got user data
if echo "$ME_RESPONSE" | grep -q "test@example.com"; then
  echo "✅ /me endpoint works!"
else
  echo "❌ /me endpoint failed - checking why..."
  echo "JWT Strategy might not be configured correctly"
fi

# Test refresh
echo -e "\n3. Test refresh endpoint (using cookie):"
REFRESH_RESPONSE=$(curl -s -X POST "$BASE_URL/refresh" \
  -b cookies.txt)

echo "$REFRESH_RESPONSE"

# Check if we got new token
if echo "$REFRESH_RESPONSE" | grep -q "accessToken"; then
  echo "✅ Refresh endpoint works!"
else
  echo "❌ Refresh endpoint failed - checking why..."
  echo "RefreshTokenGuard might not be working"
fi

# Cleanup
rm -f cookies.txt
