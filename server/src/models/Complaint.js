// Mongoose schema for complaints
const mongoose = require('mongoose');

const CATEGORIES = ['Wi-Fi/Network', 'Water', 'Classroom', 'Lab', 'Security', 'Faculty/Staff', 'Placement', 'ID Card/Admin', 'Other'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, required: true, enum: CATEGORIES },
  location: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, enum: STATUSES, default: 'Open' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
