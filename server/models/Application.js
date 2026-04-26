const mongoose = require('mongoose');

const STATUSES = ['applied', 'phone-screen', 'interview', 'offer', 'rejected', 'withdrawn'];

const ApplicationSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  status: { type: String, enum: STATUSES, default: 'applied' },
  dateApplied: { type: Date, default: Date.now },
  location: { type: String, trim: true, default: '' },
  salaryRange: { type: String, trim: true, default: '' },
  jobUrl: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
}, { timestamps: true });

const Application = mongoose.model('Application', ApplicationSchema);

module.exports = Application;
module.exports.STATUSES = STATUSES;
