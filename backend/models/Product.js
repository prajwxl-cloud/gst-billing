const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String },
  hsnCode: { type: String },
  price: { type: Number, required: true, min: 0 },
  gstRate: { type: Number, default: 18, enum: [0, 5, 12, 18, 28] },
  unit: { type: String, default: 'Nos' },
  stock: { type: Number, default: 0, min: 0 },
  category: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
