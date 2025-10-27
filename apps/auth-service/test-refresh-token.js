const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');

// Test script to check refresh token functionality
const BASE_URL = 'http://localhost:3000/api/v1/auth';

// Test user credentials
const testUser = {
  email: 'test@example.com',
  password: 'Test123!@#'
};

// Create a cookie jar to handle httpOnly cookies
const jar = new CookieJar();
const api = wrapper(axios.create({ jar }));

async function testLoginWorkflow() {
  console.log('🧪 Testing Login Workflow...\n');

  try {
    // Step 1: Login to get tokens (using cookie jar)
    console.log('1. Logging in...');
    const loginResponse = await api.post(`${BASE_URL}/login`, testUser);
    console.log('Login successful:', loginResponse.data);

    const accessToken = loginResponse.data.accessToken;

    // Check if cookies were set
    const cookies = await jar.getCookies(BASE_URL);
    const refreshTokenCookie = cookies.find(c => c.key === 'refreshToken');

    console.log('Access Token:', accessToken ? '✅' : '❌');
    console.log('Refresh Token Cookie:', refreshTokenCookie ? '✅' : '❌');

    // Step 2: Test a protected endpoint with access token
    console.log('\n2. Testing protected endpoint...');
    const config = {
      headers: { Authorization: `Bearer ${accessToken}` }
    };

    try {
      const profileResponse = await axios.get(`${BASE_URL}/me`, config);
      console.log('Protected endpoint successful:', profileResponse.data);
    } catch (error) {
      console.log('Protected endpoint failed:', error.response?.status, error.response?.data);
    }

    // Step 3: Test refresh endpoint (should work without access token header)
    console.log('\n3. Testing refresh endpoint...');
    const refreshResponse = await api.post(`${BASE_URL}/refresh`);

    console.log('Refresh successful:', refreshResponse.data);
    const newAccessToken = refreshResponse.data.accessToken;

    // Step 4: Test with new access token
    console.log('\n4. Testing with refreshed token...');
    const newConfig = {
      headers: { Authorization: `Bearer ${newAccessToken}` }
    };

    const newProfileResponse = await axios.get(`${BASE_URL}/me`, newConfig);
    console.log('New access token works:', newProfileResponse.data);

    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.status, error.response?.data);
    console.error('Full error:', error.message);
  }
}

// Test spam scenario - multiple refresh calls
async function testRefreshSpam() {
  console.log('\n🧪 Testing Refresh Spam Protection...\n');

  try {
    // Login first using cookie jar
    const spamJar = new CookieJar();
    const spamApi = wrapper(axios.create({ jar: spamJar }));

    const loginResponse = await spamApi.post(`${BASE_URL}/login`, testUser);

    // Check if refresh cookie was set
    const cookies = await spamJar.getCookies(BASE_URL);
    const refreshTokenCookie = cookies.find(c => c.key === 'refreshToken');

    if (!refreshTokenCookie) {
      console.log('❌ No refresh token cookie from login');
      return;
    }

    console.log('Sending multiple refresh requests...');

    // Send multiple refresh requests simultaneously
    const promises = [];
    for (let i = 0; i < 15; i++) {
      promises.push(
        spamApi.post(`${BASE_URL}/refresh`).catch(err => err) // Don't fail on error
      );
    }

    const results = await Promise.all(promises);

    const successCount = results.filter(r => r.status === 201).length;
    const rateLimitCount = results.filter(r => r.response?.status === 429).length;
    const errorCount = results.filter(r => r.response?.status >= 400 && r.response?.status !== 429).length;

    console.log(`Results:`);
    console.log(`- Success: ${successCount}`);
    console.log(`- Rate Limited: ${rateLimitCount}`);
    console.log(`- Errors: ${errorCount}`);

    if (rateLimitCount > 0) {
      console.log('✅ Rate limiting is working!');
    } else {
      console.log('⚠️  No rate limiting detected');
    }

  } catch (error) {
    console.error('❌ Spam test failed:', error.message);
  }
}

// Test invalid refresh token
async function testInvalidRefresh() {
  console.log('\n🧪 Testing Invalid Refresh Token...\n');

  try {
    const response = await axios.post(`${BASE_URL}/refresh`, {}, {
      headers: {
        Cookie: 'refreshToken=invalid-token'
      }
    });

    console.log('❌ Should have failed but got:', response.data);

  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Invalid token properly rejected');
    } else {
      console.log('❌ Unexpected error:', error.response?.status, error.response?.data);
    }
  }
}

// Test refresh endpoint without authorization header (simulating interceptor issue)
async function testRefreshWithoutAuth() {
  console.log('\n🧪 Testing Refresh Without Access Token (Interceptor Issue)...\n');

  try {
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/login`, testUser);
    const refreshToken = loginResponse.headers['set-cookie']?.[0]?.split(';')[0]?.split('=')[1];

    if (!refreshToken) {
      console.log('❌ No refresh token from login');
      return;
    }

    // Try to call refresh WITH access token (this could cause loops)
    const accessToken = loginResponse.data.accessToken;

    console.log('1. Testing refresh WITH access token header (potential loop scenario)...');

    try {
      const response = await axios.post(`${BASE_URL}/refresh`, {}, {
        headers: {
          Cookie: `refreshToken=${refreshToken}`,
          Authorization: `Bearer ${accessToken}`  // This should NOT be sent to refresh
        }
      });

      console.log('❌ Refresh with access token succeeded - this could cause loops!');

    } catch (error) {
      console.log('✅ Refresh with access token failed as expected:', error.response?.status);
    }

    console.log('2. Testing refresh WITHOUT access token header (correct way)...');

    try {
      const response = await axios.post(`${BASE_URL}/refresh`, {}, {
        headers: {
          Cookie: `refreshToken=${refreshToken}`
          // No Authorization header
        }
      });

      console.log('✅ Refresh without access token succeeded');

    } catch (error) {
      console.log('❌ Refresh without access token failed:', error.response?.status, error.response?.data);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Auth Service Tests\n');

  try {
    await testLoginWorkflow();
    await testRefreshSpam();
    await testInvalidRefresh();
    await testRefreshWithoutAuth();

    console.log('\n🏁 All tests completed!');

  } catch (error) {
    console.error('🚫 Test suite failed:', error);
  }
}

// Run tests if called directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  testLoginWorkflow,
  testRefreshSpam,
  testInvalidRefresh,
  testRefreshWithoutAuth,
  runAllTests
};
