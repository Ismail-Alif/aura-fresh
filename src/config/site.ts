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
      name: "Single Room Kitchen Pack (500g)",
      bnTitle: "Single Room Kitchen Pack (৫০০ গ্রাম)",
      weight: "500g (১টি বক্স)",
      subtitle: "বেডরুম, রান্নাঘর, ফ্রিজ বা জুতার র‍্যাক—যেকোনো ১টি জায়গার জন্য",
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
      name: "Double Room Saver Pack (1000g)",
      bnTitle: "Double Room Saver Pack (১ কেজি / ২টি)",
      weight: "1000g (500g x 2)",
      subtitle: "বেডরুম ও রান্নাঘরসহ ২টি জায়গার জন্য ডাবল সেভার প্যাক",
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
      name: "Home, Kitchen & Car Complete Set (1500g)",
      bnTitle: "Home, Kitchen & Car Complete Set (১.৫ কেজি / ৩টি)",
      weight: "1500g (500g x 3)",
      subtitle: "পুরো বাড়ি, রান্নাঘর, ফ্রিজ ও গাড়ির জন্য ৩ বক্সের কমপ্লিট সেট",
      price: 2899,
      originalPrice: 4350,
      badge: "🏆 ১০০৳ মেগা সেভার • ৩ বক্স",
      isPopular: false,
      freeShipping: false,
      giftText: "🚚 দ্রুততম হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি",
      features: [
        "৫০০ গ্রাম করে মোট ৩টি পূর্ণাঙ্গ প্রিমিয়াম এয়ার পিউরিফায়ার বক্স",
        "বেডরুম, রান্নাঘর, ফ্রিজ ও গাড়ির ভেতর—সব জায়গা একসাথে কাভার করে",
        "৩টি একসাথে নেওয়ায় সিঙ্গেল দামের চেয়ে সরাসরি ~৳১০০ ডিসকাউন্ট",
        "টানা ১ বছর পর্যন্ত পুরো বাড়ি ও গাড়ি রাখে নিরাপদ ও গন্ধমুক্ত",
        "ক্যাশ অন ডেলিভারিতে চেক করে মূল্য পরিশোধ",
        "দ্রুততম হোম ডেলিভারি (ঢাকা ৬০৳, ঢাকার বাইরে ৮০৳)"
      ]
    }
  ] as ProductPackage[]
};
