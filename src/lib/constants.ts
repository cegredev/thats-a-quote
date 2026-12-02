export const DEMO_USERNAME = "demo";
export const DEMO_PASSWORD = "demo";

export const ROUTES = {
	home: "/",
	login: "/login",
	signup: "/signup",
	user: "/user",
	settings: "/settings",
	group: (id: string) => `/group/${id}`,
	quote: {
		id: (id: string) => `/quote/${id}`,
		image: (id: string) => `/quote/${id}.png`,
	},
};
