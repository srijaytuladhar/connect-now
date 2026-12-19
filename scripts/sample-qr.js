// Writes two test QR codes so scanning can be tried with a single phone.
// Run from the project folder:  node scripts/sample-qr.js
const path = require('path');
// The same library the app uses to build its codes.
const QRCode = require('qrcode');

const sample = {
  v: 1,
  profile: {
    fullName: 'Sam Sample',
    title: 'Chartered Accountant',
    address: '1 Example Street, Exampleville',
    workplace: 'Example & Co',
    yearsOfExperience: 7,
    education: [
      {
        id: 'edu1',
        institution: 'Example University',
        degree: 'BCom (Hons)',
        startDate: '2013-07-01',
        endDate: '2016-05-31',
        current: false,
      },
    ],
    experience: [
      {
        id: 'exp1',
        company: 'Example & Co',
        jobTitle: 'Audit Manager',
        startDate: '2019-04-01',
        endDate: null,
        current: true,
      },
    ],
    updatedAt: new Date().toISOString(),
  },
};

const codes = {
  'sample-profile.png': JSON.stringify(sample),
  'sample-invalid.png': 'https://example.com',
};

Promise.all(
  Object.entries(codes).map(([file, text]) =>
    QRCode.toFile(path.join(__dirname, file), text, { width: 600, errorCorrectionLevel: 'L' }),
  ),
)
  .then(() => console.log(`Open these on your computer screen and scan them:\n  scripts/${Object.keys(codes).join('\n  scripts/')}`))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
