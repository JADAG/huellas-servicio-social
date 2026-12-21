const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { verifyToken } = require("../utils/jwt");
const User = require("../models/user.model");

exports.protect = catchAsync(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    return next(new AppError("Not authenticated", 401));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new AppError("User no longer exists", 401));
  }

  req.user = user;
  next();
});
