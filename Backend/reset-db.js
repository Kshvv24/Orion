/**
 * reset-db.js — Drops and recreates acadly_db with the correct schema.
 *
 *  Usage:
 *    node reset-db.js                          (uses DB_PASSWORD from .env)
 *    node reset-db.js --password=YourPassword  (override password)
 *    node reset-db.js --password=""            (blank password)
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mysql = require('mysql2');
const fs    = require('fs');
const path  = require('path');

// Allow password override via CLI arg --password=xxx
const args = process.argv.slice(2);
const pwArg = args.find(a => a.startsWith('--password='));
const dbPassword = pwArg !== undefined
  ? pwArg.replace('--password=', '')
  : (process.env.DB_PASSWORD || '');

console.log('🔧 Using MySQL user:', process.env.DB_USER || 'root');
console.log('🔧 Password provided:', dbPassword ? '(hidden)' : '(empty)');
console.log('');

const conn = mysql.createConnection({
  host             : process.env.DB_HOST || 'localhost',
  port             : Number(process.env.DB_PORT) || 3306,
  user             : process.env.DB_USER || 'root',
  password         : dbPassword,
  multipleStatements: true,
});

conn.connect(err => {
  if (err) {
    console.error('❌ Cannot connect to MySQL:', err.message);
    console.error('');
    console.error('💡 If your MySQL root has a password, run:');
    console.error('   node reset-db.js --password=YourMySQLPassword');
    process.exit(1);
  }
  console.log('✅ Connected to MySQL server');

  const resetSql = `
    SET FOREIGN_KEY_CHECKS = 0;
    DROP DATABASE IF EXISTS acadly_db;
    CREATE DATABASE acadly_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    USE acadly_db;
    SET FOREIGN_KEY_CHECKS = 1;
  `;

  conn.query(resetSql, err => {
    if (err) {
      console.error('❌ Failed to reset database:', err.message);
      conn.end();
      process.exit(1);
    }
    console.log('✅ Database acadly_db reset');

    const schemaPath = path.join(__dirname, '../DataBase/schema.sql');
    const schemaSql  = fs.readFileSync(schemaPath, 'utf8');

    conn.query(schemaSql, err => {
      if (err) {
        console.error('❌ Error running schema.sql:', err.message);
      } else {
        console.log('✅ schema.sql applied — all tables created');
      }

      const seedPath = path.join(__dirname, '../DataBase/dashboard_demo_seed.sql');
      if (fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, 'utf8');
        conn.query(seedSql, err2 => {
          if (err2) console.warn('⚠️  Seed (non-fatal):', err2.message);
          else console.log('✅ Demo seed applied');
          finish();
        });
      } else {
        finish();
      }
    });
  });

  function finish() {
    conn.end();
    console.log('');
    console.log('🎉 Database ready! Now run:');
    console.log('   node seed-user.js --password=YourMySQLPassword');
  }
});
