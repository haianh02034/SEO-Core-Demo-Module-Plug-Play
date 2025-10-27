// Test script for reset password functionality
// Run this from the project root directory

const axios = require('axios');

// Configuration
const API_GATEWAY_URL = 'http://localhost:3000/api/v1'; // From frontend env
const TEST_EMAIL = 'haianh29112003@gmail.com'; // Your email that received the code
const RESET_CODE = '111662'; // Code from email
const NEW_PASSWORD = 'NewPassword123!@#'; // Must meet requirements

console.log('🧪 Testing Reset Password Functionality...\n');

// Test 1: First attempt forgot-password to get new code
console.log('📤 Step 1: Requesting forgot password (optional, code already received)...');
axios.post(`${API_GATEWAY_URL}/auth/forgot-password`, {
  email: TEST_EMAIL
})
.then(response => {
  console.log('✅ Forgot password response:', response.data);
})
.catch(error => {
  console.log('⚠️  Forgot password error (expected if rate limited):', error.response?.statusText);
});

// Test 2: Reset password with code from email
console.log('\n🔄 Step 2: Resetting password with code 111662...');
axios.post(`${API_GATEWAY_URL}/auth/reset-password`, {
  email: TEST_EMAIL,
  code: RESET_CODE,
  newPassword: NEW_PASSWORD
})
.then(response => {
  console.log('✅ Password reset successful!');
  console.log('📝 Response:', response.data);

  // Test 3: Try to login with new password
  console.log('\n🔐 Step 3: Testing login with new password...');
  return axios.post(`${API_GATEWAY_URL}/auth/login`, {
    email: TEST_EMAIL,
    password: NEW_PASSWORD,
    remember_me: true
  });
})
.then(response => {
  console.log('✅ Login successful with new password!');
  console.log('🎉 Test completed successfully!');
})
.catch(error => {
  if (error.response?.status === 401) {
    console.log('❌ Login failed - this is expected if user doesn\'t exist or wrong credentials');
  } else {
    console.log('❌ Error during reset:', error.response?.data || error.message);
  }
});

console.log('\n💡 Alternative: Visit http://localhost:5173 manually to test the UI flow');
console.log('1. Go to /forgot-password');
console.log('2. Enter your email');
console.log('3. Check email for code');
console.log('4. Auto-redirect to /reset-password');
console.log('5. Enter code + new password');
console.log('6. Login with new credentials');
