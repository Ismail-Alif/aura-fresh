<script>
  import { SITE_CONFIG } from "./lib/site";
  import { trackInitiateCheckout } from "./lib/metaPixel";
  import MetaPixelTracker from "./components/MetaPixelTracker.svelte";
  import ViewContentTracker from "./components/ViewContentTracker.svelte";
  import Navbar from "./components/Navbar.svelte";
  import Hero from "./components/Hero.svelte";
  import ProblemSolutions from "./components/ProblemSolutions.svelte";
  import ScienceExplainer from "./components/ScienceExplainer.svelte";
  import RoomAdvisor from "./components/RoomAdvisor.svelte";
  import ProductCard from "./components/ProductCard.svelte";
  import CheckoutForm from "./components/CheckoutForm.svelte";
  import Reviews from "./components/Reviews.svelte";
  import FAQ from "./components/FAQ.svelte";
  import Footer from "./components/Footer.svelte";
  import MobileBottomBar from "./components/MobileBottomBar.svelte";
  import OrderSuccessModal from "./components/OrderSuccessModal.svelte";
  import { Tag } from "lucide-svelte";

  let selectedPackage = SITE_CONFIG.products[0];
  let placedOrder = null;

  function scrollToCheckout() {
    trackInitiateCheckout({ product: selectedPackage, source: "cta_button_click" });
    const el = document.getElementById("checkout");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function scrollToScience() {
    const el = document.getElementById("science");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleSelectPackage(pkg) {
    selectedPackage = pkg;
    scrollToCheckout();
  }
</script>

<MetaPixelTracker />

<main class="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-500 selection:text-white antialiased">
  <ViewContentTracker product={selectedPackage} />

  <Navbar onOrderClick={scrollToCheckout} />

  <Hero
    onOrderClick={scrollToCheckout}
    onExploreScience={scrollToScience}
  />

  <ProblemSolutions onOrderClick={scrollToCheckout} />

  <ScienceExplainer />

  <RoomAdvisor onSelectPackage={handleSelectPackage} />

  <!-- Packages & Pricing Section -->
  <section id="pricing" class="py-16 sm:py-24 bg-slate-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <div class="text-center max-w-2xl mx-auto space-y-3 mb-14">
        <div class="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-bold px-3 py-1 rounded-full">
          <Tag class="w-4 h-4 text-emerald-600" />
          <span>সীমিত সময়ের বিশেষ অফার</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          আপনার পছন্দের প্যাকেজটি বেছে নিন
        </h2>
        <p class="text-slate-600 text-xs sm:text-sm">
          যেকোনো প্যাকেজ সিলেক্ট করে নিচে সরাসরি ক্যাশ অন ডেলিভারিতে অর্ডার কনফার্ম করুন:
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {#each SITE_CONFIG.products as pkg (pkg.id)}
          <ProductCard
            {pkg}
            isSelected={selectedPackage.id === pkg.id}
            onSelect={handleSelectPackage}
          />
        {/each}
      </div>

    </div>
  </section>

  <CheckoutForm
    {selectedPackage}
    onOrderSuccess={(details) => (placedOrder = details)}
  />

  <Reviews />

  <FAQ />

  <Footer />

  <MobileBottomBar onOrderClick={scrollToCheckout} />

  {#if placedOrder}
    <OrderSuccessModal
      orderDetails={placedOrder}
      onClose={() => (placedOrder = null)}
    />
  {/if}
</main>
