import { sendMail } from "../config/mailer.js";
import { logger } from "./logger.js";

const sendEmail = async ({
    to = "",
    subject = "",
    message = "",
    text,
    html,
    attachments = [],
} = {}) => {
    try {
        const info = await sendMail({
            to,
            subject,
            text: text ?? message,
            html: html ?? message,
            attachments,
        });

        return !info.rejected.length;
    } catch (error) {
        logger.error("Email sending error:", error.message);
        throw error;
    }
};

export default sendEmail; 