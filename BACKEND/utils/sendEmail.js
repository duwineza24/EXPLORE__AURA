const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendApplicationEmail = async ({ to, jobTitle, applicantName, applicantEmail, answers }) => {
  const answersHtml = Object.entries(answers)
    .map(([field, value]) => `<tr><td><b>${field}</b></td><td>${value}</td></tr>`)
    .join("");

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `New Application for: ${jobTitle}`,
    html: `
      <h2>New application received for <b>${jobTitle}</b></h2>
      <p>From: ${applicantName} (${applicantEmail})</p>
      <table border="1" cellpadding="8">${answersHtml}</table>
    `,
  });
};

module.exports = { sendApplicationEmail };