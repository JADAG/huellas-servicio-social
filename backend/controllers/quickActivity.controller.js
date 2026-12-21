const QuickActivity = require("../models/quickActivity.model");
const Activity = require("../models/activity.model");
const catchAsync = require("../utils/catchAsync");

exports.getAllQuickActivities = catchAsync(async (req, res, next) => {
    const quickActivities = await QuickActivity.find().sort({
        createdAt: -1,
      });

  res.status(200).json({
    status: "success",
    results: quickActivities.length,
    data: {
      documents: quickActivities,
    },
  });
});

exports.createQuickActivity = catchAsync(async (req, res, next) => {
    const quickActivity = await QuickActivity.create(req.body);
  
    res.status(201).json({
      status: "success",
      data: {
        document: quickActivity,
      },
    });
});

exports.updateQuickActivity = catchAsync(async (req, res, next) => {
    const quickActivity = await QuickActivity.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );
  
    if (!quickActivity) {
      return res.status(404).json({
        status: "fail",
        message: "Quick activity not found",
      });
    }
  
    res.status(200).json({
      status: "success",
      data: {
        document: quickActivity,
      },
    });
  });

  exports.deleteQuickActivity = catchAsync(async (req, res, next) => {
    const quickActivity = await QuickActivity.findByIdAndDelete(
      req.params.id,
    );
  
    if (!quickActivity) {
      return res.status(404).json({
        status: "fail",
        message: "Quick activity not found",
      });
    }
  
    res.status(204).json({
      status: "success",
      data: null,
    });
  });

  exports.publishQuickActivity = catchAsync(async (req, res, next) => {
    const quickActivity = await QuickActivity.findById(req.params.id);
  
    if (!quickActivity) {
      return res.status(404).json({
        status: "fail",
        message: "Quick activity not found",
      });
    }
  
    const activity = await Activity.create({
      title: quickActivity.title,
      description: quickActivity.description,
      type: quickActivity.type,
      valueInHours: quickActivity.valueInHours,
      startDate: req.body.startDate,
      dueDate: req.body.dueDate,
      startTime: req.body.startTime ?? quickActivity.startTime,
      endTime: req.body.endTime ?? quickActivity.endTime,
      maxParticipants:
        req.body.maxParticipants ?? quickActivity.maxParticipants,
      comments: req.body.comments ?? quickActivity.comments,
    });
  
    res.status(201).json({
      status: "success",
      data: {
        document: activity,
      },
    });
  });
