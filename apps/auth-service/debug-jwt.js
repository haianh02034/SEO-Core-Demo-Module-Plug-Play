const jwt = require('jsonwebtoken');
const fs = require('fs');

// Read .env file to get the JWT secret
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

console.log('JWT_SECRET:', JWT_SECRET ? '✅ Set' : '❌ Not set');

// Test access token generation/decoding
const testPayload = {
  username: 'testuser',
  sub: 2,
  email: 'test@example.com',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15 minutes
};

console.log('\n📝 Test Payload:', testPayload);

try {
  // Generate test token
  const testToken = jwt.sign(testPayload, JWT_SECRET);
  console.log('📤 Generated Token:', testToken);

  // Decode and verify the token
  const decoded = jwt.verify(testToken, JWT_SECRET);
  console.log('📥 Decoded Token:', decoded);

  console.log('✅ JWT Generation/Verification works!');

  // Test with the actual token from the server (you can paste one here)
  const actualToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InRlc3R1c2VyIiwic3ViIjoiMiIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTc2MTIwNzg4MSwiZXhwIjoxNzYxMjA4NzgxfQ.bptQwwAULtcjNiT1sv7VT9rsW-ku3IgF2PkdDk9zHag';

  try {
    const actualDecoded = jwt.verify(actualToken, JWT_SECRET);
    console.log('🔍 Actual Server Token Decoded:', actualDecoded);
  } catch (error) {
    console.log('❌ Server Token Verification Failed:', error.message);
  }

} catch (error) {
  console.log('❌ JWT Test Failed:', error);
}
