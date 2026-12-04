<script>
  import { onMount } from "svelte";
  import { Lock, Mail, Loader2, ArrowRight, ShieldCheck } from "lucide-svelte";
  import { navigate } from "../lib/router";

  let email = "alifhismail@gmail.com";
  let password = "";
  let loading = false;
  let checkingAuth = true;
  let authError = "";

  onMount(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("aurafresh_admin_token")
        : null;
    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch("/api/auth/me", { headers })
      .then((res) => {
        if (res.ok) {
          navigate("/dashboard", { replace: true });
        } else {
          checkingAuth = false;
        }
      })
      .catch(() => {
        checkingAuth = false;
      });
  });

  async function handleSubmit() {
    if (!email || !password) {
      authError = "Email and password are required.";
      return;
    }

    loading = true;
    authError = "";

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (typeof window !== "undefined" && data.token) {
          localStorage.setItem("aurafresh_admin_token", data.token);
        }
        navigate("/dashboard");
      } else {
        authError =
          data.message || "Invalid credentials. Please check your password.";
      }
    } catch {
      authError =
        "Failed to connect to authentication server. Please try again.";
    } finally {
      loading = false;
    }
  }
</script>

{#if checkingAuth}
  <div class="min-h-screen w-full bg-[#0d111d] flex items-center justify-center">
    <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
  </div>
{:else}
  <div
    class="min-h-screen w-full bg-[#0d111d] flex flex-col items-center justify-center p-4 selection:bg-emerald-500/30 selection:text-emerald-300"
  >
    <!-- Decorative Aura Background Elements -->
    <div
      class="fixed top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"
    ></div>
    <div
      class="fixed bottom-1/4 left-1/3 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
    ></div>

    <div
      class="relative w-full max-w-sm bg-[#161d30] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl text-gray-200 backdrop-blur-xl"
    >
      <!-- Top Brand Tag -->
      <div class="flex flex-col items-center text-center mb-6">
        <div
          class="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 mb-3 flex items-center justify-center"
        >
          <div
            class="w-full h-full bg-[#161d30] rounded-[10px] flex items-center justify-center"
          >
            <ShieldCheck class="w-6 h-6 text-emerald-400" />
          </div>
        </div>
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-emerald-400"
        >
          Aura Fresh Control Center
        </span>
        <h2 class="text-xl sm:text-2xl font-black text-white mt-1">
          Admin Sign In
        </h2>
        <p class="text-xs text-gray-400 mt-1">
          অরা ফ্রেশ অর্ডার ও কুরিয়ার ম্যানেজমেন্ট ড্যাশবোর্ড
        </p>
      </div>

      <!-- Error Banner -->
      {#if authError}
        <div
          class="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-semibold text-center animate-shake"
        >
          {authError}
        </div>
      {/if}

      <!-- Sign In Form -->
      <form on:submit|preventDefault={handleSubmit} class="space-y-4">
        <div>
          <label
            for="email"
            class="block text-xs font-semibold text-gray-300 mb-1.5"
          >
            Email Address
          </label>
          <div class="relative">
            <div
              class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500"
            >
              <Mail class="w-4 h-4" />
            </div>
            <input
              id="email"
              type="email"
              bind:value={email}
              required
              class="w-full pl-9 pr-3.5 py-2.5 bg-[#0d111d] border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition"
              placeholder="admin@aurafresh.com"
            />
          </div>
        </div>

        <div>
          <label
            for="password"
            class="block text-xs font-semibold text-gray-300 mb-1.5"
          >
            Password
          </label>
          <div class="relative">
            <div
              class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500"
            >
              <Lock class="w-4 h-4" />
            </div>
            <input
              id="password"
              type="password"
              bind:value={password}
              required
              class="w-full pl-9 pr-3.5 py-2.5 bg-[#0d111d] border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition font-mono"
              placeholder="••••••••••"
            />
          </div>
        </div>

        <div class="pt-2">
          <button
            type="submit"
            disabled={loading}
            class="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            {#if loading}
              <Loader2 class="w-4 h-4 animate-spin" />
              <span>Signing in...</span>
            {:else}
              <span>Sign In to Dashboard</span>
              <ArrowRight class="w-4 h-4" />
            {/if}
          </button>
        </div>
      </form>

      <!-- Footer info -->
      <div class="mt-6 pt-5 border-t border-white/5 text-center">
        <p class="text-[11px] text-gray-500">
          Secure Master Backend &copy; {new Date().getFullYear()} Aura Fresh
        </p>
      </div>
    </div>
  </div>
{/if}
