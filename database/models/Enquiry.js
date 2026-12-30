const mongoose = require('mongoose');
const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  service: { type: String, enum: ['Civil Works', 'Mechanical Works', 'Electrical Works', 'Integrated Project', 'Other', ''], default: '' },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  status: { type: String, enum: ['New', 'In Progress', 'Completed', 'Closed'], default: 'New' },
  adminNote: { type: String, maxlength: 2000, default: '' }
}, { timestamps: true });
enquirySchema.index({ createdAt: -1 });
module.exports = mongoose.model('Enquiry', enquirySchema);
