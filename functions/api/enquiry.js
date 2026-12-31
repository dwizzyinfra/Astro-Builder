const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = new Set(["pdf", "dwg", "zip"]);
const WORK_TYPES = new Set([
	"Monopole foundation",
	"Monopole erection",
	"Stringing",
	"Piling",
	"Liner driving / pile chipping",
	"Tower foundation",
	"Other",
]);
const MONOPOLE_TYPES = new Set(["Monopole foundation", "Monopole erection"]);

function json(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
}

function text(form, key) {
	const value = form.get(key);
	return typeof value === "string" ? value.trim() : "";
}

function extension(name) {
	const parts = name.toLowerCase().split(".");
	return parts.length > 1 ? parts.pop() || "" : "";
}

const hits = new Map();

function rateLimited(request) {
	const ip = request.headers.get("CF-Connecting-IP") || "unknown";
	const now = Date.now();
	const windowMs = 10 * 60 * 1000;
	const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
	if (recent.length >= 5) {
		hits.set(ip, recent);
		return true;
	}
	recent.push(now);
	hits.set(ip, recent);
	return false;
}

export async function onRequestPost(context) {
	try {
		return await handleEnquiry(context);
	} catch {
		return json({ ok: false, error: "The enquiry could not be delivered. Please call +91 9217762100 or use WhatsApp." }, 502);
	}
}

async function handleEnquiry(context) {
	if (rateLimited(context.request)) {
		return json({ ok: false, error: "Too many enquiries. Please call +91 9217762100 or try again later." }, 429);
	}
	let form;
	try {
		form = await context.request.formData();
	} catch {
		return json({ ok: false, error: "Please send the enquiry form again, or call +91 9217762100." }, 400);
	}
	if (text(form, "company_website")) {
		return json({ ok: true });
	}

	const turnstileSecret = context.env.TURNSTILE_SECRET_KEY;
	if (turnstileSecret) {
		const token = text(form, "cf-turnstile-response");
		if (!token) {
			return json({ ok: false, error: "Please complete the spam check, or call +91 9217762100." }, 400);
		}
		try {
			const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
				method: "POST",
				headers: { "Content-Type": "application/x-www-form-urlencoded" },
				body: new URLSearchParams({
					secret: turnstileSecret,
					response: token,
					remoteip: context.request.headers.get("CF-Connecting-IP") || "",
				}),
			});
			const result = await verify.json().catch(() => ({ success: false }));
			if (!result.success) {
				return json({ ok: false, error: "Please complete the spam check, or call +91 9217762100." }, 400);
			}
		} catch {
			return json({ ok: false, error: "Please complete the spam check, or call +91 9217762100." }, 400);
		}
	}

	const enquiry = {
		name: text(form, "name"),
		email: text(form, "email"),
		phone: text(form, "phone"),
		project_location: text(form, "project_location"),
		work_type: text(form, "work_type"),
		line_voltage: text(form, "line_voltage"),
		monopole_count: text(form, "monopole_count"),
		message: text(form, "message"),
	};

	if (!enquiry.name || !enquiry.email || !enquiry.phone || !enquiry.project_location || !enquiry.work_type || !enquiry.message) {
		return json({ ok: false, error: "Please fill in all required fields." }, 400);
	}
	if (!WORK_TYPES.has(enquiry.work_type)) {
		return json({ ok: false, error: "Please choose a type of work." }, 400);
	}
	if (MONOPOLE_TYPES.has(enquiry.work_type) && (!enquiry.line_voltage || !enquiry.monopole_count)) {
		return json({ ok: false, error: "Please add the line voltage and number of monopoles." }, 400);
	}

	const file = form.get("drawing");
	let fileMeta = null;
	let fileBytes = null;
	if (file instanceof File && file.size > 0) {
		const ext = extension(file.name);
		if (!ALLOWED_EXT.has(ext)) {
			return json({ ok: false, error: "Drawings must be a PDF, DWG, or ZIP file." }, 400);
		}
		if (file.size > MAX_FILE_BYTES) {
			return json({ ok: false, error: "The drawing file must be 10 MB or smaller." }, 400);
		}
		fileMeta = { name: file.name, size: file.size, type: file.type || "application/octet-stream" };
		fileBytes = await file.arrayBuffer();
	}

	const id = `${Date.now()}-${crypto.randomUUID()}`;
	const receivedAt = new Date().toISOString();
	let stored = false;

	if (context.env.ENQUIRIES) {
		try {
			await context.env.ENQUIRIES.put(
				`enquiry:${id}`,
				JSON.stringify({ id, receivedAt, ...enquiry, file: fileMeta }),
			);
			if (fileBytes && fileMeta) {
				await context.env.ENQUIRIES.put(`file:${id}`, fileBytes, {
					metadata: fileMeta,
				});
			}
			stored = true;
		} catch {
			stored = false;
		}
	}

	let emailed = false;
	let emailDelivered = false;
	let emailNote = "";

	const web3formsKey = context.env.WEB3FORMS_KEY;
	if (web3formsKey) {
		try {
			const payload = {
				access_key: web3formsKey,
				subject: `New website enquiry - ${enquiry.name}`,
				from_name: "dwizzyinfra.com",
				replyto: enquiry.email,
				name: enquiry.name,
				email: enquiry.email,
				phone: enquiry.phone,
				project_location: enquiry.project_location,
				work_type: enquiry.work_type,
				message: enquiry.message,
			};
			if (enquiry.line_voltage) payload.line_voltage = enquiry.line_voltage;
			if (enquiry.monopole_count) payload.monopole_count = enquiry.monopole_count;
			if (fileMeta) {
				payload.attachment_note = `A drawing was attached and stored in KV as file:${id} (${fileMeta.name}).`;
			}
			const response = await fetch("https://api.web3forms.com/submit", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify(payload),
			});
			const result = await response.json().catch(() => ({ success: false }));
			emailed = result?.success === true || result?.success === "true";
			emailDelivered = emailed;
			emailNote = result?.message || result?.body?.message || `Web3Forms status ${response.status}`;
		} catch {
			emailNote = "Web3Forms could not be reached.";
		}
	}

	if (!emailed) {
		const mail = new FormData();
		mail.set("name", enquiry.name);
		mail.set("email", enquiry.email);
		mail.set("phone", enquiry.phone);
		mail.set("project_location", enquiry.project_location);
		mail.set("work_type", enquiry.work_type);
		if (enquiry.line_voltage) mail.set("line_voltage", enquiry.line_voltage);
		if (enquiry.monopole_count) mail.set("monopole_count", enquiry.monopole_count);
		mail.set("message", enquiry.message);
		mail.set("_subject", `Website enquiry from ${enquiry.name}`);
		mail.set("_template", "table");
		mail.set("_captcha", "false");
		if (fileBytes && fileMeta) {
			mail.set("attachment", new File([fileBytes], fileMeta.name, { type: fileMeta.type }));
		}

		try {
			const response = await fetch("https://formsubmit.co/ajax/info@dwizzyinfra.com", {
				method: "POST",
				headers: {
					Accept: "application/json",
					Origin: "https://dwizzyinfra.com",
					Referer: "https://dwizzyinfra.com/contact/",
				},
				body: mail,
			});
			const raw = await response.text();
			let payload = null;
			try { payload = JSON.parse(raw); } catch { payload = null; }
			emailDelivered = payload?.success === true || payload?.success === "true";
			emailNote = payload?.message || `FormSubmit status ${response.status}: ${raw.slice(0, 180)}`;
		} catch {
			emailNote = "Email delivery could not be reached.";
		}
	}

	if (!emailDelivered && !stored) {
		return json(
			{
				ok: false,
				error: "The enquiry could not be delivered. Please call +91 9217762100 or use WhatsApp.",
				detail: emailNote,
			},
			502,
		);
	}

	return json({
		ok: true,
		stored,
		emailed,
		activationRequired: !emailDelivered && /activat/i.test(emailNote),
	});
}
