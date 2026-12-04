<script>
  import { CheckCircle2, Truck, X } from "lucide-svelte";
  import { SITE_CONFIG } from "../lib/site";

  export let orderDetails;
  export let onClose;
</script>

{#if orderDetails}
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative animate-scale-up">

      <!-- Close Button -->
      <button
        type="button"
        on:click={onClose}
        class="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
      >
        <X class="w-5 h-5" />
      </button>

      <!-- Success Icon -->
      <div class="w-16 h-16 rounded-full bg-emerald-100 border-4 border-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-600/10">
        <CheckCircle2 class="w-9 h-9" />
      </div>

      <!-- Heading -->
      <div class="text-center space-y-1.5 mb-6">
        <h3 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          অর্ডার সফলভাবে গৃহীত হয়েছে!
        </h3>
        <p class="text-xs text-slate-500">
          {SITE_CONFIG.brandNameBn} বেছে নেওয়ার জন্য ধন্যবাদ।
        </p>
        {#if orderDetails.orderId}
          <div class="inline-block bg-slate-100 text-slate-700 text-xs font-mono font-bold px-3 py-1 rounded-lg mt-1">
            অর্ডার আইডি: {orderDetails.orderId}
          </div>
        {/if}
      </div>

      <!-- Order Details Invoice Card -->
      <div class="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100 space-y-2.5 text-xs text-slate-600 mb-6">
        <div class="flex justify-between">
          <span class="font-medium">প্যাকেজ:</span>
          <span class="font-bold text-slate-900 text-right">{orderDetails.product}</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">পরিমাণ:</span>
          <span class="font-bold text-slate-900">{orderDetails.quantity} টি</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">গ্রাহকের নাম:</span>
          <span class="font-bold text-slate-900">{orderDetails.customerName}</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">মোবাইল নম্বর:</span>
          <span class="font-bold text-slate-900">{orderDetails.customerPhone}</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">ঠিকানা:</span>
          <span class="font-bold text-slate-900 text-right max-w-[180px] truncate">{orderDetails.customerAddress}</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">ডেলিভারি চার্জ:</span>
          <span class="font-bold text-slate-900">৳{orderDetails.deliveryCharge || 60}</span>
        </div>
        <div class="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
          <span>মোট প্রদেয় বিল:</span>
          <span class="text-emerald-700">৳{orderDetails.grandTotal}</span>
        </div>
      </div>

      <!-- Delivery Timeline Pill -->
      <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2.5 mb-6">
        <Truck class="w-4 h-4 text-emerald-600 shrink-0" />
        <span><b>ডেলিভারি সময়:</b> ঢাকা সিটিতে ২৪-৪৮ ঘণ্টা, ঢাকার বাইরে ২-৩ কার্যদিবস।</span>
      </div>

      <!-- Confirm Button -->
      <div>
        <button
          type="button"
          on:click={onClose}
          class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-colors text-sm cursor-pointer"
        >
          ঠিক আছে, ধন্যবাদ
        </button>
      </div>

    </div>
  </div>
{/if}
