import { useEffect, useState, type FormEvent } from "react";
import {
  Accessibility,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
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
  QrCode,
  ShieldCheck,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getMembershipTypes,
  getPublicBootstrap,
  submitDonation,
  submitDonationUpiReference,
  submitContact,
  submitMembership,
  type DonationPayment,
  type MembershipType,
  type PublicBootstrap,
  type Service,
} from "./api";

type Language = "en" | "ta";

const copy = {
  en: {
    topNote: "A community of care in Dindigul",
    navAbout: "About",
    navServices: "What we do",
    navStories: "Updates",
    navContact: "Contact",
    navDonate: "Donate",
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
    donationTrackingNotice: "This creates a record in Admin > Donations. Pay only after the QR appears, then submit your UPI transaction reference.",
    donationUpiId: "UPI ID",
    donationOpenUpi: "Open UPI app",
    donationRequestNumber: "Donation reference",
    donationAmountPaid: "Amount paid (₹)",
    donationAmountError: "Enter the amount you paid, from ₹0.01 to ₹1,000,000.",
    donationReference: "UPI transaction ID / reference",
    donationSubmitReference: "Submit payment details",
    donationReferenceSuccess: "Thank you. Your payment reference has been sent for verification.",
    donationCreated: "Scan the QR and enter your chosen amount in your UPI app. After paying, enter the amount and transaction reference below.",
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
  },
  ta: {
    topNote: "திண்டுக்கல்லின் பரிவான சமூகம்",
    navAbout: "எங்களைப் பற்றி",
    navServices: "எங்கள் சேவைகள்",
    navStories: "செய்திகள்",
    navContact: "தொடர்பு",
    navDonate: "நன்கொடை",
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
    donationTrackingNotice: "இது நிர்வாகப் பக்கத்தின் நன்கொடைகள் பகுதியில் பதிவை உருவாக்கும். QR தோன்றிய பிறகே பணம் செலுத்தி, UPI பரிவர்த்தனை எண்ணைச் சமர்ப்பிக்கவும்.",
    donationUpiId: "UPI ID",
    donationOpenUpi: "UPI செயலியைத் திறக்கவும்",
    donationRequestNumber: "நன்கொடை குறிப்பு எண்",
    donationAmountPaid: "செலுத்திய தொகை (₹)",
    donationAmountError: "நீங்கள் செலுத்திய சரியான தொகையை உள்ளிடுங்கள் (₹0.01 முதல் ₹10,00,000 வரை).",
    donationReference: "UPI பரிவர்த்தனை எண் / குறிப்பு",
    donationSubmitReference: "செலுத்திய தொகை மற்றும் குறிப்பை அனுப்பு",
    donationReferenceSuccess: "நன்றி. உங்கள் பரிவர்த்தனை குறிப்பு சரிபார்ப்புக்கு அனுப்பப்பட்டது.",
    donationCreated: "QR-ஐ scan செய்து, UPI செயலியில் விரும்பிய தொகையை உள்ளிடுங்கள். பணம் செலுத்திய பிறகு தொகையையும் பரிவர்த்தனை எண்ணையும் கீழே உள்ளிடுங்கள்.",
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
  },
} as const;

const fallbackServices: Service[] = [
  {
    id: "medical-support",
    slug: "medical-support",
    titleEn: "Medical support & guidance",
    titleTa: "மருத்துவ ஆதரவு மற்றும் வழிகாட்டுதல்",
    descriptionEn:
      "Help understanding care pathways and where to seek clinical support. This does not replace a doctor's advice.",
    descriptionTa:
      "பராமரிப்பு வழிகள் மற்றும் மருத்துவ உதவியை எங்கே நாடுவது என்பதில் வழிகாட்டுதல். இது மருத்துவர் ஆலோசனைக்கு மாற்றாகாது.",
    icon: "heart-pulse",
  },
  {
    id: "awareness",
    slug: "awareness",
    titleEn: "Awareness & health programmes",
    titleTa: "விழிப்புணர்வு மற்றும் நல நிகழ்ச்சிகள்",
    descriptionEn: "Programmes that help families, schools, and the wider public understand hemophilia.",
    descriptionTa: "குடும்பங்கள், பள்ளிகள் மற்றும் பொதுமக்களுக்கு ஹீமோபிலியாவைப் புரியவைக்கும் நிகழ்ச்சிகள்.",
    icon: "megaphone",
  },
  {
    id: "support-groups",
    slug: "support-groups",
    titleEn: "Support groups",
    titleTa: "ஆதரவு குழுக்கள்",
    descriptionEn: "A welcoming space for families to meet others who understand the condition.",
    descriptionTa: "இந்த நிலையைப் புரிந்துகொண்ட பிற குடும்பங்களைச் சந்திக்கும் அன்பான இடம்.",
    icon: "users",
  },
  {
    id: "education",
    slug: "education",
    titleEn: "Education support",
    titleTa: "கல்வி ஆதரவு",
    descriptionEn: "Information and referrals for students who need help continuing their education.",
    descriptionTa: "கல்வியைத் தொடர உதவி தேவைப்படும் மாணவர்களுக்கான தகவலும் வழிகாட்டலும்.",
    icon: "graduation-cap",
  },
  {
    id: "physiotherapy",
    slug: "physiotherapy",
    titleEn: "Physiotherapy support",
    titleTa: "இயன்முறை சிகிச்சை ஆதரவு",
    descriptionEn: "Encouragement toward physiotherapy and joint care as advised by clinicians.",
    descriptionTa: "மருத்துவர்கள் பரிந்துரைக்கும் இயன்முறை சிகிச்சை மற்றும் மூட்டு பராமரிப்பை ஊக்குவித்தல்.",
    icon: "accessibility",
  },
  {
    id: "community-welfare",
    slug: "community-welfare",
    titleEn: "Community welfare",
    titleTa: "சமூக நலன்",
    descriptionEn: "Local welfare activities organised with members and volunteers.",
    descriptionTa: "உறுப்பினர்கள் மற்றும் தன்னார்வலர்களுடன் நடைபெறும் உள்ளூர் நலச் செயல்பாடுகள்.",
    icon: "hand-heart",
  },
];

const fallbackMembershipTypes: MembershipType[] = [
  { id: "offline-person-with-hemophilia", nameEn: "Person with hemophilia", nameTa: "ஹீமோபிலியா உள்ளவர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-family-member", nameEn: "Family member", nameTa: "குடும்ப உறுப்பினர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-volunteer", nameEn: "Volunteer", nameTa: "தன்னார்வலர்", descriptionEn: null, descriptionTa: null },
  { id: "offline-well-wisher", nameEn: "Well-wisher", nameTa: "நலன் விரும்பி", descriptionEn: null, descriptionTa: null },
  { id: "offline-medical-professional", nameEn: "Medical professional", nameTa: "மருத்துவ நிபுணர்", descriptionEn: null, descriptionTa: null },
];

const serviceIcons: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulse,
  megaphone: MessageCircle,
  users: UsersRound,
  "graduation-cap": GraduationCap,
  accessibility: Accessibility,
  "hand-heart": HandHeart,
};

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
  const [language, setLanguage] = useState<Language>("ta");
  const [menuOpen, setMenuOpen] = useState(false);
  const [bootstrap, setBootstrap] = useState<PublicBootstrap | null>(null);
  const [membershipTypes, setMembershipTypes] = useState<MembershipType[]>(fallbackMembershipTypes);
  const [membershipOptionsLive, setMembershipOptionsLive] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
  const services = bootstrap?.services.length ? bootstrap.services : fallbackServices;
  const organizationName =
    language === "ta"
      ? settings?.orgNameTa || "ஹீமோபிலியா சங்கம் திண்டுக்கல்"
      : settings?.orgNameEn || "Hemophilia Society Dindigul";
  const heroTitle =
    (language === "ta" ? homeExtra?.heroTitleTa : homeExtra?.heroTitleEn) || t.heroTitle;
  const heroBody = (language === "ta" ? homeExtra?.heroTextTa : homeExtra?.heroTextEn) || t.heroBody;
  const mission =
    (language === "ta" ? homeExtra?.missionTa : homeExtra?.missionEn) ||
    (language === "ta"
      ? "திண்டுக்கல்லில் ஹீமோபிலியா உள்ளவர்கள் கண்ணியத்துடனும் பராமரிப்புடனும் சமூக ஆதரவுடனும் வாழ உதவுவது."
      : "To help people with hemophilia in Dindigul live with dignity, care, and community support.");
  const vision =
    (language === "ta" ? homeExtra?.visionTa : homeExtra?.visionEn) ||
    (language === "ta"
      ? "ஒவ்வொருவரும் சிகிச்சை, தகவல் மற்றும் வாய்ப்பை அடையும் ஒரு மாவட்டம்."
      : "A district where every person with hemophilia can reach treatment, information, and opportunity.");

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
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
          <a className="brand" href="#home" aria-label={organizationName}>
            <span className="brand-mark"><HeartPulse size={27} strokeWidth={2.2} /></span>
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
            <a href="#about" onClick={closeMenu}>{t.navAbout}</a>
            <a href="#services" onClick={closeMenu}>{t.navServices}</a>
            <a href="#updates" onClick={closeMenu}>{t.navStories}</a>
            <a href="#donate" onClick={closeMenu}>{t.navDonate}</a>
            <a href="#contact" onClick={closeMenu}>{t.navContact}</a>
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
            <a className="button button-small button-red" href="#membership" onClick={closeMenu}>
              {t.join} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main>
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
              <div className="hero-note">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{t.trustTitle}</span>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-ring art-ring-outer" />
              <div className="art-ring art-ring-inner" />
              <div className="art-heart"><HeartPulse size={112} strokeWidth={1.3} /></div>
              <div className="art-pill art-pill-one"><Heart size={17} fill="currentColor" /> Care</div>
              <div className="art-pill art-pill-two"><UsersRound size={17} /> Community</div>
              <div className="art-stat">
                <span className="stat-icon"><HeartHandshake size={23} /></span>
                <span><strong>Here for you</strong><small>Every step of the way</small></span>
              </div>
              <span className="art-spark art-spark-one">✳</span>
              <span className="art-spark art-spark-two">✳</span>
            </div>
          </div>
          <a className="hero-scroll" href="#about"><ArrowDown size={16} /> Scroll to explore</a>
        </section>

        <section className="intro-strip">
          <div className="container intro-strip-inner">
            <span className="intro-icon"><HeartHandshake size={24} /></span>
            <div>
              <h2>{t.trustTitle}</h2>
              <p>{t.trustBody}</p>
            </div>
            <a className="round-link" href="#about" aria-label={t.navAbout}><ArrowRight size={20} /></a>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="section-heading">
              <div className="eyebrow"><span />{t.aboutLabel}</div>
              <h2>{t.aboutTitle}</h2>
              <p>{homePage ? (language === "ta" ? homePage.bodyTa : homePage.bodyEn) : t.aboutBody}</p>
              <a className="text-link" href="#contact">{t.contactLabel}<ArrowRight size={17} /></a>
            </div>
            <div className="values-grid">
              <article className="value-card value-card-red">
                <span className="value-icon"><Heart size={21} /></span>
                <span className="value-kicker">01 / {t.mission}</span>
                <h3>{mission}</h3>
              </article>
              <article className="value-card value-card-blue">
                <span className="value-icon"><ShieldCheck size={21} /></span>
                <span className="value-kicker">02 / {t.vision}</span>
                <h3>{vision}</h3>
              </article>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span />{t.servicesLabel}</div>
                <h2>{t.servicesTitle}</h2>
              </div>
              <p className="section-intro">{t.servicesIntro}</p>
            </div>
            <div className="services-grid">
              {services.map((service, index) => {
                const Icon = serviceIcons[service.icon] || HeartPulse;
                const title = localize(service, language);
                const description = language === "ta" ? service.descriptionTa : service.descriptionEn;
                return (
                  <article className="service-card" key={service.id || service.slug}>
                    <div className="service-card-top">
                      <span className="service-icon"><Icon size={23} strokeWidth={1.8} /></span>
                      <span className="service-index">0{index + 1}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <a href="#contact" className="service-link" aria-label={`${title} — ${t.contactLabel}`}>
                      <ChevronRight size={19} />
                    </a>
                  </article>
                );
              })}
            </div>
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
              <div className="updates-column">
                <h3 className="list-heading"><CalendarDays size={18} /> {language === "ta" ? "நிகழ்வுகள்" : "Upcoming events"}</h3>
                {bootstrap?.events.length ? (
                  bootstrap.events.map((event) => (
                    <article className="update-card" key={event.id}>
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
          </div>
        </section>

        <section className="gallery-section">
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
                  <figure className="gallery-card" key={image.id}>
                    <img src={image.imageUrl} alt={localize(image, language)} loading="lazy" />
                    <figcaption>{localize(image, language)}<small>{language === "ta" ? image.category.nameTa : image.category.nameEn}</small></figcaption>
                  </figure>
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
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <a className="brand brand-footer" href="#home">
            <span className="brand-mark"><HeartPulse size={25} /></span>
            <span className="brand-copy"><strong>{organizationName}</strong><small>{t.footerTagline}</small></span>
          </a>
          <p>{t.trustBody}</p>
          <a className="footer-top" href="#home">{t.backToTop}<ArrowUpRight size={15} /></a>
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
  const [transactionReference, setTransactionReference] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [referenceSent, setReferenceSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [referenceBusy, setReferenceBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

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
      setTransactionReference("");
      setPaymentAmount("");
      setReferenceSent(false);
      formElement.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t.formError);
    } finally {
      setBusy(false);
    }
  }

  async function sendReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payment || !transactionReference.trim()) return;
    setError("");
    const amount = Number(paymentAmount);
    const amountPaise = Math.round(amount * 100);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000 || Math.abs(amount * 100 - amountPaise) > 0.000001) {
      setError(t.donationAmountError);
      return;
    }

    setReferenceBusy(true);
    try {
      await submitDonationUpiReference(payment.id, payment.accessToken, amountPaise, transactionReference.trim());
      setPayment((current) => current ? { ...current, amountPaise } : current);
      setReferenceSent(true);
    } catch (referenceError) {
      setError(referenceError instanceof Error ? referenceError.message : t.formError);
    } finally {
      setReferenceBusy(false);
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
          {referenceSent ? (
            <p className="donation-result success" role="status"><CheckCircle2 size={17} />{t.donationReferenceSuccess}</p>
          ) : (
            <form className="donation-reference-form" onSubmit={sendReference}>
              <label>{t.donationAmountPaid}
                <input type="number" inputMode="decimal" min="0.01" max="1000000" step="0.01" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} required />
              </label>
              <label>{t.donationReference}
                <input value={transactionReference} onChange={(event) => setTransactionReference(event.target.value)} minLength={4} maxLength={80} required />
              </label>
              {error && <p className="donation-result error" role="alert">{error}</p>}
              <button className="button button-red donation-submit" type="submit" disabled={referenceBusy}>
                {referenceBusy ? (language === "ta" ? "அனுப்புகிறது…" : "Sending…") : t.donationSubmitReference}
                {!referenceBusy && <ArrowRight size={17} />}
              </button>
            </form>
          )}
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
