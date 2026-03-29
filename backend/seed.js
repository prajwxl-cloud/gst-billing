const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Customer = require('./models/Customer');
const Product = require('./models/Product');
const Invoice = require('./models/Invoice');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany({}), Customer.deleteMany({}), Product.deleteMany({}), Invoice.deleteMany({}),
      mongoose.models.Counter ? mongoose.model('Counter').deleteMany({}) : Promise.resolve()
    ]);
    console.log('Cleared existing data');

    // Create admin user
    const user = await User.create({
      name: 'Rajesh Kumar',
      email: 'admin@gstbilling.com',
      password: 'Admin@123',
      businessName: 'Kumar Enterprises',
      gstin: '27AABCU9603R1ZX',
      phone: '9876543210',
      address: 'Shop No. 5, Nehru Market',
      city: 'Aurangabad',
      state: 'Maharashtra',
      pincode: '431001'
    });
    console.log('Created admin user: admin@gstbilling.com / Admin@123');

    // Create customers
    const customers = await Customer.insertMany([
      { userId: user._id, name: 'Amit Shah Traders', email: 'amit@shahtraders.com', phone: '9812345678', gstin: '27AAAAA0000A1Z5', address: '12 MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001' },
      { userId: user._id, name: 'Priya Electronics', email: 'priya@electronics.com', phone: '9823456789', gstin: '27BBBBB1111B1Z5', address: '45 FC Road', city: 'Nashik', state: 'Maharashtra', pincode: '422001' },
      { userId: user._id, name: 'Suresh Kumar & Sons', email: 'suresh@sons.com', phone: '9834567890', address: '78 Station Road', city: 'Nagpur', state: 'Maharashtra', pincode: '440001' },
      { userId: user._id, name: 'Meera Fashions', email: 'meera@fashions.com', phone: '9845678901', gstin: '27CCCCC2222C1Z5', address: '23 Fashion Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      { userId: user._id, name: 'Deepak Hardware', email: 'deepak@hardware.com', phone: '9856789012', address: '56 Industrial Area', city: 'Solapur', state: 'Maharashtra', pincode: '413001' }
    ]);
    console.log('Created 5 customers');

    // Create products
    const products = await Product.insertMany([
      { userId: user._id, name: 'Office Chair', hsnCode: '9401', price: 4500, gstRate: 18, unit: 'Nos', stock: 25, category: 'Furniture' },
      { userId: user._id, name: 'A4 Paper Ream (500 sheets)', hsnCode: '4802', price: 350, gstRate: 12, unit: 'Ream', stock: 200, category: 'Stationery' },
      { userId: user._id, name: 'HP Laptop 15.6"', hsnCode: '8471', price: 45000, gstRate: 18, unit: 'Nos', stock: 10, category: 'Electronics' },
      { userId: user._id, name: 'Samsung Monitor 24"', hsnCode: '8528', price: 12000, gstRate: 18, unit: 'Nos', stock: 15, category: 'Electronics' },
      { userId: user._id, name: 'Printer Ink Cartridge', hsnCode: '3215', price: 800, gstRate: 18, unit: 'Nos', stock: 50, category: 'Stationery' },
      { userId: user._id, name: 'Wooden Table', hsnCode: '9403', price: 8500, gstRate: 18, unit: 'Nos', stock: 8, category: 'Furniture' },
      { userId: user._id, name: 'USB-C Hub', hsnCode: '8473', price: 1500, gstRate: 18, unit: 'Nos', stock: 30, category: 'Electronics' },
      { userId: user._id, name: 'Notebook (200 pages)', hsnCode: '4820', price: 120, gstRate: 12, unit: 'Nos', stock: 150, category: 'Stationery' }
    ]);
    console.log('Created 8 products');

    // Create sample invoices for past 6 months
    const invoiceData = [];
    const statuses = ['paid', 'paid', 'paid', 'sent', 'draft', 'overdue'];
    const now = new Date();

    for (let m = 5; m >= 0; m--) {
      const invoiceCount = Math.floor(Math.random() * 4) + 3;
      for (let i = 0; i < invoiceCount; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const prod1 = products[Math.floor(Math.random() * products.length)];
        const prod2 = products[Math.floor(Math.random() * products.length)];
        const qty1 = Math.floor(Math.random() * 5) + 1;
        const qty2 = Math.floor(Math.random() * 3) + 1;
        const sub1 = prod1.price * qty1;
        const sub2 = prod2.price * qty2;
        const gst1 = sub1 * prod1.gstRate / 100;
        const gst2 = sub2 * prod2.gstRate / 100;
        const subtotal = sub1 + sub2;
        const totalGst = gst1 + gst2;
        const grandTotal = subtotal + totalGst;
        const date = new Date(now.getFullYear(), now.getMonth() - m, Math.floor(Math.random() * 28) + 1);
        const num = invoiceData.length + 1;
        invoiceData.push({
          userId: user._id,
          invoiceDate: date,
          dueDate: new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000),
          customer: { customerId: customer._id, name: customer.name, email: customer.email, phone: customer.phone, gstin: customer.gstin, address: customer.address, city: customer.city, state: customer.state },
          items: [
            { productId: prod1._id, name: prod1.name, hsnCode: prod1.hsnCode, quantity: qty1, unit: prod1.unit, price: prod1.price, gstRate: prod1.gstRate, discount: 0, subtotal: sub1, gstAmount: gst1, total: sub1 + gst1 },
            { productId: prod2._id, name: prod2.name, hsnCode: prod2.hsnCode, quantity: qty2, unit: prod2.unit, price: prod2.price, gstRate: prod2.gstRate, discount: 0, subtotal: sub2, gstAmount: gst2, total: sub2 + gst2 }
          ],
          subtotal, cgst: totalGst / 2, sgst: totalGst / 2, igst: 0, totalGst, grandTotal,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          notes: 'Thank you for your business!',
          terms: 'Payment due within 30 days.'
        });
      }
    }

    console.log('Creating sample invoices...');
    let created = 0;
    for (const invData of invoiceData) {
      const { invoiceNumber: _removed, ...rest } = invData; // remove manual number; let hook assign it
      await Invoice.create(rest);
      created++;
    }
    console.log(`Created ${created} sample invoices`);
    console.log('\n✅ Seed completed successfully!');
    console.log('Login: admin@gstbilling.com | Password: Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
