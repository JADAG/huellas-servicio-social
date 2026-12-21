// Functions to fabricate controllers
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { validationResult } = require("express-validator");

exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findByIdAndDelete(req.params.id);

    if (!doc) {
      const error = new AppError(
        `No document found with ID ${req.params.id}`,
        404,
      );
      return next(error);
    }

    res.status(204).json({
      status: "success",
    });
  });

exports.updateOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const document = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!document) {
      const error = new AppError(
        `No document found with ID ${req.params.id}`,
        404,
      );
      return next(error);
    }

    res.status(200).json({
      status: "success",
      data: { document },
    });
  });

exports.createOne = (Model, checks) =>
  catchAsync(async (req, res, next) => {
      if (checks) {
          await Promise.all(checks.map(check => check.run(req)));
          const errors = validationResult(req);
          if (!errors.isEmpty()) {
              return res.status(400).json({ errors: errors.array() });
          }
      }

    const document = await Model.create(req.body);
    res.status(200).json({
      status: "success",
      data: { document },
    });
  });

exports.getOne = (Model, popOptions) =>
  catchAsync(async (req, res, next) => {
    let query = Model.findById(req.params.id);
    if (popOptions) {
      query.populate(popOptions);
    }
    const document = await query;

    if (!document) {
      const error = new AppError(
        `No document found with ID ${req.params.id}`,
        404,
      );
      return next(error);
    }

    res.status(200).json({
      status: "success",
      data: { document },
    });
  });

exports.getAll = (Model, View = "") =>
  catchAsync(async (req, res) => {
    const documents = await Model.find();

    if (View.length > 0) {
      // If a view is specified, render the view with the data
      res.status(200).render(View, {
        status: "success",
        results: documents.length,
        documents,
      });
    } else {
      // Otherwise, send the JSON response
      res.status(200).json({
        status: "success",
        results: documents.length,
        data: { documents },
      });
    }
  });
