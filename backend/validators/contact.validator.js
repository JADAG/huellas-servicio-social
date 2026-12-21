const {check}= require('express-validator');

const contactChecks = [
    check('contactMail').isEmail().withMessage('Invalid email'),
    check('status').isString().withMessage('Invalid status'),
    check('followupDate').custom((value) => {
        if (!value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)) {
            throw new Error('Invalid followup date');
        }
        return true;
    }),
    check('followupDateList').optional({checkFalsy: true}).isArray().withMessage('Invalid followup date list'),
]

module.exports = {
    contactChecks,
};
