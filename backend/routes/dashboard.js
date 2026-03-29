const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [totalInvoices, totalCustomers, totalProducts, invoices] = await Promise.all([
      Invoice.countDocuments({ userId }),
      Customer.countDocuments({ userId }),
      Product.countDocuments({ userId }),
      Invoice.find({ userId }).select('grandTotal status invoiceDate createdAt')
    ]);

    const totalSales = invoices.reduce((sum, inv) => sum + (inv.status !== 'cancelled' ? inv.grandTotal : 0), 0);
    const paidInvoices = invoices.filter(i => i.status === 'paid').length;
    const pendingInvoices = invoices.filter(i => ['draft', 'sent'].includes(i.status)).length;
    const overdueInvoices = invoices.filter(i => i.status === 'overdue').length;

    const thisMonthSales = invoices
      .filter(i => new Date(i.invoiceDate) >= startOfMonth && i.status !== 'cancelled')
      .reduce((sum, i) => sum + i.grandTotal, 0);

    const lastMonthSales = invoices
      .filter(i => new Date(i.invoiceDate) >= startOfLastMonth && new Date(i.invoiceDate) <= endOfLastMonth && i.status !== 'cancelled')
      .reduce((sum, i) => sum + i.grandTotal, 0);

    // Monthly chart data (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const mSales = invoices
        .filter(inv => new Date(inv.invoiceDate) >= mStart && new Date(inv.invoiceDate) <= mEnd && inv.status !== 'cancelled')
        .reduce((sum, inv) => sum + inv.grandTotal, 0);
      monthlyData.push({
        month: mStart.toLocaleString('default', { month: 'short' }),
        year: mStart.getFullYear(),
        sales: mSales,
        count: invoices.filter(inv => new Date(inv.invoiceDate) >= mStart && new Date(inv.invoiceDate) <= mEnd).length
      });
    }

    res.json({
      success: true,
      stats: { totalSales, totalInvoices, totalCustomers, totalProducts, paidInvoices, pendingInvoices, overdueInvoices, thisMonthSales, lastMonthSales },
      monthlyData
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/recent-invoices', protect, async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).limit(10)
      .select('invoiceNumber customer.name grandTotal status invoiceDate');
    res.json({ success: true, invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
