/**
 * Receives enquiries from the Edulytic UK website and adds them to this spreadsheet.
 * Use it only in the NEW enquiries sheet (Extensions > Apps Script), never in the events sheet.
 * Setup steps are in the README.
 */
var SHEET_NAME = 'Enquiries';
var NOTIFY_EMAIL = ''; // optional: an address to alert for each new enquiry
var MAX_PER_MINUTE = 30;

var HEADERS = ['Received', 'Full name', 'Email', 'Phone', 'City', 'Current visa', 'University',
  'Course length', 'Subject', 'Message', 'Consent', 'Page', 'Status'];

var CHOICES = {
  visa: ['student', 'graduate', 'skilled-worker', 'dependant', 'other'],
  university: ['university-of-law', 'bpp-university', 'arden-university', 'not-sure'],
  duration: ['1-year', '2-year', 'not-sure']
};

var LIMITS = { name: 100, email: 150, phone: 30, city: 80, subject: 120, message: 1000, page: 200 };

/** Run once by hand to create the sheet. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doGet() {
  return reply({ ok: true, service: 'Edulytic UK enquiries' });
}

function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body || body.length > 10000) return reply({ ok: false, error: 'bad request' });
    var data = JSON.parse(body);

    if (data.website) return reply({ ok: true }); // hidden field: only bots fill it

    var clean = {};
    Object.keys(LIMITS).forEach(function (key) {
      clean[key] = String(data[key] || '').trim().slice(0, LIMITS[key]);
    });

    if (!clean.name || !clean.city) return reply({ ok: false, error: 'missing details' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) return reply({ ok: false, error: 'email' });
    if (!/^[0-9+()\-\s]{7,30}$/.test(clean.phone)) return reply({ ok: false, error: 'phone' });
    for (var key in CHOICES) {
      if (CHOICES[key].indexOf(data[key]) === -1) return reply({ ok: false, error: key });
      clean[key] = data[key];
    }
    if (data.consent !== true) return reply({ ok: false, error: 'consent' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var cache = CacheService.getScriptCache();
      var repeatKey = 'r:' + clean.email.toLowerCase() + ':' + clean.university;
      if (cache.get(repeatKey)) return reply({ ok: true }); // double click or resend

      var minuteKey = 'm:' + Math.floor(Date.now() / 60000);
      var count = Number(cache.get(minuteKey) || 0);
      if (count >= MAX_PER_MINUTE) return reply({ ok: false, error: 'busy' });

      setup().appendRow([new Date()].concat([
        clean.name, clean.email, clean.phone, clean.city, clean.visa, clean.university,
        clean.duration, clean.subject, clean.message, 'Yes', clean.page, 'New'
      ].map(asText)));

      cache.put(minuteKey, String(count + 1), 120);
      cache.put(repeatKey, '1', 600);
    } finally {
      lock.releaseLock();
    }

    notify(clean);
    return reply({ ok: true });
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: 'server' });
  }
}

/** Stops typed text being run as a spreadsheet formula, and keeps phone numbers as typed. */
function asText(value) {
  return /^[=+\-@\t\r0]/.test(value) ? "'" + value : value;
}

function notify(c) {
  if (!NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail(NOTIFY_EMAIL, 'New UK enquiry', 'A new enquiry is in the Enquiries sheet.\nUniversity: ' + c.university);
  } catch (error) {
    console.error(error); // the enquiry is already saved
  }
}

function reply(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(ContentService.MimeType.JSON);
}
