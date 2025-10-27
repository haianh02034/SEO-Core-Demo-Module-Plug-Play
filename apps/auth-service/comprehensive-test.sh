#!/bin/bash

BASE_URL="http://localhost:3001/api/v1/auth"
echo "🧪 Running Comprehensive Auth Service Tests..."
echo "=============================================="

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_RUN=0
TESTS_PASSED=0

# Function to run a test
run_test() {
    local test_name="$1"
    local command="$2"
    local expected_status="$3"

    TESTS_RUN=$((TESTS_RUN + 1))
    echo -e "\n${YELLOW}Test $TESTS_RUN: $test_name${NC}"

    # Run the command and capture both exit code and output
    local output
    local status_code
    output=$(eval "$command" 2>&1)
    status_code=$?

    # Check if the status code matches expected (or if output contains expected status)
    if [[ "$output" =~ \"statusCode\":\ *${expected_status} ]] || [[ $status_code -eq $expected_status ]]; then
        echo -e "${GREEN}✅ PASSED${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    else
        echo -e "${RED}❌ FAILED${NC}"
        echo "Expected status: $expected_status"
        echo "Actual output: $output"
    fi
}

# Function to test endpoint with fresh token
test_with_fresh_token() {
    local test_name="$1"
    local endpoint="$2"
    local method="${3:-GET}"

    TESTS_RUN=$((TESTS_RUN + 1))
    echo -e "\n${YELLOW}Test $TESTS_RUN: $test_name${NC}"

    # Get fresh token
    local login_response
    login_response=$(curl -s -X POST "$BASE_URL/login" \
        -H "Content-Type: application/json" \
        -d '{"email":"test@example.com","password":"NewTest123!@#"}')

    local token
    token=$(echo "$login_response" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

    if [ -z "$token" ]; then
        echo -e "${RED}❌ FAILED - Could not get access token${NC}"
        return
    fi

    # Test the endpoint
    local response
    if [ "$method" = "GET" ]; then
        response=$(curl -s -X GET "$BASE_URL/$endpoint" \
            -H "Authorization: Bearer $token")
    else
        response=$(curl -s -X POST "$BASE_URL/$endpoint" \
            -H "Authorization: Bearer $token" \
            -H "Content-Type: application/json" \
            -d "$4")
    fi

    if echo "$response" | grep -q "Unauthorized"; then
        echo -e "${RED}❌ FAILED - Unauthorized${NC}"
        echo "Response: $response"
    else
        echo -e "${GREEN}✅ PASSED${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    fi
}

echo "1. Testing Basic Authentication Flow"
echo "-----------------------------------"

# Test 1: User Registration
run_test "User Registration" \
    "curl -s -X POST '$BASE_URL/register' -H 'Content-Type: application/json' -d '{\"email\":\"test_new_$(date +%s)@example.com\",\"password\":\"Test123\",\"username\":\"testuser_$(date +%s)\"}'" \
    "201"

# Test 2: User Login
run_test "User Login" \
    "curl -s -X POST '$BASE_URL/login' -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"password\":\"NewTest123!@#\"}'" \
    "201"

# Test 3: Invalid Login
run_test "Invalid Login" \
    "curl -s -X POST '$BASE_URL/login' -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"password\":\"WrongPassword\"}'" \
    "401"

echo -e "\n2. Testing Protected Endpoints"
echo "-----------------------------"

# Test 4: Profile Retrieval (requires fresh token)
test_with_fresh_token "Profile Retrieval" "me"

# Test 5: Session Management (requires fresh token)
test_with_fresh_token "Session Management" "sessions"

echo -e "\n3. Testing Password Reset Flow"
echo "------------------------------"

# Test 6: Forgot Password Request
run_test "Forgot Password Request" \
    "curl -s -X POST '$BASE_URL/forgot-password' -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\"}'" \
    "200"

# Test 7: Reset Password (using existing code from database)
run_test "Reset Password" \
    "curl -s -X POST '$BASE_URL/reset-password' -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"code\":\"985921\",\"newPassword\":\"AnotherTest123!@#\"}'" \
    "200"

echo -e "\n4. Testing Security Features"
echo "---------------------------"

# Test 8: Rate Limiting - Registration
echo "Testing registration rate limiting..."
rate_limit_count=0
for i in {1..8}; do
    response=$(curl -s -X POST "$BASE_URL/register" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"ratetest$i@example.com\",\"password\":\"Test123\",\"username\":\"ratetest$i\"}" \
        -w "%{http_code}" -o /dev/null)

    if [ "$response" = "429" ]; then
        rate_limit_count=$((rate_limit_count + 1))
    fi
done

TESTS_RUN=$((TESTS_RUN + 1))
echo -e "\n${YELLOW}Test $TESTS_RUN: Rate Limiting Test${NC}"
if [ "$rate_limit_count" -gt 0 ]; then
    echo -e "${GREEN}✅ PASSED - Rate limiting working ($rate_limit_count requests blocked)${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${RED}❌ FAILED - No rate limiting detected${NC}"
fi

echo -e "\n5. Testing 2FA Setup"
echo "-------------------"

# Test 9: Generate 2FA Secret (requires fresh token)
test_with_fresh_token "2FA Secret Generation" "2fa/generate"

echo -e "\n6. Testing Logout"
echo "----------------"

# Test 10: Logout (requires fresh token)
test_with_fresh_token "User Logout" "logout" "POST"

echo -e "\n=============================================="
echo -e "📊 Test Results Summary"
echo -e "=============================================="
echo -e "Tests Run: $TESTS_RUN"
echo -e "Tests Passed: $TESTS_PASSED"
echo -e "Tests Failed: $((TESTS_RUN - TESTS_PASSED))"
echo -e "Success Rate: $((TESTS_PASSED * 100 / TESTS_RUN))%"
echo -e "\n🎉 Testing Complete!"
