/**
 * seed-user.js — Creates a test user in acadly_db.
 *
 *  Usage:
 *    node seed-user.js                          (uses DB_PASSWORD from .env)
 *    node seed-user.js --password=YourPassword  (override password)
 *
 *  Creates: test@acadly.com / Test@1234
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const mysql  = require('mysql2/promise');

const args    = process.argv.slice(2);
const pwArg   = args.find(a => a.startsWith('--password='));
const dbPass  = pwArg !== undefined
  ? pwArg.replace('--password=', '')
  : (process.env.DB_PASSWORD || '');

const email    = 'test@acadly.com';
const password = 'Test@1234';
const name     = 'Test User';

async function seed() {
  const db = mysql.createPool({
    host    : process.env.DB_HOST || 'localhost',
    port    : Number(process.env.DB_PORT) || 3306,
    user    : process.env.DB_USER || 'root',
    password: dbPass,
    database: process.env.DB_NAME || 'acadly_db',
  });

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      console.log('ℹ️  User already exists:', email);
      await db.end();
      return;
    }

    const hash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (email, password_hash, password, name, role, is_active)
       VALUES (?, ?, ?, ?, 'student', 1)`,
      [email, hash, hash, name]
    );
    const userId = result.insertId;

    await db.query(
      'INSERT INTO user_profiles (user_id, xp_total, streak_days) VALUES (?, 0, 0) ON DUPLICATE KEY UPDATE user_id=user_id',
      [userId]
    );
    await db.query(
      'INSERT INTO user_progress (user_id) VALUES (?) ON DUPLICATE KEY UPDATE user_id=user_id',
      [userId]
    );

    console.log('');
    console.log('🎉 Test account created!');
    console.log('   Email   :', email);
    console.log('   Password:', password);
    console.log('');
    console.log('✅ You can now log in at http://localhost:3000/Login.html');

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('');
      console.error('💡 MySQL rejected the password. Run:');
      console.error('   node seed-user.js --password=YourMySQLPassword');
    }
  } finally {
    try { await db.end(); } catch (_) {}
    process.exit(0);
  }
}

seed();
