const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  contactMail: {
    type: String,
    required: true,
  },
  associatedStudentID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  followupDate: {
    type: Date,
    required: true,
  },
  followupDateList: {
    type: [Date],
    required: false,
    default: [],
  },
});

const Contact = mongoose.model("Contact", contactSchema);
module.exports = Contact;
