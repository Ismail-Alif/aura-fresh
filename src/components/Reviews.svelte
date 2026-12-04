<script>
  import { Star, CheckCircle } from "lucide-svelte";
  import { SITE_CONFIG } from "../lib/site";

  const reviews = [
    {
      name: "তানভীর আহমেদ",
      location: "উত্তরা, ঢাকা",
      useCase: "জুতা ও মোজার তীব্র গন্ধে ব্যবহৃত",
      rating: 5,
      date: "৩ দিন আগে",
      review: "আমার রানিং শুতে ঘামের এমন উৎকট গন্ধ হতো যে রুমে রাখা যেত না। এই বক্সটি সারারাত জুতোর র‍্যাকে রেখে সকালে দেখি কোনো গন্ধই নেই! সবচেয়ে ভালো লেগেছে কোনো সস্তা সেন্ট নেই, পুরো গন্ধটাই শেষ করে দেয়।"
    },
    {
      name: "নাসরিন সুলতানা",
      location: "ধানমন্ডি, ঢাকা",
      useCase: "রান্নাঘর ও ড্রয়িং রুমে ব্যবহৃত",
      rating: 5,
      date: "১ সপ্তাহ আগে",
      review: "রান্নাঘরে পেঁয়াজ বা মাছ কাটার পর যে তীব্র ঝাঁঝালো গন্ধ ছড়িয়ে পড়ত, ৫০০ গ্রামের বক্সটা রাখার পর ২০-৩০ মিনিটের মধ্যেই পরিবেশ একদম ফ্রেশ হয়ে যায়। কোনো ক্ষতিকর কেমিক্যাল বা সেন্ট ছাড়া ঘর এত সুন্দর পরিষ্কার লাগে ভাবতেই পারিনি।"
    },
    {
      name: "মাহফুজুর রহমান",
      location: "জিইসি মোড়, চট্টগ্রাম",
      useCase: "রেফ্রিজারেটরে ব্যবহৃত",
      rating: 5,
      date: "২ সপ্তাহ আগে",
      review: "ফ্রিজে কাঁচা মাছ-মাংস ও মশলার গন্ধে অন্য খাবারের স্বাভাবিক স্বাদ নষ্ট হয়ে যেত। একটি ৫০০ গ্রামের বক্স ফ্রিজের কোণায় রেখে দিয়েছি, এখন ফ্রিজ খুললেই কোনো দুর্গন্ধ আসে না।"
    },
    {
      name: "রাশেদুল হাসান",
      location: "উপশহর, সিলেট",
      useCase: "আলমারি ও বেডরুমে ব্যবহৃত",
      rating: 5,
      date: "৩ সপ্তাহ আগে",
      review: "আমাদের বাসার বদ্ধ আলমারিতে কাপড়ে স্যাঁতসেঁতে আর্দ্রতা আর ফাঙ্গাসের গন্ধ হতো। অরাফ্রেশ দেওয়ার পর কাপড় একদম শুকনো আর ফ্রেশ থাকে। কোনো কেমিক্যাল স্প্রে না থাকায় বাচ্চার জন্যও নিরাপদ।"
    }
  ];
</script>

<section id="reviews" class="py-16 sm:py-24 bg-white border-t border-slate-100">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

    <!-- Header -->
    <div class="text-center max-w-2xl mx-auto space-y-3 mb-14">
      <span class="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
        প্রকৃত ব্যবহারকারীদের মতামত
      </span>
      <h2 class="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
        গ্রাহকরা কেন {SITE_CONFIG.brandNameBn}-কে ভালোবাসেন?
      </h2>
      <div class="flex items-center justify-center gap-2 pt-1">
        <div class="flex text-amber-400">
          {#each Array(5) as _, i (i)}
            <Star class="w-5 h-5 fill-amber-400" />
          {/each}
        </div>
        <span class="text-sm font-bold text-slate-800">৪.৯/৫ (৫০০+ সন্তুষ্ট পরিবার)</span>
      </div>
    </div>

    <!-- Reviews Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      {#each reviews as rev, idx (idx)}
        <div class="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-7 relative flex flex-col justify-between hover:bg-slate-50 transition-colors">
          <div>
            <div class="flex items-center justify-between mb-4">
              <div class="flex text-amber-400">
                {#each Array(rev.rating) as _, i (i)}
                  <Star class="w-4 h-4 fill-amber-400" />
                {/each}
              </div>
              <span class="text-[11px] text-slate-400 font-medium">{rev.date}</span>
            </div>

            <p class="text-slate-700 text-xs sm:text-sm leading-relaxed mb-6 italic">
              &ldquo;{rev.review}&rdquo;
            </p>
          </div>

          <div class="pt-4 border-t border-slate-200/60 flex items-center justify-between">
            <div>
              <div class="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <span>{rev.name}</span>
                <CheckCircle class="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div class="text-[11px] text-slate-500">{rev.location}</div>
            </div>

            <span class="text-[10px] font-semibold text-emerald-800 bg-emerald-100/70 px-2 py-1 rounded-md">
              {rev.useCase}
            </span>
          </div>
        </div>
      {/each}
    </div>

  </div>
</section>
