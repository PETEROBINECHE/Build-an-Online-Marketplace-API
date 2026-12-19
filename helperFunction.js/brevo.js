const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

exports.sendEmail = async (something) => {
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

        return {
            success: true,
            message: "Email sent successfully"
        };
    } catch (error) {
        return {
            success: false,
            statusCode: error.statusCode || 500,
            message: error.body?.message || error.message || "Failed to send email",
        };
    }
};
