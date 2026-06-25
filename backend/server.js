const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
// ─── In-Memory Database (replace with Firebase/MongoDB for production) ───────
const db = {
  leads: [],
  emails: [],
  clicks: [],
};

// ─── Email Transporter (configure with your SMTP credentials) ────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password',
  },
});

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';

// ─── Helper: AI Lead Classification using Claude API ─────────────────────────
async function classifyLead(requirement) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Classify this lead requirement into a category and priority. Respond ONLY with JSON.
Requirement: "${requirement}"
Response format: {"category": "...", "priority": "High|Medium|Low", "reason": "..."}
Categories: AI Automation, Web Development, Mobile App, Data Analytics, E-commerce, Cybersecurity, Cloud Services, Other`,
        }],
      }),
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  } catch {
    return { category: 'Other', priority: 'Medium', reason: 'Could not classify' };
  }
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// POST /api/leads — Submit a new lead
app.post('/api/leads', async (req, res) => {
  const { name, email, phone, company, requirement } = req.body;
  if (!name || !email || !phone || !requirement) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const leadId = uuidv4();
  const emailId = uuidv4();
  const trackingPixelUrl = `${BASE_URL}/api/track/open/${emailId}`;
  const trackableLinkId = uuidv4();
  const trackableLinkUrl = `${BASE_URL}/api/track/click/${trackableLinkId}`;
  const destinationUrl = 'https://yourwebsite.com/learn-more'; // Change this

  // AI Classification (bonus feature)
  const aiClassification = await classifyLead(requirement);

  // Store lead
  const lead = {
    id: leadId,
    name, email, phone,
    company: company || '',
    requirement,
    aiClassification,
    submittedAt: new Date().toISOString(),
  };
  db.leads.push(lead);

  // Store email record
  const emailRecord = {
    id: emailId,
    leadId,
    to: email,
    sentAt: new Date().toISOString(),
    opened: false,
    openedAt: null,
    trackableLinkId,
    destinationUrl,
    clicked: false,
    clickedAt: null,
  };
  db.emails.push(emailRecord);

  // Send email
  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#1e1b4b;padding:30px;border-radius:12px;color:white;">
        <h2 style="margin:0 0 20px;">Thank you for reaching out, ${name}!</h2>
        <p style="color:#c7d2fe;">We've received your inquiry and our team will review it shortly.</p>
        <div style="background:#312e81;border-radius:8px;padding:16px;margin:20px 0;">
          <p style="margin:0;color:#e0e7ff;font-size:14px;">Your requirement:</p>
          <p style="margin:8px 0 0;color:white;font-weight:bold;">"${requirement}"</p>
        </div>
        ${aiClassification ? `
        <div style="background:#78350f;border-radius:8px;padding:16px;margin:20px 0;">
          <p style="margin:0;color:#fde68a;font-size:13px;">AI Analysis</p>
          <p style="margin:4px 0;color:white;">Category: <strong>${aiClassification.category}</strong></p>
          <p style="margin:4px 0;color:white;">Priority: <strong>${aiClassification.priority}</strong></p>
        </div>` : ''}
        <a href="${trackableLinkUrl}"
           style="display:inline-block;background:#f59e0b;color:#1e1b4b;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:10px;">
          Learn More →
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:30px;">
          Regards,<br><strong>The Team</strong>
        </p>
      </div>
      <img src="${trackingPixelUrl}" width="1" height="1" style="display:none;" alt="" />
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'your@gmail.com',
      to: email,
      subject: `Thanks for reaching out, ${name}! We received your request.`,
      html: htmlBody,
    });
    emailRecord.status = 'sent';
  } catch (err) {
    emailRecord.status = 'simulated'; // In demo mode, mark as simulated
    console.log('Email simulation (configure SMTP to send real emails):', err.message);
  }

  res.json({ success: true, lead, emailId, message: 'Lead captured successfully!' });
});

// GET /api/track/open/:emailId — Email open tracking pixel
app.get('/api/track/open/:emailId', (req, res) => {
  const { emailId } = req.params;
  const emailRecord = db.emails.find(e => e.id === emailId);
  if (emailRecord && !emailRecord.opened) {
    emailRecord.opened = true;
    emailRecord.openedAt = new Date().toISOString();
  }
  // Return 1x1 transparent pixel
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.set('Content-Type', 'image/gif');
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.send(pixel);
});

// GET /api/track/click/:linkId — Link click tracking + redirect
app.get('/api/track/click/:linkId', (req, res) => {
  const { linkId } = req.params;
  const emailRecord = db.emails.find(e => e.trackableLinkId === linkId);
  if (emailRecord && !emailRecord.clicked) {
    emailRecord.clicked = true;
    emailRecord.clickedAt = new Date().toISOString();
  }
  res.redirect(emailRecord?.destinationUrl || 'https://yourwebsite.com');
});

// GET /api/analytics — Dashboard analytics
app.get('/api/analytics', (req, res) => {
  const totalLeads = db.leads.length;
  const totalEmailsSent = db.emails.length;
  const totalOpened = db.emails.filter(e => e.opened).length;
  const totalClicked = db.emails.filter(e => e.clicked).length;
  const openRate = totalEmailsSent > 0 ? ((totalOpened / totalEmailsSent) * 100).toFixed(1) : 0;
  const clickRate = totalEmailsSent > 0 ? ((totalClicked / totalEmailsSent) * 100).toFixed(1) : 0;

  res.json({
    totalLeads,
    totalEmailsSent,
    totalOpened,
    totalClicked,
    openRate: parseFloat(openRate),
    clickRate: parseFloat(clickRate),
    recentLeads: db.leads.slice(-10).reverse().map(l => ({
      ...l,
      emailStatus: db.emails.find(e => e.leadId === l.id),
    })),
  });
});

// GET /api/leads — All leads
app.get('/api/leads', (req, res) => {
  res.json(db.leads);
});

// Fallback to React app
// Serve React build only in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
  });
}

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
