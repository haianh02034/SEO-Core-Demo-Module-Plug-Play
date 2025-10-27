const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');

// Stress test with multiple concurrent users
const BASE_URL = 'http://localhost:3001/api/v1/auth';
const CONCURRENT_USERS = 10;
const REQUESTS_PER_USER = 5;

// Create different test users
function createTestUsers(count) {
  return Array.from({ length: count }, (_, i) => ({
    email: `test-user-${i}@example.com`,
    password: 'Test123!@#'
  }));
}

// Create database records for test users
async function setupTestUsers() {
  console.log('🛠️  Setting up test users...');

  const { Client } = require('pg');
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    await client.connect();
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('Test123!@#', 12);

    const users = createTestUsers(CONCURRENT_USERS);

    for (const user of users) {
      await client.query(`
        INSERT INTO users (email, username, password_hash, is_active)
        VALUES ($1, $2, $3, true)
        ON CONFLICT (email) DO UPDATE SET
          password_hash = EXCLUDED.password_hash,
          is_active = true
      `, [user.email, `user${users.indexOf(user)}`, hashedPassword]);
    }

    console.log(`✅ Created/updated ${users.length} test users`);

  } catch (error) {
    console.error('❌ Failed to setup test users:', error);
  } finally {
    await client.end();
  }
}

// Test single user workflow
async function testUserWorkflow(userIndex, jar) {
  const api = wrapper(axios.create({ jar }));
  const user = createTestUsers(CONCURRENT_USERS)[userIndex];

  const results = {
    login: false,
    accessToken: false,
    refresh: false,
    rateLimit: false,
  };

  try {
    // Login
    const loginResponse = await api.post(`${BASE_URL}/login`, user);
    if (loginResponse.status === 201 && loginResponse.data.accessToken) {
      results.login = true;
    }

    const accessToken = loginResponse.data.accessToken;

    // Test access token
    if (accessToken) {
      try {
        const meResponse = await axios.get(`${BASE_URL}/me`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (meResponse.status === 200) {
          results.accessToken = true;
        }
      } catch (error) {
        // Expected to fail if token expired
      }
    }

    // Test refresh functionality (rapid requests to test rate limiting)
    let refreshSuccessCount = 0;
    let rateLimitHit = false;

    for (let i = 0; i < REQUESTS_PER_USER; i++) {
      try {
        const refreshResponse = await api.post(`${BASE_URL}/refresh`);
        if (refreshResponse.status === 201) {
          refreshSuccessCount++;
        }
      } catch (error) {
        if (error.response?.status === 429) {
          rateLimitHit = true;
        }
      }
    }

    if (refreshSuccessCount > 0) {
      results.refresh = true;
    }

    if (rateLimitHit) {
      results.rateLimit = true;
    }

  } catch (error) {
    console.error(`❌ User ${userIndex} test failed:`, error.message);
  }

  return results;
}

// Run stress test
async function runStressTest() {
  console.log('🚀 Starting Multi-User Stress Test\n');
  console.log(`📊 Testing: ${CONCURRENT_USERS} concurrent users`);
  console.log(`🔄 Each user making: ${REQUESTS_PER_USER} refresh requests\n`);

  try {
    await setupTestUsers();

    // Run all users concurrently
    const promises = [];
    const startTime = Date.now();

    for (let i = 0; i < CONCURRENT_USERS; i++) {
      const jar = new CookieJar();
      promises.push(testUserWorkflow(i, jar));
    }

    const results = await Promise.all(promises);
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;

    // Analyze results
    const summary = {
      totalUsers: CONCURRENT_USERS,
      successfulLogins: results.filter(r => r.login).length,
      accessTokensValid: results.filter(r => r.accessToken).length,
      refreshWorking: results.filter(r => r.refresh).length,
      rateLimitsHit: results.filter(r => r.rateLimit).length,
      totalTime: duration,
      avgTimePerUser: duration / CONCURRENT_USERS
    };

    console.log('📈 TEST RESULTS:');
    console.log('================');
    console.log(`✅ Successful logins: ${summary.successfulLogins}/${summary.totalUsers}`);
    console.log(`✅ Valid access tokens: ${summary.accessTokensValid}/${summary.totalUsers}`);
    console.log(`🔄 Refresh working: ${summary.refreshWorking}/${summary.totalUsers}`);
    console.log(`🛡️  Rate limits triggered: ${summary.rateLimitsHit}/${summary.totalUsers}`);
    console.log(`⏱️  Total time: ${summary.totalTime.toFixed(2)}s`);
    console.log(`📊 Average time per user: ${summary.avgTimePerUser.toFixed(2)}s`);

    // Performance assessment
    if (summary.successfulLogins === summary.totalUsers) {
      console.log('\n✅ EXCELLENT: All users logged in successfully!');
    }

    if (summary.refreshWorking >= summary.totalUsers * 0.8) {
      console.log('✅ EXCELLENT: Refresh working for >80% of users!');
    }

    if (summary.rateLimitsHit > 0) {
      console.log('🛡️  GOOD: Rate limiting is working to prevent spam!');
    }

    if (summary.avgTimePerUser < 2.0) {
      console.log('⚡ EXCELLENT: Performance is good!');
    }

  } catch (error) {
    console.error('🚫 Stress test failed:', error);
  }
}

// Test concurrent login stress
async function testConcurrentLogins() {
  console.log('\n🔥 Testing Concurrent Login Stress...\n');

  const users = createTestUsers(CONCURRENT_USERS);
  const startTime = Date.now();

  // All users try to login simultaneously
  const promises = users.map(user => axios.post(`${BASE_URL}/login`, user));

  try {
    const results = await Promise.allSettled(promises);
    const endTime = Date.now();

    const fulfilled = results.filter(r => r.status === 'fulfilled').length;
    const rejected = results.filter(r => r.status === 'rejected').length;

    console.log(`🚀 Concurrent login results:`);
    console.log(`✅ Successful: ${fulfilled}`);
    console.log(`❌ Failed: ${rejected}`);
    console.log(`⏱️  Duration: ${(endTime - startTime)}ms`);

    if (fulfilled >= CONCURRENT_USERS * 0.8) {
      console.log('🎯 GOOD: System handles concurrent logins well!');
    }

  } catch (error) {
    console.error('❌ Concurrent login test failed:', error);
  }
}

if (require.main === module) {
  runStressTest().then(() => testConcurrentLogins());
}

module.exports = { runStressTest, testConcurrentLogins, setupTestUsers };
