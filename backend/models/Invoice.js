const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  hsnCode: { type: String },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, default: 'Nos' },
  price: { type: Number, required: true },
  gstRate: { type: Number, default: 18 },
  discount: { type: Number, default: 0 },
  subtotal: { type: Number, required: true },
  gstAmount: { type: Number, required: true },
  total: { type: Number, required: true }
});

const invoiceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  invoiceNumber: { type: String },
  invoiceDate: { type: Date, required: true, default: Date.now },
  dueDate: { type: Date },
  customer: {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    gstin: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
  },
  items: [invoiceItemSchema],
  subtotal: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  cgst: { type: Number, default: 0 },
  sgst: { type: Number, default: 0 },
  igst: { type: Number, default: 0 },
  totalGst: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  notes: { type: String },
  terms: { type: String },
  status: { type: String, enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'], default: 'draft' },
  paymentMode: { type: String, enum: ['cash', 'upi', 'bank_transfer', 'cheque', 'card', ''], default: '' },
  paidDate: { type: Date }
}, { timestamps: true });

invoiceSchema.pre('save', async function(next) {
  if (this.invoiceNumber) return next();
  try {
    const last = await mongoose.model('Invoice').findOne({ userId: this.userId }).sort({ createdAt: -1 }).select('invoiceNumber');
    if (last && last.invoiceNumber) {
      const num = parseInt(last.invoiceNumber.replace(/[^0-9]/g, '')) + 1;
      this.invoiceNumber = 'INV-' + String(num).padStart(4, '0');
    } else {
      this.invoiceNumber = 'INV-0001';
    }
    next();
  } catch(err) { next(err); }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
