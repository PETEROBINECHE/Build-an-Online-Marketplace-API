const multer = require("multer");

const fileFitter = (req, file, cb) => {
  const fileType = ["image/svg", "image/png", "image/jpeg", "image/jpg"];

  if (!fileType.includes(file.mimetype)) {
    cb("invalid picture format", false);
  } else {
    cb(null, true);
  }
};

const limits = {
  fileSize: 1024 * 1024,
};

const destination = (req, file, cb) => {
  cb(null, "./filefolder");
};

const fileName = (req, file, cb) => {
  cb(null, file.originalname);
};

const storage = multer.diskStorage({
  destination,
  fileName,
});

const upload = multer({
  storage,
  fileFitter,
  limits,
});

module.exports = upload;
