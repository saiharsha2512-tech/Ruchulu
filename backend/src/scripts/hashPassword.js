import bcrypt from 'bcryptjs';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: node src/scripts/hashPassword.js "<strong-admin-password-min-10-chars>"');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log('\nAdd this to backend/.env as ADMIN_PASSWORD_HASH:\n');
console.log(hash);
console.log('');
