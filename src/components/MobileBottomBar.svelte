<script>
  import { onMount } from "svelte";
  import { ArrowRight } from "lucide-svelte";

  export let onOrderClick;

  let isVisible = false;
  let ticking = false;

  onMount(() => {
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          isVisible = window.scrollY > 300;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  });
</script>

<div
  class={`fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 p-2.5 sm:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.08)] transform-gpu transition-all duration-300 ease-in-out ${
    isVisible
      ? "translate-y-0 opacity-100 pointer-events-auto"
      : "translate-y-full opacity-0 pointer-events-none"
  }`}
>
  <div class="flex items-center gap-2">
    <div class="flex-1 pl-1">
      <div class="text-[11px] text-slate-500 font-semibold leading-tight">অরাফ্রেশ এয়ার পিউরিফায়ার</div>
      <div class="text-xs font-black text-emerald-800">ধামাকা অফারে মাত্র ৳৯৯৯</div>
    </div>
    <button
      type="button"
      on:click={onOrderClick}
      class="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 active:from-emerald-700 active:to-teal-700 text-white font-black text-xs py-2.5 px-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
    >
      <span>অর্ডার করুন (COD)</span>
      <ArrowRight class="w-3.5 h-3.5" />
    </button>
  </div>
</div>
