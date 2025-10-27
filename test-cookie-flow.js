const axios = require('axios');

// Test script to verify cookie flow through Gateway
// This simulates the exact flow that the frontend uses

const GATEWAY_URL = 'http://localhost:3000/api/v1';
const AUTH_SERVICE_URL = 'http://localhost:3001/api/v1';

// Test user credentials
const testUser = {
  email: 'test@example.com',
  password: 'Test123!@#'
};

// Enhanced test with detailed logging
async function testCookieConfiguration() {
  console.log('🔧 Testing Cookie Configuration...\n');

  try {
    // Test 1: Check if services are running
    console.log('1. Checking service health...');
    try {
      await axios.get(`${GATEWAY_URL.replace('/api/v1', '')}/api/v1/health`);
      console.log('   ✅ Gateway is running');
    } catch (error) {
      console.log('   ❌ Gateway not responding:', error.message);
    }

    try {
      await axios.get(`${AUTH_SERVICE_URL}/auth/login`);
      console.log('   ✅ Auth Service is running');
    } catch (error) {
      console.log('   ❌ Auth Service not responding:', error.message);
    }

  } catch (error) {
    console.log('   ⚠️  Health check failed, continuing with tests...\n');
  }
}

async function testCompleteCookieFlow() {
  console.log('🧪 Testing Complete Cookie Flow Through Gateway...\n');

  try {
    // Step 1: Login through Gateway (this is what frontend does)
    console.log('1. Logging in through Gateway...');
    const loginResponse = await axios.post(`${GATEWAY_URL}/auth/login`, testUser, {
      withCredentials: true, // This is crucial!
    });

    console.log('Login response status:', loginResponse.status);
    console.log('Login response data:', loginResponse.data);

    // Step 2: Check if Set-Cookie header was received
    const setCookieHeader = loginResponse.headers['set-cookie'];
    console.log('\n2. Set-Cookie header received:');
    if (setCookieHeader) {
      setCookieHeader.forEach(cookie => {
        console.log('   📄', cookie);
      });
    } else {
      console.log('   ❌ No Set-Cookie header received!');
    }

    // Step 3: Test refresh through Gateway (this should work if cookies are set correctly)
    console.log('\n3. Testing refresh through Gateway...');
    try {
      const refreshResponse = await axios.post(`${GATEWAY_URL}/auth/refresh`, {}, {
        withCredentials: true, // This is crucial!
      });

      console.log('✅ Refresh successful!');
      console.log('New access token:', refreshResponse.data.accessToken);

    } catch (refreshError) {
      console.log('❌ Refresh failed:', refreshError.response?.status, refreshError.response?.data);

      if (refreshError.response?.status === 401) {
        console.log('💡 This suggests cookies are not being saved by the browser');
        console.log('   Check DevTools → Application → Cookies → http://localhost:5173');
        console.log('   Should contain: refreshToken=...');
      }
    }

    // Step 4: Test protected endpoint
    console.log('\n4. Testing protected endpoint...');
    const accessToken = loginResponse.data.accessToken;

    try {
      const profileResponse = await axios.get(`${GATEWAY_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      console.log('✅ Protected endpoint successful!');
      console.log('Profile data:', profileResponse.data);

    } catch (profileError) {
      console.log('❌ Protected endpoint failed:', profileError.response?.status, profileError.response?.data);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.status, error.response?.data);
    console.error('Full error:', error.message);
  }
}

async function testDirectAuthService() {
  console.log('\n🧪 Testing Direct Auth Service (for comparison)...\n');

  try {
    // Login directly to Auth Service
    console.log('1. Logging in directly to Auth Service...');
    const loginResponse = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, testUser, {
      withCredentials: true,
    });

    console.log('Direct login response status:', loginResponse.status);
    console.log('Direct login response data:', loginResponse.data);

    // Check Set-Cookie header
    const setCookieHeader = loginResponse.headers['set-cookie'];
    console.log('\n2. Direct Set-Cookie header:');
    if (setCookieHeader) {
      setCookieHeader.forEach(cookie => {
        console.log('   📄', cookie);
      });
    } else {
      console.log('   ❌ No Set-Cookie header from Auth Service!');
    }

    // Test refresh directly
    console.log('\n3. Testing refresh directly...');
    try {
      const refreshResponse = await axios.post(`${AUTH_SERVICE_URL}/auth/refresh`, {}, {
        withCredentials: true,
      });

      console.log('✅ Direct refresh successful!');

    } catch (refreshError) {
      console.log('❌ Direct refresh failed:', refreshError.response?.status, refreshError.response?.data);
    }

  } catch (error) {
    console.error('❌ Direct test failed:', error.response?.status, error.response?.data);
  }
}

// Run both tests
async function runAllTests() {
  console.log('🚀 Starting Cookie Flow Tests\n');

  try {
    await testCookieConfiguration();
    await testCompleteCookieFlow();
    await testDirectAuthService();

    console.log('\n🏁 All tests completed!');
    console.log('\n📋 Summary:');
    console.log('If you see 401 errors on refresh, check:');
    console.log('1. NODE_ENV is set correctly in environment files');
    console.log('2. CORS origins match your frontend URL');
    console.log('3. Cookie domain is set to "localhost" for local development');
    console.log('4. secure: false and sameSite: "lax" for local development');
    console.log('5. Check browser DevTools → Application → Cookies');

  } catch (error) {
    console.error('🚫 Test suite failed:', error);
  }
}

// Run tests if called directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  testCompleteCookieFlow,
  testDirectAuthService,
  runAllTests
};
