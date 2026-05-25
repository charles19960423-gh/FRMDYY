const bcrypt = require('bcryptjs');

// 生成密码哈希
const password = 'Admin@123';
const hash = bcrypt.hashSync(password, 10);

console.log('原始密码:', password);
console.log('加密后的哈希:', hash);
console.log('\n请将此哈希更新到数据库的 sys_user 表中');

// 更新 SQL
console.log('\nSQL更新语句:');
console.log(`UPDATE sys_user SET password = '${hash}' WHERE username = 'admin';`);