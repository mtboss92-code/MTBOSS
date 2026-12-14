"use client";

import { useCallback, useEffect, useState } from "react";

export const SUPPORTED_LANGUAGES = [
  { code: "EN", label: "English" },
  { code: "HI", label: "हिन्दी" },
];

const translations = {
  EN: {
    home: "Home", services: "Services", professionals: "Professionals", construction: "Construction",
    budgetCalculator: "Budget Calculator", shopNow: "Shop Now", signIn: "Sign In", dashboard: "Dashboard",
    logout: "Logout", searchServices: "Search services...", searchProducts: "Search products...",
    deliverTo: "Deliver to", selectLocation: "Select location", returnsOrders: "Returns & Orders", cart: "Cart",
    chooseLanguage: "Choose language", allCategories: "All Categories", newLaunches: "New Launches", searchCategory: "Search category", noCategories: "No categories found.",
    exploreMaterials: "Explore materials", shopMaterials: "Shop materials", shopByCategory: "Shop by category",
    siteDelivery: "Site Delivery Guaranteed", verifiedSuppliers: "100% Verified Suppliers", dealsOnMaterials: "Deals on materials", newArrivals: "New arrivals", buyNow: "Buy Now", add: "Add", outOfStock: "Out of Stock", freeDelivery: "Free Delivery", freeDeliveryAbove: "Free Delivery on orders above ₹500", discount: "Discount", ordersAbove: "on orders above", allOrders: "on all orders",
    payOnDelivery: "Pay on Delivery Available", payOnDeliveryShort: "Pay on Delivery", cashback: "Upto 2% Cashback on Orders",
  },
  HI: {
    home: "होम", services: "सेवाएं", professionals: "विशेषज्ञ", construction: "निर्माण",
    budgetCalculator: "बजट कैलकुलेटर", shopNow: "अभी खरीदें", signIn: "साइन इन", dashboard: "डैशबोर्ड",
    logout: "लॉगआउट", searchServices: "सेवाएं खोजें...", searchProducts: "उत्पाद खोजें...",
    deliverTo: "डिलीवरी स्थान", selectLocation: "स्थान चुनें", returnsOrders: "रिटर्न और ऑर्डर", cart: "कार्ट",
    chooseLanguage: "भाषा चुनें", allCategories: "सभी श्रेणियां", newLaunches: "नए उत्पाद", searchCategory: "श्रेणी खोजें", noCategories: "कोई श्रेणी नहीं मिली।",
    exploreMaterials: "सामग्री देखें", shopMaterials: "सामग्री खरीदें", shopByCategory: "श्रेणी के अनुसार खरीदें",
    siteDelivery: "साइट डिलीवरी की गारंटी", verifiedSuppliers: "100% सत्यापित सप्लायर", dealsOnMaterials: "सामग्री पर ऑफर", newArrivals: "नए उत्पाद", buyNow: "अभी खरीदें", add: "जोड़ें", outOfStock: "स्टॉक में नहीं", freeDelivery: "मुफ्त डिलीवरी", freeDeliveryAbove: "₹500 से अधिक के ऑर्डर पर मुफ्त डिलीवरी", discount: "छूट", ordersAbove: "के ऑर्डर पर", allOrders: "सभी ऑर्डर पर",
    payOnDelivery: "डिलीवरी पर भुगतान उपलब्ध", payOnDeliveryShort: "डिलीवरी पर भुगतान", cashback: "ऑर्डर पर 2% तक कैशबैक",
  },
  TA: {},
  TE: {},
};

const shopHindi = {
  "new launches": "नए उत्पाद", "civil & interiors": "सिविल और इंटीरियर", carpentry: "बढ़ईगीरी",
  plumbing: "प्लंबिंग", electrical: "इलेक्ट्रिकल", "furniture & architectural hardware": "फर्नीचर और आर्किटेक्चरल हार्डवेयर",
  paints: "पेंट्स", tools: "उपकरण", "building materials": "निर्माण सामग्री", "solar equipment": "सौर उपकरण",
  "potted plants": "गमले वाले पौधे", "mixer grinder": "मिक्सर ग्राइंडर", kettle: "केतली",
  "top load": "टॉप लोड", "front load": "फ्रंट लोड", "induction cooktop": "इंडक्शन कुकटॉप",
  iron: "इस्त्री", "mosquito repellent": "मच्छर भगाने वाला", "gardening equipment": "बागवानी उपकरण",
  "shop materials": "सामग्री खरीदें", materials: "सामग्री", "view product": "उत्पाद देखें", "deals on materials": "सामग्री पर ऑफर", "new arrivals": "नए उत्पाद", bathtub: "बाथटब", "pvc pipe": "पीवीसी पाइप", "bar saddle": "बार सैडल", "free delivery": "मुफ्त डिलीवरी", "mtboss material marketplace": "एमटीबॉस सामग्री मार्केटप्लेस", "everything you need to": "आपको चाहिए हर चीज़", "a stronger start.": "एक मजबूत शुरुआत।", "explore materials": "सामग्री देखें", "built for every project": "हर प्रोजेक्ट के लिए बेहतर", "construction materials": "निर्माण सामग्री", "start shopping": "खरीदारी शुरू करें", "handpicked for you": "आपके लिए चुने गए",
};

export function localizeShopText(language, value) {
  if (language !== "HI" || value == null) return value;
  const text = String(value);
  const exact = shopHindi[text.trim().toLowerCase()];
  if (exact) return exact;
  return text.replace(/new launches|civil & interiors|carpentry|plumbing|electrical|furniture & architectural hardware|paints|tools|building materials|solar equipment|potted plants|mixer grinder|kettle|top load|front load|induction cooktop|iron|mosquito repellent|gardening equipment/gi, (match) => shopHindi[match.toLowerCase()] || match);
}

export function getStoredLanguage() {
  if (typeof window === "undefined") return "EN";
  try {
    const queryLanguage = new URLSearchParams(window.location.search).get("language");
    const value = queryLanguage === "hi-IN" ? "HI" : queryLanguage === "en-IN" ? "EN" : localStorage.getItem("MTBOSS_language");
    return translations[value] ? value : "EN";
  } catch {
    return "EN";
  }
}

export function translate(language, key) {
  return translations[language]?.[key] || translations.EN[key] || key;
}

export function useLanguage() {
  // Keep the first server and browser render identical. The saved language is
  // applied after hydration so localStorage cannot cause a text mismatch.
  const [language, setLanguageState] = useState("EN");
  const setLanguage = useCallback((nextLanguage) => {
    const next = translations[nextLanguage] ? nextLanguage : "EN";
    setLanguageState(next);
    try {
      localStorage.setItem("MTBOSS_language", next);
      document.cookie = `mtboss-locale=${next.toLowerCase()}; Path=/; Max-Age=31536000; SameSite=Lax`;
      const url = new URL(window.location.href);
      url.searchParams.set("language", next === "HI" ? "hi-IN" : "en-IN");
      window.history.replaceState({}, "", url);
    } catch {}
    window.dispatchEvent(new Event("languageChanged"));
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setLanguageState(getStoredLanguage()));
    const update = () => setLanguageState(getStoredLanguage());
    window.addEventListener("languageChanged", update);
    window.addEventListener("storage", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("languageChanged", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "HI" ? "hi" : language === "TA" ? "ta" : language === "TE" ? "te" : "en";
  }, [language]);

  return { language, setLanguage, t: (key) => translate(language, key) };
}
