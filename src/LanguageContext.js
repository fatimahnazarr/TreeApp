import React, { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    appTitle: "Tree Decoration App",
    signIn: "Sign in with Google",
    signInToDecorate: "Sign in to Decorate",
    signOut: "Sign Out",
    myTrees: "My Trees",
    createNewTree: "Create New Tree",
    createYourTree: "Create your tree",
    noTreesYet: "No trees yet!",
    createFirstTree: "Create your first tree and share it with friends",
    copyShareLink: "Copy Share Link",
    loadingTrees: "Loading your trees...",
    loading: "Loading...",
    treeNotFound: "Tree not found!",
    backToDashboard: "← Back to Dashboard",
    chooseOrnament:
      "Choose an ornament, click on the tree, and leave a message!",
    writeMessageTo: "Write Your Message to",
    messagePlaceholder: "Leave a heartfelt message...",
    by: "by",
    sendAnonymously: "Send anonymously (hide my name)",
    addToTree: "Add to Tree",
    cancel: "Cancel",
    messagesOnlyYou: "Only you can see these messages",
    noDecorationsYet: "No decorations yet. Share your tree link!",
    decorationsCount: "Decorations",
    decorationLabel: "Messages",
    landingDescription:
      "Create your own tree and share it with friends so they can decorate it with messages!",
    failedSignIn: "Failed to sign in. Please try again.",
    pleaseEnterTreeName: "Please enter a tree name!",
    failedCreateTree: "Failed to create tree. Please try again.",
    linkCopied: "Link copied to clipboard! Share it with your friends!",
    pleaseSignInToDecorate: "Please sign in to decorate the tree!",
    pleaseSelectOrnament: "Please select an ornament first!",
    pleaseWriteMessage: "Please write a message!",
    failedAddDecoration: "Failed to add decoration. Please try again.",
  },
  ar: {
    appTitle: "تطبيق تزيين الشجرة",
    signIn: "تسجيل الدخول بجوجل",
    signInToDecorate: "سجل للدخول وزين الشجرة",
    signOut: "تسجيل الخروج",
    myTrees: "أشجاري",
    createNewTree: "إنشاء شجرة جديدة",
    createYourTree: "أنشئ شجرتك",
    noTreesYet: "لا توجد أشجار حتى الآن!",
    createFirstTree: "أنشئ شجرتك الأولى وشاركها مع أصدقائك",
    copyShareLink: "نسخ رابط المشاركة",
    loadingTrees: "جارٍ تحميل أشجارك...",
    loading: "جارٍ التحميل...",
    treeNotFound: "لم يتم العثور على الشجرة!",
    backToDashboard: "← العودة للوحة التحكم",
    chooseOrnament: "اختر زينة، اضغط على الشجرة، واترك رسالة!",
    writeMessageTo: "اكتب رسالتك لـ",
    messagePlaceholder: "اترك رسالة من القلب...",
    sendAnonymously: "إرسال بشكل مجهول (إخفاء اسمي)",
    addToTree: "إضافة إلى الشجرة",
    cancel: "إلغاء",
    messagesOnlyYou: "يمكنك أنت فقط رؤية هذه الرسائل",
    by: "بواسطة",
    noDecorationsYet: "لا توجد زينات بعد. شارك رابط الشجرة!",
    decorationsCount: "الزينة",
    decorationLabel: "الرسائل",
    landingDescription:
      "أنشئ شجرتك وشاركها مع الأصدقاء حتى يتمكنوا من تزيينها برسائل!",
    failedSignIn: "فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.",
    pleaseEnterTreeName: "يرجى إدخال اسم للشجرة!",
    failedCreateTree: "فشل إنشاء الشجرة. يرجى المحاولة مرة أخرى.",
    linkCopied: "تم نسخ الرابط إلى الحافظة! شاركه مع أصدقائك!",
    pleaseSignInToDecorate: "يرجى تسجيل الدخول لتتمكن من تزيين الشجرة!",
    pleaseSelectOrnament: "يرجى اختيار زينة أولاً!",
    pleaseWriteMessage: "يرجى كتابة رسالة!",
    failedAddDecoration: "فشل إضافة الزينة. يرجى المحاولة مرة أخرى.",
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("lang") || "en";
    } catch (e) {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    // update document direction and lang attribute
    document.documentElement.lang = lang === "ar" ? "ar" : "en";
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = (key) => translations[lang][key] || translations["en"][key] || key;

  const toggleLang = () => setLang((l) => (l === "en" ? "ar" : "en"));

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
