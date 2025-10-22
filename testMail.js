require('dotenv').config();
const { sendPasswordResetEmail } = require('./utils/mailhandler');

sendPasswordResetEmail('example@domain.com', '123456')
  .then(() => console.log('✅ Mail sent successfully!'))
  .catch(err => console.error('❌ Mail error:', err));
