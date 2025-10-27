const { Client } = require('pg');

async function checkResetCode() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'haianhtk11',
    database: process.env.DB_NAME || 'chat_app',
  });

  try {
    await client.connect();
    console.log('🔍 Kiểm tra reset code cho user ID: 2\n');

    const result = await client.query(`
      SELECT
        id,
        user_id,
        code,
        used,
        expires_at,
        created_at,
        EXTRACT(EPOCH FROM (expires_at - NOW())) / 60 as minutes_remaining
      FROM password_reset_codes
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `, [2]);

    if (result.rows.length === 0) {
      console.log('❌ Không tìm thấy reset code nào!');
      return;
    }

    const code = result.rows[0];
    console.log('✅ Reset code được tạo thành công!');
    console.log('📋 Chi tiết:');
    console.log(`   ID: ${code.id}`);
    console.log(`   User ID: ${code.user_id}`);
    console.log(`   Code: ${code.code} (6 ký tự)`);
    console.log(`   Đã sử dụng: ${code.used ? 'Có' : 'Chưa'}`);
    console.log(`   Thời hạn: ${code.expires_at}`);
    console.log(`   Còn lại: ${Math.round(code.minutes_remaining)} phút`);

    if (!code.used && code.minutes_remaining > 0) {
      console.log('\n🎯 Reset code hợp lệ và sẵn sàng sử dụng!');
      console.log('💡 Test với Postman: Sử dụng code này để reset password');
    } else {
      console.log('\n⏰ Code đã hết hạn hoặc đã sử dụng');
    }

  } catch (error) {
    console.error('❌ Lỗi khi kiểm tra code:', error);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  checkResetCode();
}
