<script lang="ts">
	import QuotesPageHead from "./QuotesPageHead.svelte";
	import { page } from "$app/state";
	import type { PageProps } from "./$types";
	import { m } from "#lib/paraglide/messages.js";
	import Title from "#lib/components/util/Title.svelte";
	import SearchQuotesForm from "#lib/components/forms/SearchQuotesForm.svelte";
	import QuotesList from "#lib/components/quotes/QuotesList.svelte";
	import Button from "#lib/shadcn/components/ui/button/button.svelte";
	import { PlusIcon } from "@lucide/svelte";
	import ResponsiveDrawer from "#lib/components/drawer/ResponsiveDrawer.svelte";
	import CreateQuoteForm from "#lib/components/forms/CreateQuoteForm.svelte";
	import {
		gotoDrawer,
		removeDrawerNavigationHistory,
	} from "#lib/client/drawers.svelte.ts";
	import GroupCreationForm from "#lib/components/forms/GroupCreationForm.svelte";
	import ShareButton from "#lib/components/util/ShareButton.svelte";
	import { ROUTES } from "#lib/constants.ts";

	let { data }: PageProps = $props();
</script>

<Title text={data.group.name ?? `${m.group_fallbackTitle()} · ${m.brand()}`} />

<QuotesPageHead
	group={data.group}
	totalQuotes={data.quotes.pagination.total}
	userIsMember={data.userIsMember}
/>

<datalist id="people">
	{#each data.people as person (person)}
		<option value={person}></option>
	{/each}
</datalist>

<SearchQuotesForm />

<QuotesList quotes={data.quotes} />

<div
	class="pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-3xl justify-end px-5"
	style="bottom: calc(var(--nav-height, 0px) + 1rem)"
>
	<Button
		onclick={() => gotoDrawer("create-quote")}
		variant="default"
		size="icon-lg"
		class="pointer-events-auto size-14 rounded-full shadow-lg [&_svg]:size-6"
		aria-label={m.group_addQuote()}
		title={m.group_addQuote()}
	>
		<PlusIcon />
	</Button>
</div>

<ResponsiveDrawer
	text={{
		title: m.quote_create_head(),
	}}
	widthClass="w-full max-w-2xl!"
	navigationControl={"create-quote"}
>
	{#if data.quoteCreationForm}
		<CreateQuoteForm
			form={data.quoteCreationForm}
			mode="create"
			onSuccess={async (data) => {
				removeDrawerNavigationHistory("create-quote");

				if (data?.id)
					setTimeout(() => {
						gotoDrawer("share-quote", {
							id: data.id,
						});
					}, 100);
			}}
		/>
	{/if}
</ResponsiveDrawer>

<ResponsiveDrawer
	text={{
		title: m.edit_quote(),
	}}
	widthClass="w-full max-w-2xl!"
	navigationControl={"edit-quote"}
>
	{#if data.quoteEditForm}
		<CreateQuoteForm
			form={data.quoteEditForm}
			mode="update"
			quoteId={page.url.searchParams.get("id") ?? undefined}
			onSuccess={() => removeDrawerNavigationHistory("edit-quote")}
		/>
	{/if}
</ResponsiveDrawer>

<ResponsiveDrawer
	text={{
		title: m.group_edit(),
	}}
	widthClass="w-full max-w-2xl!"
	navigationControl="edit-group"
>
	{#if data.groupEditForm}
		<GroupCreationForm
			form={data.groupEditForm}
			mode="update"
			onSuccess={() => removeDrawerNavigationHistory("edit-group")}
		/>
	{/if}
</ResponsiveDrawer>

<ResponsiveDrawer
	text={{
		title: "Share quote?",
	}}
	navigationControl="share-quote"
	allowDontShowAgain
>
	{#snippet buttons({ close })}
		{@const quoteId = page.url.searchParams.get("id")}
		{@render close()}

		{#if quoteId}
			<ShareButton
				text={{ share: "Share", copy: "Copy link" }}
				variants={{ action: "default" }}
				content={{
					url: page.url.origin + ROUTES.quote.id(quoteId),
				}}
				onComplete={(success) => {
					if (success) removeDrawerNavigationHistory("share-quote");
				}}
				disableCopyButtonTimeout
			/>
		{/if}
	{/snippet}
</ResponsiveDrawer>
