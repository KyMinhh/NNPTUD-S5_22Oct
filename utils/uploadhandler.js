let multer = require('multer');
let fs = require('fs');
let path = require('path');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '..', 'resources', 'files');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Prevent directory traversal and keep original name suffix
    const original = path.basename(file.originalname);
    cb(null, Date.now() + '-' + original);
  }
});

const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'];
function fileFilter(req, file, cb) {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, PDF, and TXT are allowed.'));
  }
}

function uploadSingle(fieldName = 'file') {
  return multer({ storage, fileFilter }).single(fieldName);
}

function buildFileUrl(req, fileName) {
  return `${req.protocol}://${req.get('host')}/files/${fileName}`;
}

function uploadMultiple(fieldName = 'files') {
  return multer({ storage, fileFilter }).array(fieldName);
}

module.exports = {
  uploadSingle,
  buildFileUrl,
  uploadMultiple
};
