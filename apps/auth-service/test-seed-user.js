const bcrypt = require('bcryptjs');
const { Client } = require('pg');

async function seedTestUser() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'haianhtk11',
    database: process.env.DB_NAME || 'chat_app',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Hash password
    const hashedPassword = await bcrypt.hash('Test123!@#', 12);

    // Insert test user
    const query = `
      INSERT INTO users (email, username, password_hash, is_active)
      VALUES ($1, $2, $3, true)
      ON CONFLICT (email) DO UPDATE SET
        password_hash = EXCLUDED.password_hash,
        is_active = true,
        updated_at = CURRENT_TIMESTAMP
      RETURNING id, email, username;
    `;

    const result = await client.query(query, ['test@example.com', 'testuser', hashedPassword]);

    console.log('Test user created/updated:');
    console.log(result.rows[0]);

    // Clean up old reset codes for test user
    await client.query('DELETE FROM password_reset_codes WHERE user_id = $1', [result.rows[0].id]);
    console.log('Cleaned up old reset codes');

  } catch (error) {
    console.error('Error seeding test user:', error);
  } finally {
    await client.end();
    console.log('Disconnected from database');
  }
}

if (require.main === module) {
  seedTestUser();
}

module.exports = { seedTestUser };
