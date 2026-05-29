require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/business-website';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));


// ✅ Schemas
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const quoteSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: { type: String, default: '' },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);
const Quote = mongoose.model('Quote', quoteSchema);


// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Static files
app.use(express.static(path.join(__dirname, 'public')));


// ✅ Email Configuration (SECURE)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// ✅ Check SMTP connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ SMTP Error:', error);
  } else {
    console.log('✅ SMTP Server Ready');
  }
});

// ✅ Email function
async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html
    });
    console.log('✅ Email sent');
  } catch (error) {
    console.error('❌ Email error:', error);
  }
}


// ================= ROUTES =================

// 📩 CONTACT
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    let timestamp = new Date();
    try {
      const newContact = await Contact.create({ name, email, phone, message });
      timestamp = newContact.timestamp;
    } catch (dbErr) {
      console.error('DB Error on contact:', dbErr.message);
    }

    const emailHtml = `
      <h2>New Contact Inquiry</h2>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone}</p>
      <p><b>Message:</b> ${message}</p>
      <p><b>Time:</b> ${timestamp}</p>
    `;

    await sendEmail(process.env.SMTP_USER, 'New Contact Inquiry', emailHtml);

    res.json({ success: true, message: 'Contact submitted successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// 📩 QUOTE
app.post('/api/quote', async (req, res) => {
  try {
    const { name, email, phone, company, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    let timestamp = new Date();
    try {
      const newQuote = await Quote.create({ name, email, phone, company, message });
      timestamp = newQuote.timestamp;
    } catch (dbErr) {
      console.error('DB Error on quote:', dbErr.message);
    }

    const emailHtml = `
      <h2>New Quote Request</h2>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone}</p>
      <p><b>Company:</b> ${company || 'N/A'}</p>
      <p><b>Message:</b> ${message}</p>
      <p><b>Time:</b> ${timestamp}</p>
    `;

    await sendEmail(process.env.SMTP_USER, 'New Quote Request', emailHtml);

    res.json({ success: true, message: 'Quote submitted successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// 🛒 CHECKOUT
app.post('/api/checkout', async (req, res) => {
  try {
    const { name, email, phone, cart, total } = req.body;

    if (!name || !email || !phone || !cart || cart.length === 0) {
      return res.status(400).json({ error: 'Missing data' });
    }

    const cartHtml = cart.map(item =>
      `<li>${item.name} - ₹${item.price} x ${item.quantity} = ₹${item.price * item.quantity}</li>`
    ).join('');

    const emailHtml = `
      <h2>New Purchase Order</h2>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone}</p>
      <h3>Order Details:</h3>
      <ul>${cartHtml}</ul>
      <p><b>Total:</b> ₹${total}</p>
      <p><b>Time:</b> ${new Date().toISOString()}</p>
    `;

    await sendEmail(process.env.SMTP_USER, 'New Purchase Order', emailHtml);

    res.json({ success: true, message: 'Order submitted successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// ================= SERVER =================
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});