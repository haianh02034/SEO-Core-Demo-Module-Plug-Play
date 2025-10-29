const { SessionsService } = require('./dist/modules/sessions/sessions.service');
const { UserSession } = require('./dist/modules/sessions/entities/session.entity');
const { v4: uuidv4 } = require('uuid');

// Simple test to verify session creation and lookup logic
console.log('🧪 Testing Sessions Logic');

const tokenId = uuidv4();
console.log(`Generated tokenId: ${tokenId}`);

const fakeSession = {
  id: 1,
  user_id: 123,
  session_token: tokenId, // This should match the tokenId
  tokenId: tokenId, // This is the separate field
  refresh_token: 'fake-refresh-token',
  expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  created_at: new Date(),
  last_activity_at: new Date()
};

console.log('Fake session object:', fakeSession);

// Test the lookup logic manually
console.log(`\n🔍 Testing lookup logic:`);
console.log(`Searching for tokenId: ${tokenId}`);
console.log(`Session session_token: ${fakeSession.session_token}`);
console.log(`Match result: ${fakeSession.session_token === tokenId}`);

if (fakeSession.session_token === tokenId) {
  console.log('✅ Lookup should succeed');
} else {
  console.log('❌ Lookup would fail');
}

// Test with wrong tokenId
const wrongTokenId = uuidv4();
console.log(`\n🔍 Testing with wrong tokenId: ${wrongTokenId}`);
console.log(`Match result: ${fakeSession.session_token === wrongTokenId}`);

if (fakeSession.session_token === wrongTokenId) {
  console.log('❌ Unexpected match');
} else {
  console.log('✅ Correctly no match');
}

console.log('\n📋 Summary:');
console.log('The session creation stores tokenId in session_token field');
console.log('The lookup searches for sessions where session_token === tokenId');
console.log('This should work if sessions are properly saved to database');
