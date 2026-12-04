<script>
  import { Menu, X } from "lucide-svelte";

  export let onOrderClick;

  let mobileMenuOpen = false;

  const scrollTo = (id) => {
    mobileMenuOpen = false;
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };
</script>

<header class="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs transition-all w-full transform-gpu">
  <!-- ================= 1. TOP ANNOUNCEMENT BAR (Matching Vocab Joy) ================= -->
  <div class="bg-slate-950 text-white py-2 px-3 sm:px-4 text-[11px] sm:text-xs font-medium border-b border-slate-800 w-full shadow-xs">
    <div class="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
      <div class="flex items-center justify-center gap-1.5 sm:gap-2">
        <span class="flex h-2 w-2 sm:h-2.5 sm:w-2.5 relative shrink-0">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-500"></span>
        </span>
        <span class="font-bold text-amber-400 shrink-0">🔥 স্পেশাল অফার:</span>
        <span class="text-slate-200 truncate">সীমিত সময়ের ধামাকা অফারে মাত্র ৳৯৯৯ + ক্যাশ অন ডেলিভারি!</span>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
    <!-- Brand Logo -->
    <div
      on:click={() => scrollTo("hero")}
      on:keydown={(e) => e.key === "Enter" && scrollTo("hero")}
      role="button"
      tabindex="0"
      class="flex items-center gap-2.5 cursor-pointer group"
    >
      <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-950 border border-emerald-500/50 flex items-center justify-center p-1.5 shadow-md shadow-emerald-600/15 group-hover:scale-105 transition-transform shrink-0">
        <svg viewBox="0 0 84 84" class="w-full h-full">
          <circle cx="42" cy="42" r="36" fill="none" stroke="#10b981" stroke-width="5.5" stroke-dasharray="180 35" stroke-linecap="round" />
          <circle cx="42" cy="42" r="26" fill="none" stroke="#34d399" stroke-width="1.8" opacity="0.4" stroke-dasharray="6 5" />
          <path d="M 42 20 C 54 32, 56 48, 42 60 C 28 48, 30 32, 42 20 Z" fill="#10b981" />
          <path d="M 42 27 L 42 54" stroke="#022c22" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="66" cy="20" r="3" fill="#34d399" />
        </svg>
      </div>
      <div>
        <div class="flex items-center gap-1.5">
          <span class="text-xl sm:text-2xl font-black tracking-tight text-slate-900 font-sans">
            Aura<span class="text-emerald-600">Fresh</span>
          </span>
        </div>
        <p class="text-[11px] text-slate-500 font-medium hidden sm:block -mt-0.5">
          প্রাকৃতিক সুরক্ষা ও সতেজতা
        </p>
      </div>
    </div>

    <!-- Desktop Navigation Links -->
    <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
      <button on:click={() => scrollTo("features")} class="hover:text-emerald-600 transition-colors">
        কেন অনন্য?
      </button>
      <button on:click={() => scrollTo("science")} class="hover:text-emerald-600 transition-colors">
        ডুয়াল প্রযুক্তি
      </button>
      <button on:click={() => scrollTo("advisor")} class="hover:text-emerald-600 transition-colors">
        রুম ক্যালকুলেটর
      </button>
      <button on:click={() => scrollTo("pricing")} class="hover:text-emerald-600 transition-colors">
        প্যাকেজ ও মূল্য
      </button>
      <button on:click={() => scrollTo("faq")} class="hover:text-emerald-600 transition-colors">
        প্রশ্ন-উত্তর
      </button>
    </nav>

    <!-- Action Button -->
    <div class="flex items-center gap-2 sm:gap-3">
      <button
        on:click={onOrderClick}
        class="whitespace-nowrap shrink-0 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm sm:text-base py-2.5 px-5 sm:px-6 rounded-xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
      >
        অর্ডার করুন
      </button>

      <!-- Mobile Menu Toggle -->
      <button
        on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
        class="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
      >
        {#if mobileMenuOpen}
          <X class="w-6 h-6" />
        {:else}
          <Menu class="w-6 h-6" />
        {/if}
      </button>
    </div>
  </div>

  <!-- Mobile Drawer -->
  {#if mobileMenuOpen}
    <div class="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
      <button
        on:click={() => scrollTo("features")}
        class="block w-full text-left font-semibold text-slate-700 hover:text-emerald-600 py-2"
      >
        কেন অনন্য?
      </button>
      <button
        on:click={() => scrollTo("science")}
        class="block w-full text-left font-semibold text-slate-700 hover:text-emerald-600 py-2"
      >
        বিজ্ঞান ও ডুয়াল প্রযুক্তি
      </button>
      <button
        on:click={() => scrollTo("advisor")}
        class="block w-full text-left font-semibold text-slate-700 hover:text-emerald-600 py-2"
      >
        রুম সাইজ ক্যালকুলেটর
      </button>
      <button
        on:click={() => scrollTo("pricing")}
        class="block w-full text-left font-semibold text-slate-700 hover:text-emerald-600 py-2"
      >
        প্যাকেজ ও দাম
      </button>
      <button
        on:click={() => scrollTo("faq")}
        class="block w-full text-left font-semibold text-slate-700 hover:text-emerald-600 py-2"
      >
        সাধারণ প্রশ্ন-উত্তর
      </button>
      <div class="pt-2">
        <button
          on:click={() => {
            mobileMenuOpen = false;
            onOrderClick();
          }}
          class="w-full text-center bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-md whitespace-nowrap"
        >
          এখনই অর্ডার করুন (ক্যাশ অন ডেলিভারি)
        </button>
      </div>
    </div>
  {/if}
</header>
