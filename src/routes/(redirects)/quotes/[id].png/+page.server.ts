import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { ROUTES } from "#lib/constants.ts";

export const load: PageServerLoad = ({ params }) =>
	redirect(308, ROUTES.quote.image(params.id));
