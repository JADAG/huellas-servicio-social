const { validationResult } = require("express-validator");

const validator = (checks) => {
    return (req, res, next) => {
        if (req.method === "PATCH") {
            checks = checks.map(check => check.optional());
        }
        Promise.all(checks.map(check => check.run(req))).then(() => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            next();
        });
    };
};

module.exports = validator;
