<script>
  import { currentPath } from "./lib/router";
  import App from "./App.svelte";

  $: path = $currentPath;
</script>

{#if path === "/dashboard/login"}
  {#await import("./pages/DashboardLoginPage.svelte")}
    <div class="min-h-screen w-full bg-[#0d111d] flex items-center justify-center">
      <div class="w-8 h-8 rounded-full border-[3px] border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
    </div>
  {:then module}
    <svelte:component this={module.default} />
  {/await}
{:else if path === "/dashboard"}
  {#await import("./pages/DashboardPage.svelte")}
    <div class="min-h-screen w-full bg-[#0d111d] flex flex-col items-center justify-center gap-3">
      <div class="w-8 h-8 rounded-full border-[3px] border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
      <span class="text-xs text-gray-400 font-mono">ড্যাশবোর্ড লোড হচ্ছে...</span>
    </div>
  {:then module}
    <svelte:component this={module.default} />
  {/await}
{:else}
  <App />
{/if}
