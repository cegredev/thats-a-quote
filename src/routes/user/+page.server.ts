import zodSchemas from "#lib/zod-schemas.js";
import type { PageServerLoad } from "./$types";
import { setError, superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import { error, fail, redirect } from "@sveltejs/kit";
import { isBlankEmail } from "#lib/utils.ts";
import { betterDb } from "#lib/server/db.js";
import { auth } from "#lib/server/auth.js";
import { ROUTES } from "#lib/constants.js";

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) redirect(303, ROUTES.login);

	const email = locals.user?.email ?? "";
	const emailIsVerified = locals.user?.emailVerified;
	const updateUserForm = await superValidate(
		{
			email: isBlankEmail(email) ? "" : email,
		},
		zod4(zodSchemas.users.updateUser),
	);

	return {
		updateUserForm,
		user: locals.user,
		emailIsVerified,
	};
};

export const actions = {
	updateUser: async ({ request, locals }) => {
		const form = await superValidate(
			request,
			zod4(zodSchemas.users.updateUser),
		);

		if (!form.valid) return fail(400, { form });

		if (!locals.user) error(401, "not signed in");

		const { email } = form.data;

		if (email) {
			const userWithSameEmail = await betterDb().user.findOne([email]);

			if (userWithSameEmail) {
				if (userWithSameEmail.id !== locals.user.id) {
					return setError(form, "email", "emailInUse");
				}
			}

			console.log("changing email to", `"${email}"`);
			await auth().api.changeEmail({
				body: {
					newEmail: email,
				},
				// So better auth can authenticate
				headers: request.headers,
			});
			console.log("changed email");
			await auth().api.sendVerificationEmail({
				body: {
					email,
					callbackURL: ROUTES.home, // The redirect URL after verification
				},
			});
		}

		await auth().api.updateUser({
			body: {
				displayUsername: form.data.displayUsername,
				image: form.data.image,
				name: form.data.name,
			},
			// So better auth can authenticate
			headers: request.headers,
		});

		return { form };
	},
};
