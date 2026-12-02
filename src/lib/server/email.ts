import nodemailer from "nodemailer";
import {
	SMTP_SERVER,
	SMTP_MAIL,
	SMTP_PASSWORD,
	SMTP_PORT,
	SMTP_SECURE,
} from "$app/env/private";
import { logger } from "./logging";

const createTransporter = async () => {
	if (
		!SMTP_SERVER ||
		!SMTP_PORT ||
		SMTP_SECURE === undefined ||
		!SMTP_MAIL ||
		!SMTP_PASSWORD
	) {
		throw new Error(
			"Tried to create transporter for sending emails, but one of the SMTP_ values was missing.",
		);
	}

	const transporter = nodemailer.createTransport({
		host: SMTP_SERVER,
		port: SMTP_PORT,
		secure: SMTP_SECURE, // use STARTTLS (upgrade connection to TLS after connecting)
		auth: {
			user: SMTP_MAIL,
			pass: SMTP_PASSWORD,
		},
	});

	try {
		await transporter.verify();
		logger.info("Server is ready to send emails");
	} catch (err) {
		logger.error(err, "SMTP verification failed! Cannot send emails.");
	}

	return transporter;
};

type Transporter = Awaited<ReturnType<typeof createTransporter>>;
let _transporter: Transporter | undefined = undefined;

const transporter = async () => (_transporter ??= await createTransporter());

export const sendEmail = async (options: {
	to: string;
	subject: string;
	text: string;
	html?: string;
}) => {
	console.log("sending mail");

	const t = await transporter();

	console.log("got transporter");

	try {
		const info = await t.sendMail({
			from: `"That's a quote!" <${SMTP_MAIL}>`, // sender address
			to: options.to, // list of recipients
			subject: options.subject, // subject line
			text: options.text, // plain text body
			html: options.html, // HTML body
		});

		logger.info("Sent email with id: " + info.messageId);
	} catch (err) {
		logger.error(err, "Error while sending mail");
	}
};
