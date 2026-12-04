export interface ProductPackage {
  id: string;
  name: string;
  bnTitle: string;
  weight: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  badge?: string;
  isPopular?: boolean;
  freeShipping?: boolean;
  giftText?: string;
  features: string[];
}

export interface OrderDetails {
  orderId?: string;
  product: string;
  productId: string;
  quantity: number;
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryArea: string;
  paymentMethod: string;
  bkashTrxId?: string | null;
  createdAt?: string;
}

export const SITE_CONFIG = {
  brandName: "AuraFresh",
  brandNameBn: "অরাফ্রেশ",
  tagline: "অ্যাক্টিভেটেড কার্বন ও পটাশিয়াম পারম্যাঙ্গানেট প্রযুক্তির বৈজ্ঞানিক এয়ার পিউরিফায়ার",
  bkashNumber: "01700000000",
  bkashType: "Personal",
  shipping: {
    insideDhaka: 60,
    outsideDhaka: 80,
    freeDeliveryThresholdQty: 99,
  },
  products: [
    {
      id: "pro-multi-room-500g",
      name: "AuraFresh Pro Multi-Room (500g)",
      bnTitle: "প্রো মাল্টি-রুম বক্স (৫০০ গ্রাম)",
      weight: "500g (হাফ কেজি)",
      subtitle: "বেডরুম, বাথরুম, রান্নাঘর, ফ্রিজ ও জুতার দুর্গন্ধ পুরোপুরি দূর করতে",
      price: 999,
      originalPrice: 1450,
      badge: "🔥 ধামাকা অফার",
      isPopular: true,
      freeShipping: false,
      giftText: "🚚 দ্রুততম হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি",
      features: [
        "পেঁয়াজ, রসুন ও রান্নার তীব্র ঝাঁঝালো গন্ধ সাথে সাথে শোষণ করে",
        "ফ্রিজের মাছ-মাংস ও বাথরুমের অস্বস্তিকর গন্ধ স্থায়ীভাবে দূর করে",
        "কালো অ্যাক্টিভেটেড কার্বন + বেগুনী পারম্যাঙ্গানেটের শক্তিশালী ডুয়াল অ্যাকশন",
        "কোনো ক্ষতিকর রাসায়নিক বা কৃত্রিম সেন্ট ছাড়াই ১০০% প্রাকৃতিক",
        "টানা ১ বছর একটানা নিরবচ্ছিন্ন সুরক্ষা",
        "ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ",
        "দ্রুততম হোম ডেলিভারি (ঢাকা ৬০৳, ঢাকার বাইরে ৮০৳)"
      ]
    },
    {
      id: "mega-family-bundle-1000g",
      name: "AuraFresh Mega Family Bundle (1000g)",
      bnTitle: "মেগা ফ্যামিলি কম্বো (১ কেজি / ২টি বক্স)",
      weight: "1000g (500g x 2)",
      subtitle: "পুরো বাড়ির ফ্রেশ বাতাসের জন্য ২ বক্সের কম্বো প্যাক",
      price: 1949,
      originalPrice: 2900,
      badge: "⭐ ৫০৳ কম্বো ডিসকাউন্ট",
      isPopular: false,
      freeShipping: false,
      giftText: "🚚 দ্রুততম হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি",
      features: [
        "মাস্টার বেডরুম + লিভিং রুম + কিচেন সম্পূর্ণ কাভার করে",
        "পুরো বাড়ির জন্য ৫০০ গ্রাম করে ২টি সম্পূর্ণ প্রিমিয়াম বক্স",
        "২টি একসাথে নেওয়ায় সিঙ্গেল দামের চেয়ে সরাসরি ~৳৫০ সাশ্রয়",
        "টানা ১ বছর পর্যন্ত পুরো বাড়ির বাতাস রাখে নিরাপদ ও গন্ধমুক্ত",
        "ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে মূল্য পরিশোধ",
        "দ্রুততম হোম ডেলিভারি (ঢাকা ৬০৳, ঢাকার বাইরে ৮০৳)"
      ]
    },
    {
      id: "whole-home-trio-1500g",
      name: "AuraFresh Whole-Home Trio (1500g)",
      bnTitle: "কমপ্লিট হোম ট্রিও প্যাক (১.৫ কেজি / ৩টি বক্স)",
      weight: "1500g (500g x 3)",
      subtitle: "পুরো বাড়ি, রান্নাঘর, ফ্রিজ ও আলমারির জন্য ৩ বক্সের স্পেশাল প্যাক",
      price: 2899,
      originalPrice: 4350,
      badge: "🏆 ১০০৳ মেগা সেভার • ৩ বক্স",
      isPopular: false,
      freeShipping: false,
      giftText: "🚚 দ্রুততম হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি",
      features: [
        "৫০০ গ্রাম করে মোট ৩টি পূর্ণাঙ্গ প্রিমিয়াম এয়ার পিউরিফায়ার বক্স",
        "বেডরুম, রান্নাঘর, ফ্রিজ ও আলমারি—সব জায়গা একসাথে কাভার করে",
        "৩টি একসাথে নেওয়ায় সিঙ্গেল দামের চেয়ে সরাসরি ~৳১০০ ডিসকাউন্ট",
        "টানা ১ বছর পর্যন্ত পুরো বাড়ি রাখে নিরাপদ ও গন্ধমুক্ত",
        "ক্যাশ অন ডেলিভারিতে চেক করে মূল্য পরিশোধ",
        "দ্রুততম হোম ডেলিভারি (ঢাকা ৬০৳, ঢাকার বাইরে ৮০৳)"
      ]
    }
  ] as ProductPackage[]
};
