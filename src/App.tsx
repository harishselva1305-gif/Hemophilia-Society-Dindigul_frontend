import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  GraduationCap,
  HandHeart,
  Heart,
  HeartHandshake,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  UsersRound,
  X,
} from "lucide-react";
import {
  getMembershipTypes,
  getPublicBootstrap,
  refreshDonationStatus,
  submitDonation,
  submitContact,
  submitMembership,
  type DonationPayment,
  type GalleryImage,
  type MembershipType,
  type PublicBootstrap,
} from "./api";

type Language = "en" | "ta";

const copy = {
  en: {
    topNote: "A community of care in Dindigul",
    navAbout: "About us",
    navHome: "Home",
    navServices: "Our Services",
    navGallery: "Gallery",
    navWhatWeDo: "What We Do",
    navFounder: "About the Founder",
    navEvents: "Events & news",
    navContact: "Contact",
    navDonate: "Donate now",
    join: "Become a member",
    donateLabel: "Give what you can",
    donateTitle: "Your support helps care reach further.",
    donateBody: "Every contribution helps our community share guidance, support families, and make care easier to reach.",
    donationName: "Your name",
    donationEmail: "Email address",
    donationMobile: "Mobile number",
    donationSubmit: "Continue to payment",
    donationUnavailable: "UPI donations are not available right now. Please contact the society.",
    donationQrTitle: "Scan to pay with any UPI app",
    donationTrackingNotice: "Enter your donation amount, scan the QR, and pay directly in any UPI app.",
    donationUpiId: "UPI ID",
    donationOpenUpi: "Open UPI app",
    donationRequestNumber: "Donation reference",
    donationAmountPaid: "Amount paid (₹)",
    donationAmountError: "Enter the amount you paid, from ₹0.01 to ₹1,000,000.",
    donationReference: "UPI transaction ID / reference",
    donationSubmitReference: "Submit payment details",
    donationReferenceSuccess: "Thank you. Your payment reference has been sent for verification.",
    donationCreated: "Scan the QR and enter your chosen amount in your UPI app. No UPI transaction reference is needed.",
    donationCopy: "Copy UPI ID",
    donationCopied: "Copied",
    donationPrivacyHint: "Your details are shared only with the society. Choose your donation amount in your UPI app.",
    heroEyebrow: "Together, we are stronger",
    heroTitle: "Empowering lives.\nSupporting hope.",
    heroBody:
      "Standing with people and families affected by hemophilia through community, understanding, and access to reliable guidance.",
    explore: "Discover our work",
    support: "Support our community",
    trustTitle: "Care that starts with listening.",
    trustBody:
      "A local circle for people with hemophilia, families, volunteers, and everyone who believes that no one should face it alone.",
    aboutLabel: "Who we are",
    aboutTitle: "A community that understands.",
    aboutBody:
      "Hemophilia Society Dindigul brings people and families together to share support, reliable information, and a stronger voice for better care.",
    mission: "Our mission",
    vision: "Our vision",
    missionBody: "Make timely medical guidance, compassionate support, and reliable information easier to reach.",
    visionBody: "A community where hemophilia never limits a person's opportunity to learn, work, and thrive.",
    servicesLabel: "Here for one another",
    servicesTitle: "Support for every step.",
    servicesIntro:
      "From trusted information to a community that understands, we work to make support easier to find.",
    updatesLabel: "From our community",
    updatesTitle: "News & upcoming events",
    noEvents: "Event details will be shared here once confirmed.",
    noAnnouncements: "Community news will appear here soon.",
    galleryLabel: "Moments together",
    galleryTitle: "Our community in action",
    noGallery: "Photos from our programmes will be added here.",
    membershipLabel: "Join the circle",
    membershipTitle: "There is a place for you here.",
    membershipBody:
      "People with hemophilia, family members, volunteers, and well-wishers are all welcome to become part of our community.",
    membershipCta: "Membership is free to request. Our team will follow up after reviewing your application.",
    contactLabel: "Let's talk",
    contactTitle: "We are here to listen.",
    contactBody:
      "Have a question, need guidance, or want to work with us? Send a message and our community team will get back to you.",
    name: "Your name",
    email: "Email address",
    mobile: "Mobile number",
    address: "Address",
    dateOfBirth: "Date of birth (optional)",
    membershipType: "I am a…",
    additionalInfo: "Anything else you would like us to know? (optional)",
    consent: "I agree to be contacted about my membership application.",
    sendApplication: "Send membership request",
    messageSubject: "Subject",
    message: "How can we help?",
    sendMessage: "Send message",
    chooseType: "Select membership type",
    loadingTypes: "Membership options load when the server is available.",
    applicationSuccess: "Thank you. Your membership request reference is",
    membershipOffline: "You can choose a membership type now. Connect the backend and database to submit your request.",
    messageSuccess: "Thank you. Your message has been sent.",
    formError: "We could not send this right now. Please try again.",
    liveUnavailable:
      "The website is showing its general information. Start the backend and database to load current events and enable forms.",
    location: "Dindigul, Tamil Nadu, India",
    healthNote: "Information shared here does not replace advice from a qualified healthcare professional.",
    footerTagline: "Together for a better life.",
    backToTop: "Back to top",
    backToHome: "Back to home",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    impactLabel: "Our impact",
    impactMembers: "Approved community members",
    impactEvents: "Events completed",
    impactUpcoming: "Upcoming events",
    impactGallery: "Community moments",
    footerQuickLinks: "Quick links",
    footerFollow: "Follow HSD",
  },
  ta: {
    topNote: "திண்டுக்கல்லின் பரிவான சமூகம்",
    navAbout: "எங்களைப் பற்றி",
    navHome: "முகப்பு",
    navServices: "எங்கள் சேவைகள்",
    navGallery: "படத்தொகுப்பு",
    navWhatWeDo: "எங்கள் செயல்பாடுகள்",
    navFounder: "நிறுவனர் பற்றி",
    navEvents: "செய்திகள் மற்றும் நிகழ்வுகள்",
    navContact: "தொடர்பு",
    navDonate: "நன்கொடை அளிக்கவும்",
    join: "உறுப்பினராகுங்கள்",
    donateLabel: "உங்களால் முடிந்த உதவி",
    donateTitle: "உங்கள் ஆதரவு பராமரிப்பு மேலும் பலரைச் சென்றடைய உதவும்.",
    donateBody: "வழிகாட்டுதல், குடும்ப ஆதரவு மற்றும் பராமரிப்பை எளிதில் அணுக உங்கள் நன்கொடை உதவும்.",
    donationName: "உங்கள் பெயர்",
    donationEmail: "மின்னஞ்சல் முகவரி",
    donationMobile: "கைபேசி எண்",
    donationSubmit: "பணம் செலுத்த தொடரவும்",
    donationUnavailable: "இப்போது UPI நன்கொடை வசதி இல்லை. சங்கத்தைத் தொடர்புகொள்ளுங்கள்.",
    donationQrTitle: "எந்த UPI செயலியிலும் QR-ஐ ஸ்கேன் செய்யுங்கள்",
    donationTrackingNotice: "உங்கள் விவரங்களை உள்ளிட்டு, QR-ஐ ஸ்கேன் செய்து எந்த UPI செயலிலும் நேரடியாக பணம் செலுத்துங்கள்.",
    donationUpiId: "UPI ID",
    donationOpenUpi: "UPI செயலியைத் திறக்கவும்",
    donationRequestNumber: "நன்கொடை குறிப்பு எண்",
    donationAmountPaid: "செலுத்திய தொகை (₹)",
    donationAmountError: "நீங்கள் செலுத்திய சரியான தொகையை உள்ளிடுங்கள் (₹0.01 முதல் ₹10,00,000 வரை).",
    donationReference: "UPI பரிவர்த்தனை எண் / குறிப்பு",
    donationSubmitReference: "செலுத்திய தொகை மற்றும் குறிப்பை அனுப்பு",
    donationReferenceSuccess: "நன்றி. உங்கள் பரிவர்த்தனை குறிப்பு சரிபார்ப்புக்கு அனுப்பப்பட்டது.",
    donationCreated: "QR-ஐ scan செய்து, UPI செயலியில் விரும்பிய தொகையை உள்ளிடுங்கள். UPI பரிவர்த்தனை எண்ணை உள்ளிட தேவையில்லை.",
    donationCopy: "UPI ID நகலெடு",
    donationCopied: "நகலெடுக்கப்பட்டது",
    donationPrivacyHint: "உங்கள் விவரங்கள் சங்கத்துடன் மட்டுமே பகிரப்படும். UPI செயலியில் நன்கொடை தொகையைத் தேர்வு செய்யுங்கள்.",
    heroEyebrow: "ஒன்றிணைந்தால் வலிமை",
    heroTitle: "வாழ்க்கையை வலுப்படுத்துவோம்.\nநம்பிக்கையை ஆதரிப்போம்.",
    heroBody:
      "ஹீமோபிலியாவால் பாதிக்கப்பட்ட நபர்களுக்கும் குடும்பங்களுக்கும் சமூகம், புரிதல் மற்றும் நம்பகமான வழிகாட்டுதல் மூலம் துணை நிற்கிறோம்.",
    explore: "எங்கள் பணிகளை அறிய",
    support: "சமூகத்திற்கு ஆதரவளிக்க",
    trustTitle: "கேட்பதிலிருந்து தொடங்கும் பராமரிப்பு.",
    trustBody:
      "ஹீமோபிலியா உள்ளவர்கள், குடும்பங்கள், தன்னார்வலர்கள் மற்றும் யாரும் தனியாக எதிர்கொள்ளக் கூடாது என்று நம்பும் அனைவருக்குமான உள்ளூர் சமூகம்.",
    aboutLabel: "நாங்கள் யார்",
    aboutTitle: "புரிந்துகொள்ளும் ஒரு சமூகம்.",
    aboutBody:
      "ஹீமோபிலியா சங்கம் திண்டுக்கல், ஆதரவு, நம்பகமான தகவல் மற்றும் சிறந்த பராமரிப்பிற்கான வலுவான குரலைப் பகிர மக்களையும் குடும்பங்களையும் ஒன்றிணைக்கிறது.",
    mission: "எங்கள் நோக்கம்",
    vision: "எங்கள் தொலைநோக்கு",
    missionBody: "சரியான நேர மருத்துவ வழிகாட்டுதல், அன்பான ஆதரவு மற்றும் நம்பகமான தகவலை எளிதில் அணுக உதவுதல்.",
    visionBody: "ஹீமோபிலியா ஒருவரின் கல்வி, வேலை மற்றும் முன்னேற்ற வாய்ப்புகளைத் தடுக்காத சமூகத்தை உருவாக்குதல்.",
    servicesLabel: "ஒருவருக்கொருவர் துணை",
    servicesTitle: "ஒவ்வொரு படியிலும் ஆதரவு.",
    servicesIntro:
      "நம்பகமான தகவலிலிருந்து புரிந்துகொள்ளும் சமூகம் வரை, ஆதரவை எளிதில் அணுக உதவுகிறோம்.",
    updatesLabel: "எங்கள் சமூகத்திலிருந்து",
    updatesTitle: "செய்திகள் மற்றும் நிகழ்வுகள்",
    noEvents: "உறுதிசெய்யப்பட்ட நிகழ்வு விவரங்கள் இங்கே பகிரப்படும்.",
    noAnnouncements: "சமூகச் செய்திகள் விரைவில் இங்கே இடம்பெறும்.",
    galleryLabel: "ஒன்றாகக் கழித்த தருணங்கள்",
    galleryTitle: "செயல்பாட்டில் எங்கள் சமூகம்",
    noGallery: "நிகழ்ச்சிகளின் புகைப்படங்கள் இங்கே சேர்க்கப்படும்.",
    membershipLabel: "எங்களுடன் இணையுங்கள்",
    membershipTitle: "உங்களுக்கும் இங்கே இடமுண்டு.",
    membershipBody:
      "ஹீமோபிலியா உள்ளவர்கள், குடும்ப உறுப்பினர்கள், தன்னார்வலர்கள் மற்றும் நலன் விரும்பிகள் அனைவரும் எங்கள் சமூகத்தில் இணையலாம்.",
    membershipCta: "உறுப்பினர் கோரிக்கையை இலவசமாக அனுப்பலாம். பரிசீலித்த பின் எங்கள் குழு தொடர்புகொள்ளும்.",
    contactLabel: "பேசலாம்",
    contactTitle: "உங்கள் கருத்தைக் கேட்கத் தயாராக உள்ளோம்.",
    contactBody:
      "கேள்வி உள்ளதா, வழிகாட்டுதல் தேவையா, அல்லது எங்களுடன் பணியாற்ற விரும்புகிறீர்களா? செய்தி அனுப்புங்கள்; எங்கள் குழு பதிலளிக்கும்.",
    name: "உங்கள் பெயர்",
    email: "மின்னஞ்சல் முகவரி",
    mobile: "கைபேசி எண்",
    address: "முகவரி",
    dateOfBirth: "பிறந்த தேதி (விருப்பம்)",
    membershipType: "நான்…",
    additionalInfo: "வேறு ஏதேனும் தெரிவிக்க விரும்புகிறீர்களா? (விருப்பம்)",
    consent: "எனது உறுப்பினர் கோரிக்கை தொடர்பாக என்னைத் தொடர்புகொள்ள ஒப்புக்கொள்கிறேன்.",
    sendApplication: "உறுப்பினர் கோரிக்கையை அனுப்பு",
    messageSubject: "தலைப்பு",
    message: "எவ்வாறு உதவலாம்?",
    sendMessage: "செய்தியை அனுப்பு",
    chooseType: "உறுப்பினர் வகையைத் தேர்ந்தெடுக்கவும்",
    loadingTypes: "சேவையகம் கிடைக்கும்போது உறுப்பினர் வகைகள் ஏற்றப்படும்.",
    applicationSuccess: "நன்றி. உங்கள் உறுப்பினர் கோரிக்கை எண்:",
    membershipOffline: "இப்போது உறுப்பினர் வகையைத் தேர்ந்தெடுக்கலாம். கோரிக்கையை அனுப்ப backend மற்றும் database-ஐ இணைக்கவும்.",
    messageSuccess: "நன்றி. உங்கள் செய்தி அனுப்பப்பட்டது.",
    formError: "இப்போது அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    liveUnavailable:
      "பொதுவான தகவல்கள் காட்டப்படுகின்றன. நிகழ்வுகளை ஏற்றவும் படிவங்களைச் செயல்படுத்தவும் backend மற்றும் database-ஐத் தொடங்குங்கள்.",
    location: "திண்டுக்கல், தமிழ்நாடு, இந்தியா",
    healthNote: "இங்கே பகிரப்படும் தகவல்கள் தகுதியான சுகாதார நிபுணரின் ஆலோசனைக்கு மாற்றாகாது.",
    footerTagline: "சிறந்த வாழ்க்கைக்காக ஒன்றிணைவோம்.",
    backToTop: "மேலே செல்ல",
    backToHome: "முகப்புக்கு திரும்ப",
    switchToLight: "ஒளி பயன்முறைக்கு மாற்று",
    switchToDark: "இருள் பயன்முறைக்கு மாற்று",
    impactLabel: "எங்கள் தாக்கம்",
    impactMembers: "ஒப்புதல் பெற்ற சமூக உறுப்பினர்கள்",
    impactEvents: "நிறைவடைந்த நிகழ்வுகள்",
    impactUpcoming: "வரவிருக்கும் நிகழ்வுகள்",
    impactGallery: "சமூகத் தருணங்கள்",
    footerQuickLinks: "விரைவு இணைப்புகள்",
    footerFollow: "HSD-ஐ பின்தொடருங்கள்",
  },
} as const;

const fallbackMembershipTypes: MembershipType[] = [
  { id: "offline-person-with-hemophilia", nameEn: "Person with hemophilia", nameTa: "ஹீமோபிலியா உள்ளவர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-family-member", nameEn: "Family member", nameTa: "குடும்ப உறுப்பினர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-volunteer", nameEn: "Volunteer", nameTa: "தன்னார்வலர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-well-wisher", nameEn: "Well-wisher", nameTa: "நலன் விரும்பி", descriptionEn: null, descriptionTa: null },
  { id: "offline-medical-professional", nameEn: "Medical professional", nameTa: "மருத்துவ நிபுணர்", descriptionEn: null, descriptionTa: null },
];

function localize<T extends { titleEn: string; titleTa: string }>(item: T, language: Language) {
  return language === "ta" ? item.titleTa : item.titleEn;
}

function formatDate(date: string, language: Language) {
  return new Intl.DateTimeFormat(language === "ta" ? "ta-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return window.localStorage.getItem("hsd-language-v2") === "ta" ? "ta" : "en";
    } catch {
      return "en";
    }
  });
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return window.sessionStorage.getItem("hsd-intro-seen") !== "true";
    } catch {
      return true;
    }
  });
  const [introLeaving, setIntroLeaving] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return window.localStorage.getItem("hsd-theme-v2") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [whatWeDoOpen, setWhatWeDoOpen] = useState(false);
  const [bootstrap, setBootstrap] = useState<PublicBootstrap | null>(null);
  const [galleryPreview, setGalleryPreview] = useState<GalleryImage | null>(null);
  const galleryCloseRef = useRef<HTMLButtonElement>(null);
  const [membershipTypes, setMembershipTypes] = useState<MembershipType[]>(fallbackMembershipTypes);
  const [membershipOptionsLive, setMembershipOptionsLive] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const t = copy[language];
  const isAboutRoute = window.location.pathname === "/about";
  const isFounderRoute = window.location.pathname === "/founder";

  useEffect(() => {
    if (!showIntro) return;
    try {
      window.sessionStorage.setItem("hsd-intro-seen", "true");
    } catch {
      // Keep the intro available when browser storage is unavailable.
    }
    const leaveTimer = window.setTimeout(() => setIntroLeaving(true), 1700);
    const removeTimer = window.setTimeout(() => setShowIntro(false), 2200);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, [showIntro]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem("hsd-language-v2", language);
    } catch {
      // Keep the selected language active for this page when storage is unavailable.
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("hsd-theme-v2", theme);
    } catch {
      // Theme remains active for this page even when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    if (!galleryPreview) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    galleryCloseRef.current?.focus();
    const handleModalKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGalleryPreview(null);
      if (event.key === "Tab") {
        event.preventDefault();
        galleryCloseRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleModalKeydown);
    return () => {
      window.removeEventListener("keydown", handleModalKeydown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [galleryPreview]);

  useEffect(() => {
    let active = true;
    void Promise.allSettled([getPublicBootstrap(), getMembershipTypes()]).then((results) => {
      if (!active) return;
      const failures: string[] = [];

      if (results[0].status === "fulfilled") {
        setBootstrap(results[0].value);
      } else {
        failures.push("public content");
      }

      if (results[1].status === "fulfilled") {
        setMembershipTypes(results[1].value);
        setMembershipOptionsLive(true);
      } else {
        failures.push("membership options");
      }

      setApiUnavailable(failures.length > 0);
    });

    return () => {
      active = false;
    };
  }, []);

  const settings = bootstrap?.settings;
  const homePage = bootstrap?.pages.find((page) => page.slug === "home");
  const homeExtra = homePage?.extra;
  const organizationName =
    language === "ta"
      ? settings?.orgNameTa || "ஹீமோபிலியா சங்கம் திண்டுக்கல்"
      : settings?.orgNameEn || "Hemophilia Society Dindigul";
  const childPhotoTerms = /child|children|kid|pediatric|குழந்தை|சிறுவர்/i;
  const heroGalleryImage = bootstrap?.gallery.find((image) =>
    childPhotoTerms.test([
      image.titleEn,
      image.titleTa,
      image.descriptionEn || "",
      image.descriptionTa || "",
      image.category.nameEn,
      image.category.nameTa,
    ].join(" ")),
  ) || bootstrap?.gallery[0];
  const heroPhotoUrl: string | null = null;
  const heroPhotoAlt = "";
  const aboutGalleryImage = bootstrap?.gallery.find((image) => image.id !== heroGalleryImage?.id)
    || heroGalleryImage;
  const aboutPhotoUrl = "";
  const eventMemoryPhotos = [heroGalleryImage, aboutGalleryImage]
    .filter((image, index, images): image is GalleryImage => Boolean(image) && images.findIndex((item) => item?.id === image?.id) === index);
  const aboutPhotoAlt = aboutGalleryImage
    ? localize(aboutGalleryImage, language)
    : heroPhotoAlt || (language === "ta"
      ? "ஹீமோபிலியா சங்கம் திண்டுக்கல் குழந்தை மற்றும் குடும்ப ஆதரவை குறிக்கும் சின்னம்"
      : "Hemophilia Society Dindigul logo representing a child and family support");
  const heroTitle =
    (language === "ta" ? homeExtra?.heroTitleTa : homeExtra?.heroTitleEn) || t.heroTitle;
  const heroBody = (language === "ta" ? homeExtra?.heroTextTa : homeExtra?.heroTextEn) || t.heroBody;

  const closeMenu = () => {
    setMenuOpen(false);
    setWhatWeDoOpen(false);
  };
  const sectionHref = (section: string) => `${isAboutRoute ? "/" : ""}#${section}`;

  return (
    <>
      {showIntro && (
        <div className={`site-intro${introLeaving ? " site-intro-leaving" : ""}`} role="status" aria-label="Hemophilia Society Dindigul">
          <div className="site-intro-glow" />
          <div className="site-intro-content">
            <span className="site-intro-logo"><img src="/hsd-logo.png" alt="" /></span>
            <span className="site-intro-rule" />
            <strong>Hemophilia Society Dindigul</strong>
            <small>Together for a better life.</small>
          </div>
        </div>
      )}
      <div className="topline">
        <div className="container topline-inner">
          <span>
            <Heart size={14} fill="currentColor" aria-hidden="true" /> {t.topNote}
          </span>
          <span className="topline-location">
            <MapPin size={14} aria-hidden="true" /> {t.location}
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href={isAboutRoute ? "/" : "#home"} aria-label={organizationName}>
            <span className="brand-mark"><img src="/hsd-logo.png" alt="" /></span>
            <span className="brand-copy">
              <strong>{organizationName}</strong>
              <small>{language === "ta" ? settings?.taglineTa || t.footerTagline : settings?.taglineEn || t.footerTagline}</small>
            </span>
          </a>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
            <a href={sectionHref("home")} onClick={closeMenu}>{t.navHome}</a>
            <a href={sectionHref("about-home")} onClick={closeMenu}>{t.navAbout}</a>
            <a href={sectionHref("gallery")} onClick={closeMenu}>{t.navGallery}</a>
            <div className={`nav-dropdown${whatWeDoOpen ? " is-open" : ""}`}>
              <button
                className="nav-dropdown-trigger"
                type="button"
                aria-expanded={whatWeDoOpen}
                aria-haspopup="true"
                onClick={() => setWhatWeDoOpen((open) => !open)}
              >
                {t.navWhatWeDo}<ChevronDown size={14} aria-hidden="true" />
              </button>
              <div className="nav-dropdown-menu">
                <a href="/founder" onClick={closeMenu}>{t.navFounder}</a>
              </div>
            </div>
            <a href={sectionHref("events")} onClick={closeMenu}>{t.navEvents}</a>
            <a className="button button-small button-red nav-donate" href={sectionHref("donate")} onClick={closeMenu}>{t.navDonate}</a>
            <a className="button button-small button-red" href={sectionHref("membership")} onClick={closeMenu}>
              {t.join} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a href={sectionHref("contact")} onClick={closeMenu}>{t.navContact}</a>
            <button
              className="theme-toggle"
              type="button"
              aria-label={theme === "dark" ? t.switchToLight : t.switchToDark}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button
              className="language-toggle"
              type="button"
              onClick={() => {
                setLanguage((current) => (current === "ta" ? "en" : "ta"));
                closeMenu();
              }}
              aria-label={language === "ta" ? "Switch to English" : "தமிழுக்கு மாற்று"}
            >
              {language === "ta" ? "EN" : "தமிழ்"}
            </button>
          </nav>
        </div>
      </header>

      <main className={isAboutRoute || isFounderRoute ? "is-about-route" : undefined}>
        {isFounderRoute ? (
          <section className="section about-section founder-section" id="founder">
            <div className="container about-full">
              <a className="button button-light about-back-button" href="/">
                <ArrowLeft size={16} aria-hidden="true" />{t.backToHome}
              </a>
              <article className="founder-profile-card">
                <div className="eyebrow"><span />{t.navWhatWeDo}</div>
                <h1>{t.navFounder}</h1>
                <p>{language === "ta"
                  ? "நிறுவனரின் அறிமுகம், பயணம், நோக்கம் மற்றும் பங்களிப்பு பற்றிய விவரங்களை இங்கே பின்னர் சேர்க்கலாம்."
                  : "The founder’s profile, journey, vision, and contribution can be added here when the details are ready."}</p>
                <div className="founder-profile-fields" aria-label={t.navFounder}>
                  <section><h2>{language === "ta" ? "அறிமுகம்" : "Profile"}</h2><p>{language === "ta" ? "விவரங்கள் விரைவில் சேர்க்கப்படும்." : "Profile details can be added here."}</p></section>
                  <section><h2>{language === "ta" ? "பயணம் மற்றும் பங்களிப்பு" : "Journey & contribution"}</h2><p>{language === "ta" ? "விவரங்கள் விரைவில் சேர்க்கப்படும்." : "Journey and contribution details can be added here."}</p></section>
                  <section><h2>{language === "ta" ? "நோக்கம்" : "Vision"}</h2><p>{language === "ta" ? "விவரங்கள் விரைவில் சேர்க்கப்படும்." : "The founder’s vision can be added here."}</p></section>
                </div>
              </article>
            </div>
          </section>
        ) : isAboutRoute ? (
          <section className="section about-section">
            <div className="container about-full about-summary-page">
              <a className="button button-light about-back-button" href="/"><ArrowLeft size={16} aria-hidden="true" />{t.backToHome}</a>
              <div className="eyebrow"><span />{t.aboutLabel}</div>
              <h1>{t.aboutTitle}</h1>
              <p>{t.aboutBody}</p>
              <div className="about-values-grid">
                <article><h2>{t.mission}</h2><p>{t.missionBody}</p></article>
                <article><h2>{t.vision}</h2><p>{t.visionBody}</p></article>
              </div>
              <a className="button button-red" href="/#about-home">{language === "ta" ? "முகப்பில் மேலும் அறிய" : "Explore our work on the home page"}<ArrowRight size={17} /></a>
            </div>
          </section>
        ) : (
          <>
        {apiUnavailable && (
          <div className="container">
            <div className="api-notice" role="status">
              <span className="notice-dot" />
              <p>{t.liveUnavailable}</p>
            </div>
          </div>
        )}

        <section className="hero" id="home">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="hero-particles" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="eyebrow eyebrow-light"><span />{t.heroEyebrow}</div>
              <h1>{heroTitle}</h1>
              <p className="hero-lead">{heroBody}</p>
              <div className="hero-actions">
                <a className="button button-light" href="#services">
                  {t.explore}<ArrowRight size={17} aria-hidden="true" />
                </a>
                <a className="text-link text-link-light" href="#donate">
                  {t.support}<ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="home-hero-badges">
                <span><CalendarDays size={15} aria-hidden="true" />{language === "ta" ? "2019-ல் தொடங்கப்பட்டது" : "Established 2019"}</span>
                <span><UsersRound size={15} aria-hidden="true" />{language === "ta" ? "70+ உறுப்பினர்கள்" : "70+ Members"}</span>
              </div>
              <div className="hero-note">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{t.trustTitle}</span>
              </div>
            </div>
            <div className="hero-art">
              {heroPhotoUrl ? (
                <div className="hero-photo-frame">
                  <img className="hero-community-photo" src={heroPhotoUrl} alt={heroPhotoAlt} fetchPriority="high" />
                  <span className="hero-photo-shade" />
                  <div className="hero-photo-badge">
                    <span><HeartHandshake size={22} /></span>
                    <strong>{language === "ta" ? "ஒன்றாக வலிமை" : "Stronger, together"}</strong>
                  </div>
                  <span className="hero-photo-caption">{organizationName}</span>
                </div>
              ) : (
                <div className="hero-art-fallback" aria-hidden="true">
                  <div className="hero-logo-card">
                    <img src="/hsd-logo-source.jpg" alt="" />
                  </div>
                  <div className="hero-art-badge">
                    <span><HeartHandshake size={22} /></span>
                    <strong>{t.trustTitle}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
          <a className="hero-scroll" href="#about-home"><ArrowDown size={16} /> Scroll to explore</a>
        </section>

        <section className="intro-strip">
          <div className="container intro-strip-inner">
            <span className="intro-icon"><HeartHandshake size={24} /></span>
            <div>
              <h2>{t.trustTitle}</h2>
              <p>{t.trustBody}</p>
            </div>
            <a className="round-link" href="#about-home" aria-label={t.navAbout}><ArrowRight size={20} /></a>
          </div>
        </section>

        <AboutUsPage language={language} photoUrl={aboutPhotoUrl} photoAlt={aboutPhotoAlt} organizationName={organizationName} showHero={false} />

        {bootstrap?.impact && (
          <section className="impact-section" aria-labelledby="impact-title">
            <div className="container">
              <div className="impact-heading">
                <div className="eyebrow"><span />{t.impactLabel}</div>
                <h2 id="impact-title">{language === "ta" ? "எண்ணிக்கைகளில் எங்கள் பயணம்" : "Our work, in numbers"}</h2>
              </div>
              <div className="impact-grid">
                <ImpactStat icon={<UsersRound size={21} />} label={t.impactMembers} value={bootstrap.impact.approvedMembers} />
                <ImpactStat icon={<CheckCircle2 size={21} />} label={t.impactEvents} value={bootstrap.impact.completedEvents} />
                <ImpactStat icon={<CalendarDays size={21} />} label={t.impactUpcoming} value={bootstrap.impact.upcomingEvents} />
                <ImpactStat icon={<Heart size={21} />} label={t.impactGallery} value={bootstrap.impact.galleryImages} />
              </div>
            </div>
          </section>
        )}

        <section className="section updates-section" id="updates">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span />{t.updatesLabel}</div>
                <h2>{t.updatesTitle}</h2>
              </div>
              <CalendarDays className="section-top-icon" size={40} strokeWidth={1.3} />
            </div>
            <div className="updates-grid">
              <div className="updates-column" id="events">
                <h3 className="list-heading"><CalendarDays size={18} /> {language === "ta" ? "நிகழ்வுகள்" : "Upcoming events"}</h3>
                {bootstrap?.events.length ? (
                  bootstrap.events.map((event) => (
                    <article className="update-card" key={event.id}>
                      {event.imageUrl && (
                        <img className="update-card-image" src={event.imageUrl} alt={language === "ta" ? event.titleTa : event.titleEn} />
                      )}
                      <div className="date-chip">
                        <strong>{new Date(event.eventDate).getDate()}</strong>
                        <span>{new Intl.DateTimeFormat(language === "ta" ? "ta-IN" : "en-IN", { month: "short" }).format(new Date(event.eventDate))}</span>
                      </div>
                      <div className="update-copy">
                        <h4>{language === "ta" ? event.titleTa : event.titleEn}</h4>
                        <p>{language === "ta" ? event.descriptionTa : event.descriptionEn}</p>
                        <span><MapPin size={14} /> {language === "ta" ? event.locationTa : event.locationEn} · {formatDate(event.eventDate, language)}</span>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-card"><CalendarDays size={22} /><p>{t.noEvents}</p></div>
                )}
              </div>
              <div className="updates-column">
                <h3 className="list-heading"><BookOpen size={18} /> {language === "ta" ? "அறிவிப்புகள்" : "Announcements"}</h3>
                {bootstrap?.announcements.length ? (
                  bootstrap.announcements.map((announcement) => (
                    <article className="announcement-card" key={announcement.id}>
                      <span className="announcement-marker" />
                      <div>
                        <h4>{language === "ta" ? announcement.titleTa : announcement.titleEn}</h4>
                        <p>{language === "ta" ? announcement.bodyTa : announcement.bodyEn}</p>
                        {announcement.publishedAt && <small>{formatDate(announcement.publishedAt, language)}</small>}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-card"><BookOpen size={22} /><p>{t.noAnnouncements}</p></div>
                )}
              </div>
            </div>
            {eventMemoryPhotos.length > 0 && (
              <div className="event-memory-section">
                <h3 className="list-heading"><CalendarDays size={18} />{language === "ta" ? "நிகழ்வுகளின் புகைப்படங்கள்" : "Photos from our events"}</h3>
                <div className="event-memory-grid">
                  {eventMemoryPhotos.map((image) => (
                    <button
                      className="gallery-card"
                      key={image.id}
                      type="button"
                      onClick={() => setGalleryPreview(image)}
                      aria-label={`${language === "ta" ? "படத்தை காண்க" : "View image"}: ${localize(image, language)}`}
                    >
                      <img src={image.imageUrl} alt={localize(image, language)} loading="lazy" />
                      <span className="gallery-caption">{localize(image, language)}<small>{language === "ta" ? image.category.nameTa : image.category.nameEn}</small></span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="gallery-section" id="gallery">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span />{t.galleryLabel}</div>
                <h2>{t.galleryTitle}</h2>
              </div>
            </div>
            {bootstrap?.gallery.length ? (
              <div className="gallery-grid">
                {bootstrap.gallery.slice(0, 4).map((image) => (
                  <button
                    className="gallery-card"
                    key={image.id}
                    type="button"
                    onClick={() => setGalleryPreview(image)}
                    aria-label={`${language === "ta" ? "படத்தை காண்க" : "View image"}: ${localize(image, language)}`}
                  >
                    <img src={image.imageUrl} alt={localize(image, language)} loading="lazy" />
                    <span className="gallery-caption">{localize(image, language)}<small>{language === "ta" ? image.category.nameTa : image.category.nameEn}</small></span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="gallery-empty"><Heart size={23} /><span>{t.noGallery}</span></div>
            )}
          </div>
        </section>

        <section className="section donation-section" id="donate">
          <div className="container donation-grid">
            <div className="donation-copy">
              <div className="eyebrow"><span />{t.donateLabel}</div>
              <h2>{t.donateTitle}</h2>
              <p>{t.donateBody}</p>
              <div className="donation-trust"><ShieldCheck size={18} /><span>{t.donationPrivacyHint}</span></div>
            </div>
            <DonationForm language={language} settings={settings || null} t={t} />
          </div>
        </section>

        <section className="community-callout">
          <div className="container callout-inner">
            <div className="callout-symbol"><HandHeart size={42} strokeWidth={1.5} /></div>
            <div>
              <span className="eyebrow eyebrow-light"><span />{t.membershipLabel}</span>
              <h2>{t.membershipTitle}</h2>
              <p>{t.membershipBody}</p>
            </div>
            <a className="button button-light" href="#membership">{t.join}<ArrowRight size={17} /></a>
          </div>
        </section>

        <section className="section membership-section" id="membership">
          <div className="container membership-grid">
            <div className="membership-copy">
              <div className="eyebrow"><span />{t.membershipLabel}</div>
              <h2>{t.membershipTitle}</h2>
              <p>{t.membershipBody}</p>
              <div className="membership-note"><CheckCircle2 size={19} /><span>{t.membershipCta}</span></div>
              <div className="membership-illustration" aria-hidden="true">
                <span><UsersRound size={34} /></span><span><Heart size={24} fill="currentColor" /></span><span><HandHeart size={34} /></span>
              </div>
            </div>
            <MembershipForm language={language} t={t} types={membershipTypes} isLive={membershipOptionsLive} />
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy">
              <div className="eyebrow eyebrow-light"><span />{t.contactLabel}</div>
              <h2>{t.contactTitle}</h2>
              <p>{t.contactBody}</p>
              <div className="contact-details">
                <div><MapPin size={19} /><span>{language === "ta" ? settings?.addressTa || t.location : settings?.addressEn || t.location}</span></div>
                {settings?.email && <a href={`mailto:${settings.email}`}><Mail size={19} /><span>{settings.email}</span></a>}
                {settings?.phone && <a href={`tel:${settings.phone}`}><MessageCircle size={19} /><span>{settings.phone}</span></a>}
              </div>
              <p className="health-note"><ShieldCheck size={16} />{t.healthNote}</p>
            </div>
            <ContactForm language={language} t={t} />
          </div>
        </section>
          </>
        )}
      </main>

      {galleryPreview && (
        <div className="gallery-modal-backdrop" onClick={() => setGalleryPreview(null)}>
          <div
            className="gallery-modal"
            role="dialog"
            aria-modal="true"
            aria-label={localize(galleryPreview, language)}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={galleryCloseRef}
              className="gallery-modal-close"
              type="button"
              aria-label={language === "ta" ? "மூடு" : "Close image"}
              onClick={() => setGalleryPreview(null)}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <img src={galleryPreview.imageUrl} alt={localize(galleryPreview, language)} />
            <div className="gallery-modal-caption">
              <strong>{localize(galleryPreview, language)}</strong>
              <span>{language === "ta" ? galleryPreview.category.nameTa : galleryPreview.category.nameEn}</span>
              {(language === "ta" ? galleryPreview.descriptionTa : galleryPreview.descriptionEn) && (
                <p>{language === "ta" ? galleryPreview.descriptionTa : galleryPreview.descriptionEn}</p>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="site-footer">
        <div className="container footer-main">
          <a className="brand brand-footer" href={isAboutRoute ? "/" : "#home"}>
            <span className="brand-mark"><img src="/hsd-logo.png" alt="" /></span>
            <span className="brand-copy"><strong>{organizationName}</strong><small>{t.footerTagline}</small></span>
          </a>
          <p>{t.trustBody}</p>
          <a className="footer-top" href={isAboutRoute ? "#about" : "#home"}>{t.backToTop}<ArrowUpRight size={15} /></a>
        </div>
        <div className="container footer-details">
          <div className="footer-detail-group">
            <h2>{t.footerQuickLinks}</h2>
            <nav aria-label={t.footerQuickLinks}>
              <a href={sectionHref("home")}>{t.navHome}</a>
              <a href={sectionHref("about-home")}>{t.navAbout}</a>
              <a href={sectionHref("gallery")}>{t.navGallery}</a>
              <a href={sectionHref("services")}>{t.navWhatWeDo}</a>
              <a href="/founder">{t.navFounder}</a>
              <a href={sectionHref("events")}>{t.navEvents}</a>
              <a href={sectionHref("donate")}>{t.navDonate}</a>
              <a href={sectionHref("membership")}>{t.join}</a>
              <a href={sectionHref("contact")}>{t.navContact}</a>
            </nav>
          </div>
          <div className="footer-detail-group">
            <h2>{t.contactLabel}</h2>
            <address>
              {language === "ta" ? settings?.addressTa || t.location : settings?.addressEn || t.location}
              {settings?.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
              {settings?.phone && <a href={`tel:${settings.phone}`}>{settings.phone}</a>}
            </address>
          </div>
          <div className="footer-detail-group">
            <h2>{t.footerFollow}</h2>
            <div className="footer-social-links">
              {settings?.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a>}
              {settings?.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>}
              {settings?.youtubeUrl && <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>}
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {organizationName}</span>
          <a className="footer-admin-link" href="/admin">Admin portal</a>
          <span>{t.healthNote}</span>
        </div>
      </footer>
    </>
  );
}

function AboutReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const revealRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = revealRef.current;
    if (!node || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={revealRef} className={`about-reveal${visible ? " is-visible" : ""} ${className}`}>{children}</div>;
}

function AboutUsPage({ language, photoUrl, photoAlt, organizationName, showHero = true }: {
  language: Language;
  photoUrl: string;
  photoAlt: string;
  organizationName: string;
  showHero?: boolean;
}) {
  const ta = language === "ta";
  const copy = ta ? {
    eyebrow: "எங்கள் சமூகத்தைப் பற்றி",
    title: "வாழ்வை மேம்படுத்துவோம். நம்பிக்கையை வளர்ப்போம். சிறந்த எதிர்காலத்தை உருவாக்குவோம்.",
    summary: "அக்கறை, விழிப்புணர்வு மற்றும் சமூக வலிமை மூலம் ஹீமோபிலியாவுடன் வாழும் மக்களுக்கு ஆதரவளிக்கிறோம்.",
    established: "தொடங்கிய ஆண்டு",
    members: "உறுப்பினர்கள்",
    storyTitle: "அக்கறையும் நம்பிக்கையும் கொண்ட சமூகம்",
    story: [
      "ஹீமோபிலியா சொசைட்டி திண்டுக்கல் (HSD) என்பது ஹீமோபிலியா மற்றும் பிற இரத்தப்போக்கு குறைபாடுகளுடன் வாழும் மக்களின் வாழ்க்கைத் தரத்தை மேம்படுத்த அர்ப்பணிக்கப்பட்ட பதிவு செய்யப்பட்ட இலாப நோக்கமற்ற அமைப்பாகும்.",
      "திண்டுக்கல் மாவட்டத்தில் ஹீமோபிலியா உள்ளவர்கள் சரியான நேரத்தில் உரிய மருத்துவ சிகிச்சை பெறுவதில் பல சவால்களை எதிர்கொண்டனர். பலர் சிகிச்சைக்காக அண்டை மாவட்டங்களுக்கு நீண்ட தூரம் பயணித்து, வலி, உடல் சிரமம் மற்றும் பொருளாதாரச் சுமைகளைச் சந்தித்தனர்.",
      "இந்தச் சவால்களை உணர்ந்து, திரு. A. Kaviyarasan, B.Sc. தலைமையில் 2019-ஆம் ஆண்டு ஹீமோபிலியா ஆதரவுக் குழு நிறுவப்பட்டது.",
      "தொடர்ந்த கூட்டு முயற்சியால், 2023-ஆம் ஆண்டு தமிழ்நாடு அரசின் கீழ் குழு அதிகாரப்பூர்வமாகப் பதிவு செய்யப்பட்டு ஹீமோபிலியா சொசைட்டி திண்டுக்கல் (HSD) ஆனது.",
      "இன்று, சரியான நேர மருத்துவ உதவி, விழிப்புணர்வு, கல்வி மற்றும் ஹீமோபிலியா உள்ளவர்களின் முன்னேற்றத்திற்காகச் சங்கம் தொடர்ந்து செயல்படுகிறது.",
    ],
    stats: ["தொடங்கிய ஆண்டு", "அதிகாரப்பூர்வப் பதிவு", "பதிவு செய்த உறுப்பினர்கள்", "சமூக நல முயற்சிகள்"],
    mission: "எங்கள் நோக்கம்",
    vision: "எங்கள் தொலைநோக்கு",
    missionText: "ஹீமோபிலியா உள்ள ஒவ்வொருவருக்கும் சரியான நேரத்தில் மருத்துவ சிகிச்சை, உரிய வழிகாட்டுதல் மற்றும் தேவையான ஆதரவு கிடைப்பதை உறுதி செய்தல்.",
    missionText2: "விழிப்புணர்வை வளர்த்தல், கல்வி வாய்ப்புகளுக்கு ஆதரவு அளித்தல், அவசர மருத்துவ உதவியை ஒருங்கிணைத்தல் மற்றும் ஒவ்வொருவரும் தங்கள் இலக்குகளை அடையக்கூடிய உள்ளடக்கிய சூழலை உருவாக்குதல்.",
    visionText: "ஹீமோபிலியா என்பது கல்வி, வேலைவாய்ப்பு, மருத்துவம் அல்லது தனிநபர் வளர்ச்சிக்குத் தடையாக இல்லாத சமூகத்தை உருவாக்குதல்.",
    visionText2: "ஹீமோபிலியா உள்ள அனைவருக்கும் சம வாய்ப்பு, தரமான மருத்துவம், சமூக அங்கீகாரம் கிடைத்து, சுதந்திரமாகவும் கண்ணியமாகவும் வாழும் நம்பிக்கை உருவாகும் எதிர்காலத்தை நோக்கமாகக் கொண்டுள்ளோம்.",
    objectives: "எங்கள் இலக்குகள்",
    objectivesList: [
      "ஹீமோபிலியா மற்றும் பிற இரத்தப்போக்கு குறைபாடுகள் குறித்த விழிப்புணர்வை ஏற்படுத்துதல்.",
      "உரிய மருத்துவ சிகிச்சையைச் சரியான நேரத்தில் பெற உதவுதல்.",
      "வழிகாட்டுதல் மற்றும் விழிப்புணர்வு நிகழ்ச்சிகள் மூலம் நோயாளிகளுக்கும் குடும்பங்களுக்கும் ஆதரவளித்தல்.",
      "கல்வியை ஊக்குவித்து, தகுதியான மாணவர்களுக்கு உதவித்தொகை வழங்குதல்.",
      "அவசர மருத்துவ மற்றும் நிதி உதவியை இயன்றவரை ஒருங்கிணைத்தல்.",
      "மேம்பட்ட மருத்துவ வசதிகள் மற்றும் உறைதல் காரணி மருந்துகள் தடையின்றிக் கிடைக்க வலியுறுத்துதல்.",
      "சமூக உள்ளடக்கம், சம வாய்ப்பு மற்றும் தன்னம்பிக்கையை ஊக்குவித்தல்.",
    ],
    services: "எங்கள் சேவைகள்",
    serviceItems: [
      ["மருத்துவ வழிகாட்டுதல் மற்றும் ஆதரவு", "உரிய மருத்துவ வசதிகளை அணுகவும், சிகிச்சை வழிகாட்டுதலைப் பெறவும், அவசர நேரங்களில் உதவியைப் பெறவும் ஒருங்கிணைக்கிறோம்."],
      ["மாதாந்திர விழிப்புணர்வுக் கூட்டங்கள்", "ஹீமோபிலியா, சிகிச்சை முறைகள், தடுப்பு பராமரிப்பு மற்றும் மருத்துவ முன்னேற்றங்கள் குறித்து உறுப்பினர்களுக்கு விளக்குகிறோம்."],
      ["கல்வி உதவி மற்றும் உதவித்தொகை", "ஹீமோபிலியா உள்ள மாணவர்கள் தடையின்றிப் படிப்பைத் தொடர கல்வி உதவியும் ஊக்கமும் வழங்குகிறோம்."],
      ["அவசர மருத்துவ உதவி", "அவசர மருத்துவத் தேவைகள் மற்றும் எதிர்பாராத சிகிச்சைச் செலவுகளின்போது ஆதரவை ஒருங்கிணைக்கிறோம்."],
      ["குடும்ப மற்றும் சமூக ஆதரவு", "வழிகாட்டுதல், விழிப்புணர்வு மற்றும் சமூகப் பங்கேற்பு மூலம் குடும்பங்களுக்கிடையிலான ஆதரவு வலையமைப்பை வலுப்படுத்துகிறோம்."],
    ],
    journey: "எங்கள் பயணம்",
    milestones: [
      ["2019", "தொடக்கம்", "திண்டுக்கல் மாவட்டத்தில் ஹீமோபிலியா உள்ளவர்கள் எதிர்கொண்ட சிகிச்சைச் சவால்களுக்குத் தீர்வு காண ஆதரவுக் குழு தொடங்கப்பட்டது."],
      ["2023", "அதிகாரப்பூர்வப் பதிவு", "தமிழ்நாடு அரசின் கீழ் ஹீமோபிலியா சொசைட்டி திண்டுக்கல் என்ற பெயரில் அமைப்பு பதிவு செய்யப்பட்டது."],
      ["தொடர்ந்து", "சமூகப் பணி", "உறுப்பினர்களுக்காக விழிப்புணர்வு நிகழ்ச்சிகள், கல்வி உதவி, மருத்துவ வழிகாட்டுதல் மற்றும் நலத்திட்டங்கள் நடைபெறுகின்றன."],
      ["இன்று", "வலுவான ஆதரவு வலையமைப்பு", "70 உறுப்பினர்களுடன் மருத்துவ அணுகல், விழிப்புணர்வு மற்றும் சிறந்த வாய்ப்புகளை மேம்படுத்த சங்கம் தொடர்ந்து செயல்படுகிறது."],
    ],
    committee: "எங்கள் நிர்வாகக் குழு",
    committeeText: "ஹீமோபிலியா உள்ளவர்களின் நலன் மற்றும் முன்னேற்றத்திற்காக அர்ப்பணிப்புடன் செயல்படும் குழு, சங்கத்தின் முயற்சிகளுக்கு வழிகாட்டுகிறது.",
    membersList: ["A. Kaviyarasan", "G. Parameswari", "M. Pravin Selva Prabhu", "P. Ayyanar", "M. James John Paul", "T. Praveen", "R. Karthikeyan", "T. Kasiviswanathan"],
    hematologist: "இரத்தவியல் நிபுணர்",
    join: "எங்களுடன் இணையுங்கள்",
    joinParagraphs: [
      "ஹீமோபிலியா ஒருவரின் எதிர்காலத்தையோ கனவுகளையோ தீர்மானிக்கக் கூடாது என்று நம்புகிறோம்.",
      "சரியான நேர சிகிச்சை, வழிகாட்டுதல், கல்வி வாய்ப்புகள் மற்றும் சமூக ஆதரவுடன் ஹீமோபிலியா உள்ளவர்கள் நிறைவான, தன்னம்பிக்கையான, சுதந்திரமான வாழ்க்கையை வாழ முடியும்.",
      "இந்த இலக்கை கூட்டு முயற்சி, அக்கறை மற்றும் அர்ப்பணிப்பான சமூகப் பணியின் மூலம் நனவாக்க ஹீமோபிலியா சொசைட்டி திண்டுக்கல் தொடர்ந்து செயல்படுகிறது.",
      "தனிநபர்கள், மருத்துவப் பணியாளர்கள், நிறுவனங்கள், நன்கொடையாளர்கள் மற்றும் நலன் விரும்பிகள் இந்தப் பணியில் எங்களுடன் இணைய அன்புடன் அழைக்கிறோம்.",
    ],
    closing: "ஒன்றிணைந்து மாற்றத்தை உருவாக்கி, சிறந்த எதிர்காலத்தைக் கட்டியெழுப்புவோம்.",
    contact: "எங்களைத் தொடர்பு கொள்ளுங்கள்",
    photoLabel: "அக்கறை. ஆதரவு. முன்னேற்றம்.",
  } : {
    eyebrow: "ABOUT OUR SOCIETY",
    title: "Empowering Lives. Promoting Hope. Building a Better Future.",
    summary: "Supporting people living with Hemophilia through care, awareness and community empowerment.",
    established: "ESTABLISHED 2019",
    members: "70+ MEMBERS",
    storyTitle: "A Community Built on Care and Hope",
    story: [
      "Hemophilia Society Dindigul (HSD) is a registered non-profit organization committed to improving the quality of life of people living with Hemophilia and other bleeding disorders.",
      "For many years, individuals affected by Hemophilia in Dindigul district faced significant challenges in accessing timely and appropriate medical treatment. Many were forced to travel hundreds of kilometres to neighbouring districts for treatment, often experiencing severe pain, physical difficulties and financial hardships.",
      "Recognizing these challenges, a Hemophilia Support Group was established in 2019 under the leadership of Mr. A. Kaviyarasan, B.Sc.",
      "With continued dedication and collective efforts, the group was officially registered under the Government of Tamil Nadu in 2023 and evolved into Hemophilia Society Dindigul (HSD).",
      "Today, the Society continues to work towards ensuring timely medical assistance, creating awareness, promoting education and empowering individuals affected by Hemophilia.",
    ],
    stats: ["YEAR OF ESTABLISHMENT", "YEAR OF OFFICIAL REGISTRATION", "REGISTERED MEMBERS", "COMMUNITY WELFARE INITIATIVES"],
    mission: "Our Mission",
    vision: "Our Vision",
    missionText: "To ensure that every individual affected by Hemophilia has access to timely medical care, proper guidance and necessary support.",
    missionText2: "We strive to promote awareness, support educational opportunities, facilitate emergency medical assistance and create an inclusive environment where individuals can pursue their goals without being limited by their condition.",
    visionText: "To build a society where Hemophilia is never a barrier to education, employment, healthcare or personal development.",
    visionText2: "We envision a future where every person affected by Hemophilia enjoys equal opportunities, access to quality healthcare, social acceptance and the confidence to live an independent and dignified life.",
    objectives: "Our Objectives",
    objectivesList: [
      "To promote awareness about Hemophilia and other bleeding disorders.",
      "To facilitate timely access to appropriate medical treatment.",
      "To support patients and their families through guidance and awareness programmes.",
      "To encourage education and provide scholarship assistance to deserving students.",
      "To coordinate emergency medical and financial assistance whenever possible.",
      "To advocate for better healthcare facilities and uninterrupted availability of essential clotting factor medicines.",
      "To promote social inclusion, equal opportunities and self-confidence among affected individuals.",
    ],
    services: "Our Services",
    serviceItems: [
      ["Medical Guidance & Support", "Facilitating access to appropriate medical facilities, treatment guidance and support during medical emergencies."],
      ["Monthly Awareness Meetings", "Conducting regular meetings to educate members about Hemophilia, treatment options, preventive care and healthcare developments."],
      ["Educational Support & Scholarships", "Encouraging students affected by Hemophilia through scholarships and educational assistance to help them continue their studies without interruption."],
      ["Emergency Medical Assistance", "Coordinating support for urgent medical needs and unexpected healthcare expenses to help patients and their families during difficult times."],
      ["Family & Community Support", "Strengthening the support network among patients and families through counselling guidance, awareness and community participation."],
    ],
    journey: "Our Journey",
    milestones: [
      ["2019", "THE BEGINNING", "A Hemophilia Support Group was established under the leadership of Mr. A. Kaviyarasan, B.Sc., to address healthcare challenges faced by people with Hemophilia in Dindigul district."],
      ["2023", "OFFICIAL REGISTRATION", "The organization was officially registered under the Government of Tamil Nadu as Hemophilia Society Dindigul."],
      ["CONTINUOUS", "COMMUNITY SERVICE", "Regular awareness programmes, educational assistance, medical guidance and various welfare initiatives have been carried out for the benefit of members."],
      ["TODAY", "A STRONGER SUPPORT NETWORK", "With 70 members, the Society continues its mission of improving healthcare access, promoting awareness and creating better opportunities."],
    ],
    committee: "Meet Our Committee",
    committeeText: "The Society's activities and initiatives are guided by a dedicated team committed to the welfare and empowerment of people affected by Hemophilia.",
    membersList: ["A. Kaviyarasan", "G. Parameswari", "M. Pravin Selva Prabhu", "P. Ayyanar", "M. James John Paul", "T. Praveen", "R. Karthikeyan", "T. Kasiviswanathan"],
    hematologist: "Hematologist",
    join: "Join Hands With Us",
    joinParagraphs: [
      "We believe that Hemophilia should never define a person's future or limit their dreams.",
      "With timely treatment, proper guidance, educational opportunities and community support, individuals affected by Hemophilia can lead fulfilling, confident and independent lives.",
      "Hemophilia Society Dindigul remains committed to making this vision a reality through collective efforts, compassion and dedicated community service.",
      "We invite individuals, healthcare professionals, institutions, philanthropists, corporate organizations and well-wishers to join hands with us in this mission.",
    ],
    closing: "Together, we can make a difference. Together, we can build a better future.",
    contact: "Contact Our Society",
    photoLabel: "Care. Support. Empowerment.",
  };
  const serviceIcons = [HeartPulse, UsersRound, GraduationCap, ShieldCheck, HandHeart];
  const objectiveIcons = [HeartPulse, ShieldCheck, HeartHandshake, GraduationCap, HandHeart, CheckCircle2, UsersRound];
  const members = ["AK", "GP", "MP", "PA", "MJ", "TP", "RK", "TK"];

  return (
    <div className="about-page" id={showHero ? undefined : "about-home"}>
      {showHero && <section className="about-hero">
        {photoUrl && <img className="about-hero-image" src={photoUrl} alt={photoAlt || (ta ? "சங்கத்தின் சமூகப் புகைப்படம்" : "Hemophilia Society Dindigul community")} fetchPriority="high" />}
        <div className="about-hero-shade" />
        <div className="container about-hero-inner">
          <a className="about-back-link" href="/"><ArrowLeft size={16} aria-hidden="true" />{ta ? "முகப்புக்குத் திரும்பு" : "Back to home"}</a>
          <div className="about-hero-copy">
            <span className="about-hero-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.summary}</p>
            <div className="about-hero-badges"><span><CalendarDays size={16} />{copy.established}</span><span><UsersRound size={16} />{copy.members}</span></div>
          </div>
          <span className="about-hero-org">{organizationName}</span>
        </div>
      </section>}

      <AboutReveal>
        <section className="about-story section">
          <div className="container about-story-grid">
            <div className="about-story-image-wrap">
              {photoUrl ? <img src={photoUrl} alt={photoAlt || (ta ? "ஹீமோபிலியா சொசைட்டி திண்டுக்கல் சமூகப் பணி" : "Hemophilia Society Dindigul community activities")} loading="lazy" /> : <img src="/hsd-logo-source.jpg" alt="Hemophilia Society Dindigul logo" loading="lazy" />}
              <span><HeartHandshake size={17} />{copy.photoLabel}</span>
            </div>
            <div className="about-story-copy">
              <div className="eyebrow"><span />{ta ? "எங்கள் கதை" : "OUR STORY"}</div>
              <h2>{copy.storyTitle}</h2>
              {copy.story.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-stats-section section">
          <div className="container">
            <div className="about-section-heading"><div className="eyebrow"><span />{ta ? "எங்கள் பயணம்" : "OUR JOURNEY"}</div><h2>{ta ? "நம்பிக்கையுடன் கட்டிய பயணம்" : "A journey built on hope"}</h2></div>
            <div className="about-stats-grid">
              {["2019", "2023", "70+", ta ? "தொடர்ந்து" : "Ongoing"].map((value, index) => <article className="about-stat-card" key={index}><strong>{value}</strong><span>{copy.stats[index]}</span></article>)}
            </div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-pillars-section section">
          <div className="container about-pillars-grid">
            <article className="about-pillar-card"><span className="about-pillar-icon"><HeartPulse size={23} /></span><h2>{copy.mission}</h2><p>{copy.missionText}</p><p>{copy.missionText2}</p></article>
            <article className="about-pillar-card"><span className="about-pillar-icon"><ShieldCheck size={23} /></span><h2>{copy.vision}</h2><p>{copy.visionText}</p><p>{copy.visionText2}</p></article>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-objectives-section section">
          <div className="container">
            <div className="about-section-heading"><div className="eyebrow"><span />{ta ? "எங்கள் உறுதிமொழி" : "WHAT GUIDES US"}</div><h2>{copy.objectives}</h2></div>
            <div className="about-objectives-grid">{copy.objectivesList.map((objective, index) => { const Icon = objectiveIcons[index]; return <article className="about-objective-card" key={objective}><span><Icon size={19} /></span><p>{objective}</p></article>; })}</div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-services-section section" id="services">
          <div className="container">
            <div className="about-section-heading"><div className="eyebrow"><span />{ta ? "நாங்கள் ஒன்றிணைந்து" : "HERE FOR ONE ANOTHER"}</div><h2>{copy.services}</h2></div>
            <div className="about-services-grid">{copy.serviceItems.map(([title, description], index) => { const Icon = serviceIcons[index]; return <article className="about-service-card" key={title}><div className="about-service-top"><span><Icon size={21} /></span><small>0{index + 1}</small></div><h3>{title}</h3><p>{description}</p></article>; })}</div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-timeline-section section">
          <div className="container">
            <div className="about-section-heading"><div className="eyebrow"><span />{ta ? "நேற்றிலிருந்து இன்று வரை" : "MILESTONES"}</div><h2>{copy.journey}</h2></div>
            <div className="about-timeline">{copy.milestones.map(([year, title, description]) => <article className="about-timeline-item" key={year}><span className="about-timeline-dot" /><div className="about-timeline-card"><strong>{year}</strong><h3>{title}</h3><p>{description}</p></div></article>)}</div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-committee-section section">
          <div className="container">
            <div className="about-section-heading"><div className="eyebrow"><span />{ta ? "எங்கள் குழு" : "OUR PEOPLE"}</div><h2>{copy.committee}</h2><p>{copy.committeeText}</p></div>
            <div className="about-committee-grid">{copy.membersList.map((name, index) => { const prefixes = ["Mr.", "Mrs.", "Mr.", "Mr.", "Mr.", "Mr.", "Mr.", "Dr."]; return <article className="about-member-card" key={name}><span className="about-member-avatar" aria-hidden="true">{members[index]}</span><h3>{`${prefixes[index]} ${name}`}</h3>{index === 7 && <p>{copy.hematologist}</p>}</article>; })}</div>
          </div>
        </section>
      </AboutReveal>

      <AboutReveal>
        <section className="about-join-section">
          <div className="container about-join-inner"><div className="eyebrow"><span />{ta ? "உங்கள் ஆதரவு முக்கியம்" : "BE PART OF THE CHANGE"}</div><h2>{copy.join}</h2><div className="about-join-copy">{copy.joinParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><strong>{copy.closing}</strong><a className="button button-red" href="/#contact">{copy.contact}<ArrowRight size={17} aria-hidden="true" /></a></div>
        </section>
      </AboutReveal>
    </div>
  );
}

function ImpactStat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (value === 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return;
    }

    const startedAt = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / 1100, 1);
      setCount(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return (
    <article className="impact-card">
      <span className="impact-icon">{icon}</span>
      <strong>{count.toLocaleString("en-IN")}</strong>
      <span>{label}</span>
    </article>
  );
}

type FormCopy = (typeof copy)[Language];

function DonationForm({
  language,
  settings,
  t,
}: {
  language: Language;
  settings: PublicBootstrap["settings"];
  t: FormCopy;
}) {
  const [payment, setPayment] = useState<DonationPayment | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!payment || payment.status === "SUCCESS") return;
    const refresh = async () => {
      try {
        const updated = await refreshDonationStatus(payment.id, payment.accessToken);
        setPayment((current) => current ? {
          ...current,
          status: updated.status as DonationPayment["status"],
          amountPaise: updated.amountPaise,
        } : current);
      } catch {
        // Keep polling when the gateway is temporarily unavailable.
      }
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(interval);
  }, [payment?.id, payment?.accessToken, payment?.status]);

  async function createDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    try {
      const result = await submitDonation({
        amountPaise: 0,
        donorName: String(form.get("donorName") || ""),
        email: String(form.get("email") || ""),
        mobile: String(form.get("mobile") || ""),
        isAnonymous: false,
        paymentMethod: "STATIC_UPI",
      });
      if (!result.upi) throw new Error(t.donationUnavailable);
      setPayment(result);
      formElement.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t.formError);
    } finally {
      setBusy(false);
    }
  }

  async function copyUpiId() {
    if (!payment?.upi) return;
    try {
      await navigator.clipboard.writeText(payment.upi.upiId);
      setCopied(true);
    } catch {
      setError(language === "ta" ? "UPI ID-ஐ நகலெடுக்க முடியவில்லை." : "Could not copy the UPI ID.");
    }
  }

  const qrUrl = payment?.upi?.qrImageUrl || settings?.staticQrImageUrl || payment?.upi?.generatedQr;

  return (
    <div className="donation-card">
      {!payment ? (
        <form className="donation-form" onSubmit={createDonation}>
          <div className="donation-form-heading">
            <span><HandHeart size={20} /></span>
            <div><h3>{language === "ta" ? "நன்கொடை விவரங்கள்" : "Donation details"}</h3><p>{language === "ta" ? "பணம் செலுத்தும் முன் உங்கள் விவரங்களை உள்ளிடுங்கள்." : "Share your details before making a payment."}</p></div>
          </div>
          <p className="donation-tracking-notice"><ShieldCheck size={16} /><span>{t.donationTrackingNotice}</span></p>
          {!settings?.upiId && <p className="donation-result error" role="status">{t.donationUnavailable}</p>}
          <div className="donation-form-row">
            <label>{t.donationName}<input name="donorName" autoComplete="name" minLength={2} maxLength={120} required /></label>
            <label>{t.donationEmail}<input name="email" type="email" autoComplete="email" maxLength={200} required /></label>
          </div>
          <div className="donation-form-row donation-form-row-single">
            <label>{t.donationMobile}<input name="mobile" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" autoComplete="tel-national" title="Enter a 10-digit Indian mobile number" required /></label>
          </div>
          {error && <p className="donation-result error" role="alert">{error}</p>}
          <button className="button button-red donation-submit" type="submit" disabled={busy || !settings?.upiId}>
            {busy ? (language === "ta" ? "தயாராகிறது…" : "Preparing payment…") : t.donationSubmit}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>
      ) : (
        <div className="donation-payment">
          <div className="donation-payment-heading"><span><QrCode size={21} /></span><div><h3>{t.donationQrTitle}</h3><p>{t.donationCreated}</p></div></div>
          {qrUrl && <img className="donation-qr-image" src={qrUrl} alt="UPI donation QR code" />}
          <div className="donation-payment-reference">{t.donationRequestNumber}: <strong>{payment.referenceNumber}</strong></div>
          <div className="donation-upi-row"><span><small>{t.donationUpiId}</small><strong>{payment.upi?.upiId}</strong></span>
            <button type="button" className="donation-copy-button" onClick={() => void copyUpiId()} aria-label={copied ? t.donationCopied : t.donationCopy}>
              {copied ? <Check size={16} /> : <Copy size={16} />}{copied ? t.donationCopied : t.donationCopy}
            </button>
          </div>
          {payment.upi?.upiIntent && <a className="donation-upi-link" href={payment.upi.upiIntent}><ExternalLink size={16} />{t.donationOpenUpi}</a>}
          {payment.status === "SUCCESS" && <p className="donation-result success" role="status"><CheckCircle2 size={17} />Payment successful.</p>}
          {error && <p className="donation-result error" role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
}

function MembershipForm({
  language,
  t,
  types,
  isLive,
}: {
  language: Language;
  t: FormCopy;
  types: MembershipType[];
  isLive: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    if (!isLive) {
      setResult({ kind: "error", message: t.membershipOffline });
      return;
    }

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    try {
      const response = await submitMembership({
        fullName: String(form.get("fullName") || ""),
        email: String(form.get("email") || ""),
        mobile: String(form.get("mobile") || ""),
        address: String(form.get("address") || ""),
        dateOfBirth: String(form.get("dateOfBirth") || "") || undefined,
        membershipTypeId: String(form.get("membershipTypeId") || ""),
        additionalInfo: String(form.get("additionalInfo") || "") || undefined,
        consent: true,
      });
      setResult({ kind: "success", message: `${t.applicationSuccess} ${response.referenceNumber}` });
      formElement.reset();
    } catch (error) {
      setResult({ kind: "error", message: error instanceof Error ? error.message : t.formError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-heading">
        <span className="form-heading-icon"><UsersRound size={21} /></span>
        <div><h3>{language === "ta" ? "உறுப்பினர் விண்ணப்பம்" : "Membership request"}</h3><p>{language === "ta" ? "சில விவரங்களைப் பகிருங்கள்." : "Share a few details to get started."}</p></div>
      </div>
      <div className="form-row">
        <label>{t.name}<input name="fullName" autoComplete="name" minLength={2} maxLength={120} required /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={200} required /></label>
      </div>
      <div className="form-row">
        <label>{t.mobile}<input name="mobile" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" autoComplete="tel-national" title="Enter a 10-digit Indian mobile number" required /></label>
        <label>{t.membershipType}
          <select name="membershipTypeId" required defaultValue="" disabled={!types.length}>
            <option value="" disabled>{types.length ? t.chooseType : t.loadingTypes}</option>
            {types.map((type) => <option value={type.id} key={type.id}>{language === "ta" ? type.nameTa : type.nameEn}</option>)}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>{t.address}<input name="address" autoComplete="street-address" minLength={5} maxLength={500} required /></label>
        <label>{t.dateOfBirth}<input name="dateOfBirth" type="date" /></label>
      </div>
      {!isLive && <p className="form-result info" role="note">{t.membershipOffline}</p>}
      <label>{t.additionalInfo}<textarea name="additionalInfo" rows={3} maxLength={1000} /></label>
      <label className="checkbox-label"><input name="consent" type="checkbox" required /><span>{t.consent}</span></label>
      {result && <p className={`form-result ${result.kind}`} role="status">{result.message}</p>}
      <button className="button button-red form-submit" type="submit" disabled={busy}>
        {busy ? (language === "ta" ? "அனுப்புகிறது…" : "Sending…") : t.sendApplication}
        {!busy && <ArrowRight size={17} />}
      </button>
    </form>
  );
}

function ContactForm({ language, t }: { language: Language; t: FormCopy }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    try {
      await submitContact({
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        mobile: String(form.get("mobile") || ""),
        subject: String(form.get("subject") || ""),
        message: String(form.get("message") || ""),
      });
      setResult({ kind: "success", message: t.messageSuccess });
      formElement.reset();
    } catch (error) {
      setResult({ kind: "error", message: error instanceof Error ? error.message : t.formError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card contact-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <span className="form-heading-icon"><Mail size={20} /></span>
        <div><h3>{language === "ta" ? "எங்களுக்கு எழுதுங்கள்" : "Send us a message"}</h3><p>{language === "ta" ? "உங்கள் செய்தியை எங்கள் குழு கவனிக்கும்." : "Our community team will be in touch."}</p></div>
      </div>
      <div className="form-row">
        <label>{t.name}<input name="name" autoComplete="name" minLength={2} maxLength={120} required /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={200} required /></label>
      </div>
      <label>{t.mobile}<input name="mobile" type="tel" inputMode="numeric" pattern="([6-9][0-9]{9})?" autoComplete="tel-national" title="Enter a valid 10-digit Indian mobile number or leave blank" /></label>
      <label>{t.messageSubject}<input name="subject" minLength={2} maxLength={160} required /></label>
      <label>{t.message}<textarea name="message" rows={4} minLength={5} maxLength={2000} required /></label>
      {result && <p className={`form-result ${result.kind}`} role="status">{result.message}</p>}
      <button className="button button-red form-submit" type="submit" disabled={busy}>
        {busy ? (language === "ta" ? "அனுப்புகிறது…" : "Sending…") : t.sendMessage}
        {!busy && <ArrowRight size={17} />}
      </button>
    </form>
  );
}
