const fs = require('fs');
const code = fs.readFileSync('app.js', 'utf8');
const lines = code.split('\n');
lines.forEach((l, i) => {
    if (l.includes('Everything is stored encrypted')) console.log('ENCRYPT_LINE:' + i + ':' + l.trim());
    if (l.includes('href="tel:') && l.includes('s.phone')) console.log('STAFF_PHONE_LINE:' + i + ':' + l.trim());
    if (l.includes('href="tel:') && l.includes('c?.phone')) console.log('JOB_PHONE_LINE:' + i + ':' + l.trim());
});
