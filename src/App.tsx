import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Accessibility,
  ArrowDown,
  ArrowLeft,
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
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  UsersRound,
  X,
  type LucideIcon,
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
  type Service,
} from "./api";

type Language = "en" | "ta";

const copy = {
  en: {
    topNote: "A community of care in Dindigul",
    navAbout: "About us",
    navHome: "Home",
    navServices: "Our Services",
    navGallery: "Gallery",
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

const fullAboutContent = `ABOUT US

HEMOPHILIA SOCIETY DINDIGUL (HSD)

Empowering Lives. Promoting Hope. Building a Better Future.

Who We Are

Hemophilia Society Dindigul (HSD) is a registered non-profit organization committed to improving the quality of life of people living with Hemophilia and other bleeding disorders.

For many years, individuals affected by Hemophilia in Dindigul district faced significant challenges in accessing timely and appropriate medical treatment. Many were forced to travel hundreds of kilometres to neighbouring districts for treatment, often experiencing severe pain, physical difficulties and financial hardships. Delays in receiving essential medical care, particularly during emergencies, posed serious risks to their health and well-being.

Recognizing these challenges and understanding the urgent need for local support, a Hemophilia Support Group was established in 2019 under the leadership of Mr. A.KAVIYARASAN, B.Sc., with a vision to ensure that no person affected by Hemophilia should be left without proper medical guidance and support.

With continued dedication and collective efforts, the group was officially registered under the Government of Tamil Nadu in 2023 and evolved into Hemophilia Society Dindigul (HSD).

Today, the Society continues to work towards ensuring timely medical assistance, creating awareness, promoting education and empowering individuals affected by Hemophilia to lead healthier, more independent and dignified lives.

Our Mission

To ensure that every individual affected by Hemophilia has access to timely medical care, proper guidance and necessary support.

We strive to promote awareness, support educational opportunities, facilitate emergency medical assistance and create an inclusive environment where individuals can pursue their goals without being limited by their condition.

Our Vision

To build a society where Hemophilia is never a barrier to education, employment, healthcare or personal development.

We envision a future where every person affected by Hemophilia enjoys equal opportunities, access to quality healthcare, social acceptance and the confidence to live an independent and dignified life.

Our Objectives

• To promote awareness about Hemophilia and other bleeding disorders.
• To facilitate timely access to appropriate medical treatment.
• To support patients and their families through guidance and awareness programmes.
• To encourage education and provide scholarship assistance to deserving students.
• To coordinate emergency medical and financial assistance whenever possible.
• To advocate for better healthcare facilities and uninterrupted availability of essential clotting factor medicines.
• To promote social inclusion, equal opportunities and self-confidence among affected individuals.

Our Activities & Services

1. Medical Guidance & Support

Facilitating access to appropriate medical facilities, treatment guidance and support during medical emergencies.

2. Monthly Awareness Meetings

Conducting regular meetings to educate members about Hemophilia, treatment options, preventive care and healthcare developments.

3. Educational Support & Scholarships

Encouraging students affected by Hemophilia through scholarships and educational assistance to help them continue their studies without interruption.

4. Emergency Medical Assistance

Coordinating support for urgent medical needs and unexpected healthcare expenses to help patients and their families during difficult times.

5. Family & Community Support

Strengthening the support network among patients and families through counselling guidance, awareness and community participation.

Our Journey

• 2019 – The Beginning

  A Hemophilia Support Group was established under the leadership of Mr. A.KAVIYARASAN, B.Sc., to address the healthcare challenges faced by people with Hemophilia in Dindigul district.

• 2023 – Official Registration

  The organization was officially registered under the Government of Tamil Nadu as Hemophilia Society Dindigul.

• Continuous Community Service

  Regular awareness programmes, educational assistance, medical guidance and various welfare initiatives have been carried out for the benefit of members.

• Today – A Stronger Support Network

  With 70 members, the Society continues its mission of improving healthcare access, promoting awareness and creating better opportunities for people affected by Hemophilia.

Our Leadership – Committee Members

The Society's activities and initiatives are guided by a dedicated team committed to the welfare and empowerment of people affected by Hemophilia.

• Mr. A.Kaviyarasan
• Mrs. G.Parameswari
• Mr. M.Pravin Selva Prabhu
• Mr. P.Ayyanar
• Mr. M.James John Paul
• Mr. T.Praveen
• Mr. R.Karthikeyan
• Dr. T.Kasiviswanathan, Hematologist

Our Strength

2019
Year of Establishment

2023
Year of Official Registration

70+
Registered Members

Ongoing
Community Welfare Initiatives

Join Hands With Us

We believe that Hemophilia should never define a person's future or limit their dreams.

With timely treatment, proper guidance, educational opportunities and community support, individuals affected by Hemophilia can lead fulfilling, confident and independent lives.

Hemophilia Society Dindigul remains committed to making this vision a reality through collective efforts, compassion and dedicated community service.

We invite individuals, healthcare professionals, institutions, philanthropists, corporate organizations and well-wishers to join hands with us in this mission.

Together, we can make a difference. Together, we can build a better future.

HEMOPHILIA SOCIETY DINDIGUL

Care. Support. Empowerment.

Every Life Matters. Every Effort Counts.`;

const aboutMajorHeadings = new Set([
  "ABOUT US",
  "HEMOPHILIA SOCIETY DINDIGUL (HSD)",
  "Empowering Lives. Promoting Hope. Building a Better Future.",
  "Who We Are",
  "Our Mission",
  "Our Vision",
  "Our Objectives",
  "Our Activities & Services",
  "Our Journey",
  "Our Leadership – Committee Members",
  "Our Strength",
  "Join Hands With Us",
  "HEMOPHILIA SOCIETY DINDIGUL",
  "Care. Support. Empowerment.",
  "Every Life Matters. Every Effort Counts.",
]);

const aboutSectionContent = (() => {
  const sections: { title: string; lines: string[] }[] = [];
  let current: { title: string; lines: string[] } | null = null;

  for (const line of fullAboutContent.split("\n").map((item) => item.trim()).filter(Boolean)) {
    if (line === "ABOUT US" || line === "HEMOPHILIA SOCIETY DINDIGUL (HSD)" || line === "Empowering Lives. Promoting Hope. Building a Better Future.") continue;
    if (aboutMajorHeadings.has(line)) {
      current = { title: line, lines: [] };
      sections.push(current);
    } else if (current) {
      current.lines.push(line);
    }
  }

  return sections;
})();

const aboutSectionContentTa = [
  { title: "நாங்கள் யார்", lines: [
    "ஹீமோபிலியா மற்றும் பிற இரத்தப்போக்கு குறைபாடுகளுடன் வாழும் மக்களின் வாழ்க்கைத் தரத்தை மேம்படுத்த அர்ப்பணிக்கப்பட்ட பதிவு செய்யப்பட்ட இலாப நோக்கமற்ற அமைப்பு ஹீமோபிலியா சொசைட்டி திண்டுக்கல் (HSD).",
    "திண்டுக்கல் மாவட்டத்தில் ஹீமோபிலியா உள்ளவர்கள் சரியான நேரத்தில் சிகிச்சை பெறுவதற்குப் பல ஆண்டுகள் சிரமப்பட்டனர். சிகிச்சைக்காக அண்டை மாவட்டங்களுக்கு நீண்ட தூரம் பயணிக்க வேண்டியதால் வலி, உடல் சிரமம் மற்றும் பொருளாதாரச் சுமைகளை எதிர்கொண்டனர். அவசர சிகிச்சை தாமதமானதும் உடல்நல ஆபத்தை ஏற்படுத்தியது.",
    "இந்தத் தேவையை உணர்ந்து, திரு. A.கவியரசன், B.Sc. தலைமையில் 2019-ஆம் ஆண்டு உள்ளூர் ஆதரவுக் குழு தொடங்கப்பட்டது. யாரும் சரியான மருத்துவ வழிகாட்டுதல் மற்றும் ஆதரவின்றி இருக்கக் கூடாது என்பதே அதன் நோக்கம்.",
    "குழுவின் தொடர்ச்சியான முயற்சியால், 2023-ஆம் ஆண்டு தமிழ்நாடு அரசின் கீழ் அமைப்பு பதிவு செய்யப்பட்டு ஹீமோபிலியா சொசைட்டி திண்டுக்கல் (HSD) ஆனது.",
    "இன்று, சரியான நேரத்தில் மருத்துவ உதவி, விழிப்புணர்வு, கல்வி ஆதரவு ஆகியவற்றை வழங்கி, ஹீமோபிலியா உள்ளவர்கள் ஆரோக்கியமாகவும் தன்னம்பிக்கையுடனும் கண்ணியமாகவும் வாழச் சங்கம் உழைக்கிறது.",
  ] },
  { title: "எங்கள் நோக்கம்", lines: [
    "ஹீமோபிலியா உள்ள ஒவ்வொருவருக்கும் உரிய நேரத்தில் மருத்துவ சிகிச்சை, சரியான வழிகாட்டுதல் மற்றும் தேவையான ஆதரவு கிடைப்பதை உறுதி செய்தல்.",
    "விழிப்புணர்வை வளர்த்தல், கல்வி வாய்ப்புகளுக்கு ஆதரவு அளித்தல், அவசர மருத்துவ உதவியை ஒருங்கிணைத்தல், ஒவ்வொருவரும் தங்கள் இலக்குகளை அடையக்கூடிய அனைவரையும் உள்ளடக்கிய சூழலை உருவாக்குதல் ஆகியவை எங்கள் முயற்சிகள்.",
  ] },
  { title: "எங்கள் தொலைநோக்கு", lines: [
    "ஹீமோபிலியா என்பது கல்வி, வேலைவாய்ப்பு, மருத்துவம் அல்லது தனிநபர் வளர்ச்சிக்குத் தடையாக இல்லாத சமூகத்தை உருவாக்குதல்.",
    "ஹீமோபிலியா உள்ள அனைவருக்கும் சம வாய்ப்பு, தரமான மருத்துவம், சமூக அங்கீகாரம் கிடைத்து, சுதந்திரமாகவும் கண்ணியமாகவும் வாழும் நம்பிக்கை உருவாகும் எதிர்காலத்தை நோக்கமாகக் கொண்டுள்ளோம்.",
  ] },
  { title: "எங்கள் இலக்குகள்", lines: [
    "• ஹீமோபிலியா மற்றும் பிற இரத்தப்போக்கு குறைபாடுகள் குறித்த விழிப்புணர்வை ஏற்படுத்துதல்.",
    "• உரிய மருத்துவ சிகிச்சையை சரியான நேரத்தில் பெற உதவுதல்.",
    "• வழிகாட்டுதல் மற்றும் விழிப்புணர்வு நிகழ்ச்சிகள் மூலம் நோயாளிகளுக்கும் குடும்பங்களுக்கும் துணைநிற்றல்.",
    "• கல்வியை ஊக்குவித்து, தகுதியான மாணவர்களுக்கு கல்வி உதவித்தொகை வழங்குதல்.",
    "• அவசர மருத்துவ மற்றும் நிதி உதவியை இயன்றவரை ஒருங்கிணைத்தல்.",
    "• மேம்பட்ட மருத்துவ வசதிகள் மற்றும் உறைதல் காரணி மருந்துகள் தடையின்றி கிடைக்க வலியுறுத்துதல்.",
    "• சமூக உள்ளடக்கம், சம வாய்ப்பு மற்றும் தன்னம்பிக்கையை ஊக்குவித்தல்.",
  ] },
  { title: "எங்கள் செயல்பாடுகள் மற்றும் சேவைகள்", lines: [
    "1. மருத்துவ வழிகாட்டுதல் மற்றும் ஆதரவு",
    "உரிய மருத்துவ வசதிகளை அணுகவும், சிகிச்சை குறித்த வழிகாட்டுதலைப் பெறவும், அவசர நேரங்களில் உதவியைப் பெறவும் ஒருங்கிணைக்கிறோம்.",
    "2. மாதாந்திர விழிப்புணர்வுக் கூட்டங்கள்",
    "ஹீமோபிலியா, சிகிச்சை முறைகள், தடுப்பு பராமரிப்பு மற்றும் மருத்துவ முன்னேற்றங்கள் குறித்து உறுப்பினர்களுக்கு விளக்கக் கூட்டங்கள் நடத்துகிறோம்.",
    "3. கல்வி உதவி மற்றும் உதவித்தொகை",
    "ஹீமோபிலியா உள்ள மாணவர்கள் தடையின்றிப் படிப்பைத் தொடர கல்வி உதவியும் ஊக்கமும் வழங்குகிறோம்.",
    "4. அவசர மருத்துவ உதவி",
    "அவசர மருத்துவத் தேவைகள் மற்றும் எதிர்பாராத சிகிச்சைச் செலவுகளின்போது நோயாளிகளுக்கும் குடும்பங்களுக்கும் ஆதரவை ஒருங்கிணைக்கிறோம்.",
    "5. குடும்ப மற்றும் சமூக ஆதரவு",
    "ஆலோசனை, விழிப்புணர்வு மற்றும் சமூகப் பங்கேற்பு மூலம் நோயாளிகள் மற்றும் குடும்பங்களுக்கிடையிலான ஆதரவு வலையமைப்பை வலுப்படுத்துகிறோம்.",
  ] },
  { title: "எங்கள் பயணம்", lines: [
    "• 2019 – தொடக்கம்",
    "திண்டுக்கல் மாவட்டத்தில் ஹீமோபிலியா உள்ளவர்கள் எதிர்கொண்ட மருத்துவச் சவால்களுக்குத் தீர்வு காண, திரு. A.கவியரசன், B.Sc. தலைமையில் ஆதரவுக் குழு தொடங்கப்பட்டது.",
    "• 2023 – அதிகாரப்பூர்வப் பதிவு",
    "தமிழ்நாடு அரசின் கீழ் ஹீமோபிலியா சொசைட்டி திண்டுக்கல் என்ற பெயரில் அமைப்பு பதிவு செய்யப்பட்டது.",
    "• தொடரும் சமூகப் பணி",
    "உறுப்பினர்களுக்காக விழிப்புணர்வு நிகழ்ச்சிகள், கல்வி உதவி, மருத்துவ வழிகாட்டுதல் மற்றும் நலத்திட்டங்கள் தொடர்ந்து நடத்தப்படுகின்றன.",
    "• இன்று – வலுவான ஆதரவு வலையமைப்பு",
    "70 உறுப்பினர்களுடன், மருத்துவ அணுகலை மேம்படுத்தவும் விழிப்புணர்வை வளர்க்கவும் புதிய வாய்ப்புகளை உருவாக்கவும் சங்கம் தொடர்ந்து செயல்படுகிறது.",
  ] },
  { title: "எங்கள் நிர்வாகக் குழு", lines: [
    "ஹீமோபிலியா உள்ளவர்களின் நலன் மற்றும் முன்னேற்றத்திற்காக அர்ப்பணிப்புடன் செயல்படும் குழு, சங்கத்தின் முயற்சிகளுக்கு வழிகாட்டுகிறது.",
    "• திரு. A.கவியரசன்", "• திருமதி G.பரமேஸ்வரி", "• திரு. M.பிரவீன் செல்வ பிரபு", "• திரு. P.அய்யனார்", "• திரு. M.ஜேம்ஸ் ஜான் பால்", "• திரு. T.பிரவீன்", "• திரு. R.கார்த்திகேயன்", "• டாக்டர் T.காசிவிஸ்வநாதன், இரத்தவியல் நிபுணர்",
  ] },
  { title: "எங்கள் பலம்", lines: [
    "2019 – தொடங்கிய ஆண்டு", "2023 – அதிகாரப்பூர்வமாகப் பதிவு செய்யப்பட்ட ஆண்டு", "70+ – பதிவு செய்த உறுப்பினர்கள்", "தொடர்ந்து – சமூக நலப் பணிகள்",
  ] },
  { title: "எங்களுடன் இணையுங்கள்", lines: [
    "ஹீமோபிலியா ஒருவரின் எதிர்காலத்தையோ கனவுகளையோ தீர்மானிக்கக் கூடாது என்று நம்புகிறோம்.",
    "சரியான நேர சிகிச்சை, வழிகாட்டுதல், கல்வி வாய்ப்புகள் மற்றும் சமூக ஆதரவுடன் ஹீமோபிலியா உள்ளவர்கள் நிறைவான, தன்னம்பிக்கையான, சுதந்திரமான வாழ்க்கையை வாழ முடியும்.",
    "இந்த இலக்கை கூட்டு முயற்சி, அக்கறை மற்றும் அர்ப்பணிப்பான சமூகப் பணியின் மூலம் நனவாக்க ஹீமோபிலியா சொசைட்டி திண்டுக்கல் தொடர்ந்து செயல்படுகிறது.",
    "தனிநபர்கள், மருத்துவப் பணியாளர்கள், நிறுவனங்கள், நன்கொடையாளர்கள், வணிக அமைப்புகள் மற்றும் நலன் விரும்பிகள் இந்தப் பணியில் எங்களுடன் இணைய அன்புடன் அழைக்கிறோம்.",
    "ஒன்றிணைந்து மாற்றத்தை உருவாக்கி, சிறந்த எதிர்காலத்தைக் கட்டியெழுப்புவோம்.",
  ] },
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
  const [bootstrap, setBootstrap] = useState<PublicBootstrap | null>(null);
  const [galleryPreview, setGalleryPreview] = useState<GalleryImage | null>(null);
  const galleryCloseRef = useRef<HTMLButtonElement>(null);
  const [membershipTypes, setMembershipTypes] = useState<MembershipType[]>(fallbackMembershipTypes);
  const [membershipOptionsLive, setMembershipOptionsLive] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const t = copy[language];
  const isAboutRoute = window.location.pathname === "/about";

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
  const services = bootstrap?.services.length ? bootstrap.services : fallbackServices;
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
  const heroEventImage = bootstrap?.events.find((event) => event.imageUrl) || null;
  const heroPhotoUrl = heroGalleryImage?.imageUrl || heroEventImage?.imageUrl || null;
  const heroPhotoAlt = heroGalleryImage
    ? localize(heroGalleryImage, language)
    : heroEventImage
      ? language === "ta" ? heroEventImage.titleTa : heroEventImage.titleEn
      : "";
  const aboutGalleryImage = bootstrap?.gallery.find((image) => image.id !== heroGalleryImage?.id)
    || heroGalleryImage;
  const aboutPhotoUrl = aboutGalleryImage?.imageUrl || heroPhotoUrl || "/hsd-logo-source.jpg";
  const aboutPhotoAlt = aboutGalleryImage
    ? localize(aboutGalleryImage, language)
    : heroPhotoAlt || (language === "ta"
      ? "ஹீமோபிலியா சங்கம் திண்டுக்கல் குழந்தை மற்றும் குடும்ப ஆதரவை குறிக்கும் சின்னம்"
      : "Hemophilia Society Dindigul logo representing a child and family support");
  const heroTitle =
    (language === "ta" ? homeExtra?.heroTitleTa : homeExtra?.heroTitleEn) || t.heroTitle;
  const heroBody = (language === "ta" ? homeExtra?.heroTextTa : homeExtra?.heroTextEn) || t.heroBody;

  const closeMenu = () => setMenuOpen(false);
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
            <a href="/about" onClick={closeMenu}>{t.navAbout}</a>
            <a href={sectionHref("services")} onClick={closeMenu}>{t.navServices}</a>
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

      <main className={isAboutRoute ? "is-about-route" : undefined}>
        {isAboutRoute ? (
          <section className="section about-section" id="about">
            <div className="container about-full">
              <a className="button button-light about-back-button" href="/">
                <ArrowLeft size={16} aria-hidden="true" />
                {t.backToHome}
              </a>
              <article className="about-content about-card-layout">
                <aside className="about-feature-card">
                  <div className="about-feature-kicker"><HeartHandshake size={16} /> {t.aboutLabel}</div>
                  <h2 className="about-feature-org">HEMOPHILIA SOCIETY DINDIGUL (HSD)</h2>
                  <h1>{language === "ta" ? <>வாழ்வை மேம்படுத்துவோம்,<br />நம்பிக்கையை வளர்ப்போம்.</> : <>Empowering Lives,<br />Promoting Hope.</>}</h1>
                  <p>{language === "ta" ? "இரத்தப்போக்கு குறைபாடுகளால் பாதிக்கப்பட்டவர்கள் சிகிச்சை, ஆதரவு மற்றும் சிறந்த எதிர்காலத்தைப் பெற ஹீமோபிலியா சொசைட்டி திண்டுக்கல் துணைநிற்கிறது." : "Hemophilia Society Dindigul works to ensure people affected by bleeding disorders can access care, support and a brighter future."}</p>
                  <div className="about-feature-footer"><span>{language === "ta" ? "அக்கறை. ஆதரவு. முன்னேற்றம்." : "Care. Support. Empowerment."}</span><span>{language === "ta" ? "ஒவ்வொரு உயிரும் முக்கியம்." : "Every life matters."}</span></div>
                </aside>
                <div className="about-card-grid">
                  {aboutSectionContent.map((englishSection, index) => {
                    const section = language === "ta" ? aboutSectionContentTa[index] : englishSection;
                    const Icon = [UsersRound, HeartPulse, ShieldCheck, CheckCircle2, HandHeart, BookOpen, CalendarDays, UsersRound, HeartHandshake, ArrowRight][index % 10];
                    const preview = section?.lines[0] || "Learn more about our work and community.";
                    if (!section) return null;
                    return (
                      <section className="about-info-card" key={section.title}>
                        <span className="about-info-icon"><Icon size={19} strokeWidth={1.8} /></span>
                        <h2>{section.title}</h2>
                        <p className="about-card-preview">{preview}</p>
                        <details className="about-card-details">
                          <summary><span>{language === "ta" ? "மேலும் வாசிக்க" : "READ MORE"}</span><ArrowRight size={16} aria-hidden="true" /></summary>
                          <div className="about-card-detail-copy">
                            {section.lines.map((line, lineIndex) =>
                              /^\d+\.\s/.test(line) ? <h3 key={lineIndex}>{line}</h3> :
                                (line.startsWith("\u2022") || line.startsWith("\u00e2\u20ac\u00a2")) ? <p className="about-card-bullet" key={lineIndex}>{line}</p> :
                                  <p key={lineIndex}>{line}</p>,
                            )}
                          </div>
                        </details>
                      </section>
                    );
                  })}
                </div>
              </article>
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
          <a className="hero-scroll" href="/about"><ArrowDown size={16} /> Scroll to explore</a>
        </section>

        <section className="intro-strip">
          <div className="container intro-strip-inner">
            <span className="intro-icon"><HeartHandshake size={24} /></span>
            <div>
              <h2>{t.trustTitle}</h2>
              <p>{t.trustBody}</p>
            </div>
            <a className="round-link" href="/about" aria-label={t.navAbout}><ArrowRight size={20} /></a>
          </div>
        </section>

        <section className="section about-home-section" id="about-home">
          <div className="container about-home-grid">
            <div className="about-home-art">
              {aboutPhotoUrl ? (
                <img className="about-home-photo" src={aboutPhotoUrl} alt={aboutPhotoAlt} loading="lazy" />
              ) : (
                <>
                  <span className="about-orbit about-orbit-one" />
                  <span className="about-orbit about-orbit-two" />
                  <span className="about-home-emblem"><HeartHandshake size={58} strokeWidth={1.4} /></span>
                </>
              )}
              <span className="about-home-caption">{language === "ta" ? "ஒன்றாக வலிமை" : "Stronger, together"}</span>
            </div>
            <div className="about-home-copy">
              <div className="eyebrow"><span />{t.aboutLabel}</div>
              <h2>{t.aboutTitle}</h2>
              <p>{t.aboutBody}</p>
              <div className="about-values-grid">
                <article><h3>{t.mission}</h3><p>{t.missionBody}</p></article>
                <article><h3>{t.vision}</h3><p>{t.visionBody}</p></article>
              </div>
              <a className="text-link" href="/about">{t.navAbout}<ArrowRight size={16} aria-hidden="true" /></a>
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
              <a href="/about">{t.navAbout}</a>
              <a href={sectionHref("services")}>{t.navServices}</a>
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
