const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

exports.sendEmail = async (something, res) => {
    try {
        await brevo.transactionalEmails.sendTransacEmail({
            to: [{email: something.email}],

            subject: something.subject,

            textContent: something.textContent,

            sender: {
                email: "hoverexs@gmail.com",
                name: "Peter"
            }
        });

        return true;
    } catch (error) {
       throw error;
    }
};
