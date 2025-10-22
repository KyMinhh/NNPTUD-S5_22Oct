var express = require('express');
var router = express.Router();
let users = require('../schemas/users');
let roles = require('../schemas/roles');
let bcrypt = require('bcrypt');
let jwt = require('jsonwebtoken')
let { Response } = require('../utils/responseHandler')
let { Authentication, Authorization } = require('../utils/authHandler')
let { validatorRegister, validatorChangpassword, validatedResult } = require('../utils/validator')
const crypto = require('crypto');
const { sendPasswordResetEmail, sendPasswordResetSuccessEmail } = require('../utils/mailHandler');
const { VERIFICATION_EMAIL_TEMPLATE,
    PASSWORD_RESET_SUCCESS_TEMPLATE,
    PASSWORD_RESET_REQUEST_TEMPLATE  } = require('../utils/emailTemplates');

router.post('/register', validatorRegister, validatedResult, async function (req, res, next) {
  let role = await roles.findOne({ name: "User" });
  role = role._id;
  let newUser = new users({
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: role
  })
  await newUser.save();
  Response(res, 200, true, "dang ki thanh cong");
});
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await users.findOne({ username });
    if (!user) {
      return Response(res, 401, false, 'User không tồn tại');
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return Response(res, 401, false, 'Sai mật khẩu');
    }
    const token = jwt.sign(
      { _id: user._id.toString() },
      process.env.JWT_SECRET || 'NNPTUD',
      { expiresIn: '15m' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return Response(res, 200, true, { token, expiresIn: '15m' });

  } catch (err) {
    console.error(err);
    return Response(res, 500, false, 'Internal Server Error');
  }
});
router.post("/logout", function (req, res, next) {
  try {
    res.cookie("token", "");
    Response(res, 200, true, "logout thanh cong");
  } catch (error) {
    Response(res, 404, false, "token sai");
  }
})
router.get('/me', Authentication, Authorization("ADMIN", "MOD", "USER"), async function (req, res, next) {
  let user = await users.findById(req.userId).select(
    "username email fullname avatarURL"
  ).populate({
    path: 'role',
    select: 'name'
  });
  Response(res, 200, true, user)
})
router.post('/changepassword', Authentication, validatorChangpassword, validatedResult, async function (req, res, next) {
  let user = await users.findById(req.userId);
  if (bcrypt.compareSync(req.body.oldpassword, user.password)) {
    user.password = req.body.newpassword;
    await user.save();
    Response(res, 200, true, "doi password thanh cong");
  } else {
    Response(res, 400, false, "oldpassword khong dung");
  }

})
router.post('/changeavatar', Authentication, async function (req, res, next) {
  let user = await users.findById(req.userId);
  user.avatarURL = req.body.newAvatarUrl;
  await user.save();
  Response(res, 200, true, "doi avatar thanh cong");
})
router.post('/forgotpassword', async (req, res) => {
  try {
    const { email } = req.body;                
    if (!email) return Response(res, 400, false, 'Email is required');

    const user = await users.findOne({ email });
    if (!user) return Response(res, 404, false, 'Email không tồn tại');

    // Tạo token ngẫu nhiên và hạn dùng 1h
    const resetToken = crypto.randomBytes(32).toString('hex');   // ✅ đúng chính tả
    user.resetToken = resetToken;
    user.resetTokenExpiration = Date.now() + 60 * 60 * 1000; // 1 giờ

    await user.save(); // ✅ lưu trước khi gửi mail

    // Gửi email (Mailtrap)
    await sendPasswordResetEmail(
      user.email,
      PASSWORD_RESET_REQUEST_TEMPLATE.replace('{resetURL}', `http://localhost:3000/resetpassword?token=${resetToken}`)
    );
    return Response(res, 200, true, 'Vui lòng kiểm tra email để reset password');
  } catch (err) {
    console.error(err);
    return Response(res, 500, false, 'Internal Server Error');
  }
});

router.post('/resetpassword/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token) return Response(res, 400, false, 'Token is required');
    if (!newPassword) return Response(res, 400, false, 'New password is required');

    const user = await users.findOne({
      resetToken: token,
      resetTokenExpiration: { $gt: Date.now() }
    });

    if (!user) return Response(res, 400, false, 'Token không hợp lệ hoặc đã hết hạn');

    user.password = newPassword;
    user.resetToken = undefined;
    user.resetTokenExpiration = undefined;
    await user.save();

    await sendPasswordResetSuccessEmail(user.email, PASSWORD_RESET_SUCCESS_TEMPLATE);

    return Response(res, 200, true, 'Đặt lại mật khẩu thành công');
  } catch (err) {
    console.error(err);
    return Response(res, 500, false, 'Internal Server Error');
  }
});

module.exports = router;
