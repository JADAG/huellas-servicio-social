const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { getBucket } = require("../utils/gridfs");
const { ObjectId } = require("mongoose").Types;

exports.uploadFiles = catchAsync(async (req, res) => {
  const files = req.files;
  if (!files || files.length === 0) {
    return res.status(400).json({ status: "error", message: "No files uploaded" });
  }

  const bucket = getBucket();
  const results = [];

  for (const file of files) {
    const uploadStream = bucket.openUploadStream(file.originalname, {
      contentType: file.mimetype,
      metadata: { owner: req.user._id.toString() },
    });

    await new Promise((resolve, reject) => {
      uploadStream.on("finish", resolve);
      uploadStream.on("error", reject);
      uploadStream.end(file.buffer);
    });

    results.push({
      fileId: uploadStream.id.toString(),
      url: `${req.protocol}://${req.get("host")}/upload/${uploadStream.id.toString()}`,
      filename: file.originalname,
    });
  }

  res.status(201).json({ status: "success", files: results });
});

exports.getFile = catchAsync(async (req, res, next) => {
  const bucket = getBucket();
  let fileId;

  try {
    fileId = new ObjectId(req.params.fileId);
  } catch {
    return next(new AppError("Invalid file ID", 400));
  }

  const files = await bucket.find({ _id: fileId }).toArray();
  if (!files.length) {
    return next(new AppError("File not found", 404));
  }

  const isOwner = files[0].metadata?.owner === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwner) {
    return next(new AppError("You do not have permission to access this file", 403));
  }

  res.set("Content-Type", files[0].contentType || "application/octet-stream");
  res.set(
    "Content-Disposition",
    `inline; filename="${files[0].filename}"`,
  );

  bucket.openDownloadStream(fileId).pipe(res);
});

exports.deleteFile = catchAsync(async (req, res, next) => {
  const bucket = getBucket();

  let fileId;

  try {
    fileId = new ObjectId(req.params.fileId);
  } catch {
    return next(
      new AppError("Invalid file ID", 400),
    );
  }

  const files = await bucket
    .find({ _id: fileId })
    .toArray();

  if (!files.length) {
    return next(
      new AppError("File not found", 404),
    );
  }

  await bucket.delete(fileId);

  res.status(204).send();
});
