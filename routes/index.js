var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  // No view engine is configured; serve a simple response or redirect to a static page
  // Redirect to the available static page under /public
  return res.redirect('/resetpassword.html');
});

module.exports = router;
