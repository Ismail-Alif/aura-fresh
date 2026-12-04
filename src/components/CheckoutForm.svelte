<script>
  import { AlertCircle, Sparkles, Truck, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-svelte";
  import {
    trackInitiateCheckout,
    trackPurchase,
    validateBdPhone,
    submitOrderToBackend,
  } from "../lib/metaPixel";

  export let selectedPackage;
  export let onOrderSuccess;

  let quantity = 1;
  let customerName = "";
  let customerPhone = "";
  let customerAddress = "";
  let deliveryArea = "insideDhaka";
  let isSubmitting = false;
  let errorMsg = "";

  $: subtotal = selectedPackage.price * quantity;
  $: deliveryCharge = deliveryArea === "insideDhaka" ? 60 : 80;
  $: grandTotal = subtotal + deliveryCharge;

  function handlePhoneChange(e) {
    const val = e.target.value.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    customerPhone = val;
    if (errorMsg) errorMsg = "";

    if (val.length === 11) {
      const pVal = validateBdPhone(val);
      if (pVal.ok) {
        trackInitiateCheckout({
          product: selectedPackage,
          source: "phone_input_realtime",
          extraUserData: {
            phone: pVal.phone,
            name: customerName.trim() || undefined,
          },
        });
      }
    }
  }

  function handlePhoneBlur() {
    const val = validateBdPhone(customerPhone);
    if (val.ok) {
      trackInitiateCheckout({
        product: selectedPackage,
        source: "phone_blur_enrichment",
        extraUserData: {
          phone: val.phone,
          name: customerName.trim() || undefined,
        },
      });
    }
  }

  function handleNameBlur() {
    if (customerName.trim() && customerPhone.trim()) {
      const val = validateBdPhone(customerPhone);
      if (val.ok) {
        trackInitiateCheckout({
          product: selectedPackage,
          source: "name_blur_enrichment",
          extraUserData: {
            phone: val.phone,
            name: customerName.trim(),
          },
        });
      }
    }
  }

  async function handleSubmit() {
    errorMsg = "";

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      errorMsg = "অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা লিখুন।";
      return;
    }

    const phoneValidation = validateBdPhone(customerPhone);
    if (!phoneValidation.ok) {
      errorMsg = phoneValidation.message;
      return;
    }

    isSubmitting = true;

    const orderPayload = {
      product: selectedPackage.bnTitle,
      productId: selectedPackage.id,
      quantity,
      subtotal,
      deliveryCharge,
      grandTotal,
      customerName: customerName.trim(),
      customerPhone: phoneValidation.phone,
      customerAddress: customerAddress.trim(),
      deliveryArea: deliveryArea === "insideDhaka" ? "ঢাকা সিটির ভেতরে (৳৬০)" : "ঢাকার বাইরে (৳৮০)",
      paymentMethod: "ক্যাশ অন ডেলিভারি (COD)",
      bkashTrxId: null,
      createdAt: new Date().toISOString(),
    };

    try {
      const resData = await submitOrderToBackend(orderPayload).catch(() => ({}));
      const orderId = resData?.orderId || `AC-${Date.now()}`;

      await trackPurchase({
        orderId,
        productId: selectedPackage.id,
        product: selectedPackage.bnTitle,
        grandTotal,
        quantity,
        customerName: customerName.trim(),
        customerPhone: phoneValidation.phone,
        customerAddress: customerAddress.trim(),
      });

      onOrderSuccess && onOrderSuccess({ ...orderPayload, orderId });
    } catch (err) {
      console.error("Order submit error:", err);
      const fallbackOrderId = `AC-${Date.now()}`;

      await trackPurchase({
        orderId: fallbackOrderId,
        productId: selectedPackage.id,
        product: selectedPackage.bnTitle,
        grandTotal,
        quantity,
        customerName: customerName.trim(),
        customerPhone: phoneValidation.phone,
        customerAddress: customerAddress.trim(),
      });

      onOrderSuccess && onOrderSuccess({ ...orderPayload, orderId: fallbackOrderId });
    } finally {
      isSubmitting = false;
    }
  }
</script>

<section id="checkout" class="py-8 sm:py-16 bg-gradient-to-b from-white via-slate-50 to-emerald-50/20">
  <div class="max-w-2xl mx-auto px-3 sm:px-6">

    <!-- Compact Heading -->
    <div class="text-center mb-4 sm:mb-6">
      <div class="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full mb-1.5">
        <Sparkles class="w-3.5 h-3.5 text-emerald-600" />
        <span>১০০% ক্যাশ অন ডেলিভারি স্পেশাল অফার</span>
      </div>
      <h2 class="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
        অর্ডার ফর্ম পূরণ করুন
      </h2>
      <p class="text-slate-600 text-[11px] sm:text-xs mt-0.5">
        অগ্রিম কোনো টাকা দিতে হবে না, পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধ করুন।
      </p>
    </div>

    <!-- Unified Compact Order Card -->
    <div class="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-slate-200/90 shadow-xl shadow-slate-200/50">

      <!-- Top Order & Pricing Strip -->
      <div class="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-xl p-3 sm:p-4 mb-4 shadow-sm">

        <!-- Row 1: Product, Quantity Counter & Total -->
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">প্যাকেজ</div>
            <div class="text-xs sm:text-sm font-black truncate">{selectedPackage.bnTitle}</div>
            <div class="text-[10px] text-slate-300 font-mono">৳{selectedPackage.price} / বক্স</div>
          </div>

          <!-- Quantity Changer -->
          <div class="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-lg border border-white/15 shrink-0">
            <button
              type="button"
              on:click={() => (quantity = Math.max(1, quantity - 1))}
              class="w-6 h-6 bg-white text-slate-900 rounded-md font-black text-sm flex items-center justify-center hover:bg-slate-100 transition active:scale-95 cursor-pointer"
            >
              -
            </button>
            <span class="font-black text-sm w-5 text-center text-white">{quantity}</span>
            <button
              type="button"
              on:click={() => (quantity = quantity + 1)}
              class="w-6 h-6 bg-white text-slate-900 rounded-md font-black text-sm flex items-center justify-center hover:bg-slate-100 transition active:scale-95 cursor-pointer"
            >
              +
            </button>
          </div>

          <!-- Total Price Callout -->
          <div class="text-right shrink-0 pl-1">
            <div class="text-[10px] text-slate-300">সর্বমোট প্রদেয়</div>
            <div class="text-base sm:text-xl font-black text-amber-400">৳{grandTotal}</div>
          </div>
        </div>

        <!-- Row 2: Badges Bar -->
        <div class="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
          <div class="flex items-center gap-1 text-emerald-300 font-bold">
            <Truck class="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>ডেলিভারি চার্জ: {deliveryArea === "insideDhaka" ? "৳৬০ (ঢাকা সিটি)" : "৳৮০ (ঢাকার বাইরে)"}</span>
          </div>
          <div class="flex items-center gap-1.5 text-slate-200">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="font-semibold">ক্যাশ অন ডেলিভারি</span>
          </div>
        </div>

      </div>

      <!-- Error Message Alert -->
      {#if errorMsg}
        <div class="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle class="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      {/if}

      <!-- Compact Input Form -->
      <form on:submit|preventDefault={handleSubmit} class="space-y-3">

        <!-- Name Input -->
        <div>
          <label for="checkout-name" class="block text-[11px] font-bold text-slate-700 uppercase mb-1">
            আপনার নাম *
          </label>
          <input
            id="checkout-name"
            type="text"
            required
            placeholder="যেমন: মোঃ কামরুল ইসলাম"
            bind:value={customerName}
            on:focus={() => trackInitiateCheckout({ product: selectedPackage, source: "form_name_focus" })}
            on:blur={handleNameBlur}
            on:input={() => {
              if (errorMsg) errorMsg = "";
            }}
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <!-- Phone Input -->
        <div>
          <label for="checkout-phone" class="block text-[11px] font-bold text-slate-700 uppercase mb-1">
            মোবাইল নম্বর (১১ ডিজিট) *
          </label>
          <input
            id="checkout-phone"
            type="tel"
            required
            placeholder="017XXXXXXXX"
            value={customerPhone}
            on:focus={() => trackInitiateCheckout({ product: selectedPackage, source: "form_phone_focus" })}
            on:blur={handlePhoneBlur}
            on:input={handlePhoneChange}
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
          />
        </div>

        <!-- Delivery Area Pills -->
        <div>
          <span class="block text-[11px] font-bold text-slate-700 uppercase mb-1">
            ডেলিভারি এলাকা নির্বাচন করুন *
          </span>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              on:click={() => (deliveryArea = "insideDhaka")}
              class={`py-2 px-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                deliveryArea === "insideDhaka"
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              ঢাকা সিটি (৳৬০)
            </button>
            <button
              type="button"
              on:click={() => (deliveryArea = "outsideDhaka")}
              class={`py-2 px-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                deliveryArea === "outsideDhaka"
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              ঢাকার বাইরে (৳৮০)
            </button>
          </div>
        </div>

        <!-- Address Field -->
        <div>
          <label for="checkout-address" class="block text-[11px] font-bold text-slate-700 uppercase mb-1">
            পূর্ণাঙ্গ ঠিকানা (বাসা/রোড নম্বর, এলাকা, থানা ও জেলা) *
          </label>
          <textarea
            id="checkout-address"
            required
            rows={2}
            placeholder="যেমন: বাড়ি #১২, রোড #৪, সেক্টর #৩, উত্তরা, ঢাকা"
            bind:value={customerAddress}
            on:focus={() => trackInitiateCheckout({ product: selectedPackage, source: "form_address_focus" })}
            on:input={() => {
              if (errorMsg) errorMsg = "";
            }}
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
          ></textarea>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          disabled={isSubmitting}
          class="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 disabled:bg-slate-400 text-white font-black text-sm sm:text-base py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap mt-2"
        >
          <span>{isSubmitting ? "অর্ডার প্রসেস হচ্ছে..." : `অর্ডার কনফার্ম করুন • ৳${grandTotal}`}</span>
          <ArrowRight class="w-4 h-4 stroke-[2.5]" />
        </button>

        <!-- Trust Badges Bar -->
        <div class="grid grid-cols-3 gap-1 pt-3 border-t border-slate-100 text-center">
          <div class="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-600">
            <Truck class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>দ্রুততম হোম ডেলিভারি</span>
          </div>
          <div class="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-600">
            <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>ক্যাশ অন ডেলিভারি</span>
          </div>
          <div class="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-600">
            <ShieldCheck class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>পণ্য দেখে মূল্য পরিশোধ</span>
          </div>
        </div>

      </form>

    </div>

  </div>
</section>
