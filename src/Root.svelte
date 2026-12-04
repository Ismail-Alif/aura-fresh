<script>
  import { currentPath } from "./lib/router";
  import App from "./App.svelte";

  $: path = $currentPath;
</script>

{#if path === "/dashboard/login"}
  {#await import("./pages/DashboardLoginPage.svelte") then module}
    <svelte:component this={module.default} />
  {/await}
{:else if path === "/dashboard"}
  {#await import("./pages/DashboardPage.svelte") then module}
    <svelte:component this={module.default} />
  {/await}
{:else}
  <App />
{/if}
