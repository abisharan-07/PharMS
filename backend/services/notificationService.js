const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// SMS configuration
let twilioClient;
if (process.env.TWILIO_SID && process.env.TWILIO_SID.startsWith('AC')) {
  twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
} else {
  console.warn('Twilio credentials missing or invalid. SMS notifications disabled.');
}

const sendEmail = async (to, subject, text) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email error:', error);
  }
};

const sendSMS = async (to, message) => {
  if (!twilioClient) {
    console.warn('Cannot send SMS: Twilio client not initialized');
    return;
  }
  try {
    await twilioClient.messages.create({
      body: message,
      to,
      from: process.env.TWILIO_PHONE
    });
    console.log(`SMS sent to ${to}`);
  } catch (error) {
    console.error('SMS error:', error);
  }
};

module.exports = { sendEmail, sendSMS };