// Authentication Debugging Script for Frontend Issues
// This script tests the exact same API calls that the frontend uses

const axios = require('axios');

// Configuration - User's actual credentials
const API_BASE_URL = 'http://localhost:3000/api/v1'; // From VITE_API_BASE_URL or config
const TEST_EMAIL = 'haianh29112@gmail.com'; // User's actual email
const TEST_PASSWORD = 'Haianhtk11@'; // User's actual password

console.log('🔧 Authentication Debug Test\n');

async function debugAuthentication() {
  try {
    console.log('1️⃣ Testing Login (same as frontend LoginForm.tsx)...');
    const loginData = {
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      remember_me: true
    };

    console.log('   Login payload:', loginData);

    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
      withCredentials: true, // This matches frontend api.ts
    });

    console.log('✅ Login response status:', loginResponse.status);
    console.log('✅ Login response data keys:', Object.keys(loginResponse.data));
    console.log('✅ Access token length:', loginResponse.data.accessToken ? 'Present' : 'Missing');

    // Check if cookies were set
    if (loginResponse.headers['set-cookie']) {
      console.log('🍪 Cookies set by server:');
      loginResponse.headers['set-cookie'].forEach(cookie => {
        console.log('   Cookie:', cookie.substring(0, 50) + '...');
      });
    } else {
      console.log('⚠️  No cookies set in response headers');
    }

    console.log('\n2️⃣ Testing Refresh Token Flow (same as frontend)...');
    // Test refresh endpoint (this is what fails in frontend after login)
    console.log('   Testing /auth/refresh endpoint...');
    try {
      const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
        withCredentials: true, // Use the cookie set in login request
      });

      console.log('✅ Refresh successful!');
      console.log('   New access token received:', refreshResponse.data.accessToken ? 'Yes' : 'No');

      // Use the new token for protected routes
      const accessToken = refreshResponse.data.accessToken;

    console.log('\n3️⃣ Testing Protected Route Access with Refreshed Token...');

      const profileResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        withCredentials: true,
      });

      console.log('✅ Profile access successful:', profileResponse.data);

    } catch (refreshError) {
      console.log('❌ Refresh failed:', refreshError.response?.status, refreshError.response?.data);
      console.log('   This is likely the core issue - frontend refresh requests are failing');
      console.log('   Trying protected route with original token instead...');

      const accessToken = loginResponse.data.accessToken;
      try {
        const profileResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        });

        console.log('✅ Profile access with original token successful:', !!profileResponse.data);

      } catch (profileError) {
        console.log('❌ Even original token failed:', profileError.response?.status);
      }
    }

    console.log('\n4️⃣ Testing Password Reset (same as frontend ResetPasswordForm.tsx)...');
    // First, try to get a reset code
    try {
      console.log('   Requesting forgot password code...');
      const forgotResponse = await axios.post(`${API_BASE_URL}/auth/forgot-password`, {
        email: TEST_EMAIL
      });
      console.log('✅ Forgot password response:', forgotResponse.data);
    } catch (error) {
      console.log('⚠️  Forgot password failed (might be rate limited):', error.response?.data);
    }

    // Test reset password (use a real code from email)
    const RESET_CODE = '111662'; // Replace with code from email
    const NEW_PASSWORD = 'NewPassword123!';

    const resetData = {
      email: TEST_EMAIL,
      code: RESET_CODE,
      newPassword: NEW_PASSWORD
    };

    console.log('   Reset password payload:', {
      email: resetData.email,
      code: resetData.code,
      newPassword: '[HIDDEN]'
    });

    const resetResponse = await axios.post(`${API_BASE_URL}/auth/reset-password`, resetData, {
      withCredentials: true,
    });

    console.log('✅ Password reset successful:', resetResponse.data);

    console.log('\n4️⃣ Testing Login with New Password...');
    const newLoginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: NEW_PASSWORD,
      remember_me: true
    }, {
      withCredentials: true,
    });

    console.log('✅ New login successful:', newLoginResponse.data.accessToken ? 'Token received' : 'No token');

  } catch (error) {
    console.error('\n❌ Error occurred:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
      console.error('Headers:', error.response.headers);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Request setup error:', error.message);
    }
  }
}

// Browser debugging instructions
function printBrowserDebugInstructions() {
  console.log('\n🌐 BROWSER DEBUGGING INSTRUCTIONS:');
  console.log('====================================');
  console.log('1. Open http://localhost:5173 in Chrome/Edge');
  console.log('2. Open DevTools (F12)');
  console.log('3. Go to Console tab');
  console.log('4. Look for 🔐 prefixed messages');
  console.log('');
  console.log('5. Go to Application → Cookies → localhost');
  console.log('   - Look for refreshToken cookie');
  console.log('   - Check SameSite, Secure, HttpOnly flags');
  console.log('');
  console.log('6. Go to Network tab');
  console.log('   - Filter by /auth/');
  console.log('   - Check request headers (withCredentials)');
  console.log('   - Check response headers (Set-Cookie)');
  console.log('   - Look for CORS preflight OPTIONS requests');
  console.log('');
  console.log('7. For login navigation issue:');
  console.log('   - Check if Zustand state updates');
  console.log('   - Verify ProtectedRoute re-render');
  console.log('   - Check localStorage/sessionStorage');
  console.log('');
  console.log('8. For reset password issue:');
  console.log('   - Check form validation errors');
  console.log('   - Verify API call is made');
  console.log('   - Check network headers');
}

async function main() {
  printBrowserDebugInstructions();
  console.log('\n🚀 Running API tests...\n');
  await debugAuthentication();
  console.log('\n✅ Debug test completed!');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { debugAuthentication };
