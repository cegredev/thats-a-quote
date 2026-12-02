<script lang="ts">
	import AuthPage from "#lib/components/AuthPage.svelte";
	import LoginForm from "#lib/components/forms/LoginForm.svelte";
	import { ROUTES } from "#lib/constants.ts";
	import type { PageProps } from "./$types";

	let { data }: PageProps = $props();
</script>

<AuthPage switchHref={ROUTES.signup} switchLabel="Don't have an account?">
	{#snippet children()}
		<LoginForm form={data.loginForm} />
	{/snippet}
</AuthPage>
