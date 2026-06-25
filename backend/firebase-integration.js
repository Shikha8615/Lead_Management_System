/**
 * FIREBASE INTEGRATION (Optional - Replace in-memory db in server.js)
 * 
 * 1. Install: npm install firebase-admin
 * 2. Download serviceAccountKey.json from Firebase Console
 * 3. Replace the in-memory db object in server.js with this code
 */

const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // Download from Firebase

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL,
});

const firestore = admin.firestore();

// ─── Firebase Database Operations ────────────────────────────────────────────

// Save a lead
async function saveLead(lead) {
  await firestore.collection('leads').doc(lead.id).set(lead);
}

// Save email record
async function saveEmail(emailRecord) {
  await firestore.collection('emails').doc(emailRecord.id).set(emailRecord);
}

// Update email open status
async function markEmailOpened(emailId) {
  await firestore.collection('emails').doc(emailId).update({
    opened: true,
    openedAt: new Date().toISOString(),
  });
}

// Update link click status
async function markLinkClicked(linkId) {
  const snapshot = await firestore.collection('emails')
    .where('trackableLinkId', '==', linkId).get();
  if (!snapshot.empty) {
    await snapshot.docs[0].ref.update({
      clicked: true,
      clickedAt: new Date().toISOString(),
    });
    return snapshot.docs[0].data();
  }
  return null;
}

// Get analytics
async function getAnalytics() {
  const leadsSnap = await firestore.collection('leads').get();
  const emailsSnap = await firestore.collection('emails').get();
  
  const leads = leadsSnap.docs.map(d => d.data());
  const emails = emailsSnap.docs.map(d => d.data());
  
  const totalLeads = leads.length;
  const totalEmailsSent = emails.length;
  const totalOpened = emails.filter(e => e.opened).length;
  const totalClicked = emails.filter(e => e.clicked).length;
  
  return {
    totalLeads,
    totalEmailsSent,
    totalOpened,
    totalClicked,
    openRate: totalEmailsSent > 0 ? parseFloat(((totalOpened / totalEmailsSent) * 100).toFixed(1)) : 0,
    clickRate: totalEmailsSent > 0 ? parseFloat(((totalClicked / totalEmailsSent) * 100).toFixed(1)) : 0,
    recentLeads: leads.slice(-10).reverse(),
  };
}

module.exports = { saveLead, saveEmail, markEmailOpened, markLinkClicked, getAnalytics };
