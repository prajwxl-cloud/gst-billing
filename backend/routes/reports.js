const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Invoice = require('../models/Invoice');

router.get('/', protect, async (req, res) => {
  try {
    const { period = 'monthly', startDate, endDate } = req.query;
    const userId = req.user._id;
    const now = new Date();
    let start, end;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else if (period === 'daily') {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    } else if (period === 'weekly') {
      const day = now.getDay();
      start = new Date(now); start.setDate(now.getDate() - day);
      end = new Date(now); end.setDate(now.getDate() + (6 - day));
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    const invoices = await Invoice.find({
      userId,
      invoiceDate: { $gte: start, $lte: end }
    }).sort({ invoiceDate: 1 });

    const totalSales = invoices.filter(i => i.status !== 'cancelled').reduce((s, i) => s + i.grandTotal, 0);
    const totalGst = invoices.filter(i => i.status !== 'cancelled').reduce((s, i) => s + i.totalGst, 0);
    const totalSubtotal = invoices.filter(i => i.status !== 'cancelled').reduce((s, i) => s + i.subtotal, 0);
    const paidAmount = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0);
    const pendingAmount = invoices.filter(i => ['draft', 'sent'].includes(i.status)).reduce((s, i) => s + i.grandTotal, 0);

    const dailyBreakdown = {};
    invoices.forEach(inv => {
      const date = new Date(inv.invoiceDate).toISOString().split('T')[0];
      if (!dailyBreakdown[date]) dailyBreakdown[date] = { date, sales: 0, count: 0, gst: 0 };
      if (inv.status !== 'cancelled') {
        dailyBreakdown[date].sales += inv.grandTotal;
        dailyBreakdown[date].gst += inv.totalGst;
        dailyBreakdown[date].count++;
      }
    });

    res.json({
      success: true,
      summary: { totalSales, totalGst, totalSubtotal, paidAmount, pendingAmount, invoiceCount: invoices.length, period, start, end },
      invoices,
      dailyBreakdown: Object.values(dailyBreakdown)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
