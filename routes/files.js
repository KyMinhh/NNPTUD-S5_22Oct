var express = require('express');
var router = express.Router();
var path = require('path');
var fs = require('fs');
const { uploadSingle, buildFileUrl, uploadMultiple } = require('../utils/uploadhandler');

router.get('/:fileName', function (req, res, next) {
    const safeName = path.basename(req.params.fileName);
    const filePath = path.join(__dirname, '../resources/files', safeName);
    console.log(filePath);
    if (fs.existsSync(filePath)) {
        return res.sendFile(path.resolve(filePath));
    } else {
        return res.status(404).send('File not found');
    }
});

router.post('/upload', uploadSingle('file'), (req, res) => {
    try {
        const fileName = req.file.filename;
        const fileUrl = buildFileUrl(req, fileName);

        return res.status(200).json({
            message: 'File uploaded successfully',
            filePath: fileUrl,
            fileName: fileName
        });
    } catch (error) {
        return res.status(500).json({
            message: 'File upload failed',
            error: error.message
        });
    }
});

router.post("/upload-multiple", uploadMultiple('files'), (req, res) => {
    try {
        const fileNames = req.files.map(file => file.filename);
        const fileUrls = fileNames.map(name => buildFileUrl(req, name))
        return res.status(200).json({
            message: 'Files uploaded successfully',
            filePaths: fileUrls,
            fileNames: fileNames
        });
    } catch (error) {
        return res.status(500).json({
            message: 'File upload failed',
            error: error.message
        });
    }
});

module.exports = router;
