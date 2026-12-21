const mongoose = require("mongoose");
const { GridFSBucket } = mongoose.mongo;

let bucket;

const getBucket = () => {
  if (!bucket) {
    const db = mongoose.connection.db;
    bucket = new GridFSBucket(db, { bucketName: "uploads" });
  }
  return bucket;
};

module.exports = { getBucket };
