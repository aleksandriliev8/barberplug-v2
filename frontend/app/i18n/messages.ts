import type { Locale } from "./locales";
import type { SectionId } from "./sections";

/**
 * Fixed UI wording (navigation, buttons, labels). Some entries (home headline/subline, page
 * leads, story) are also the default wording of Editable Texts: the Owner can replace them
 * (see content/editable-texts.ts). TODO-CONTENT marks wording that needs the shop's real text.
 */
type Messages = {
  siteName: string;
  skipToContent: string;
  bookNow: string;
  opensInNewTab: string;
  openMenu: string;
  closeMenu: string;
  mainNav: string;
  switchLanguage: string;
  languageName: Record<Locale, string>;
  sections: Record<SectionId, string>;
  home: { headline: string; subline: string; learnMore: string };
  /** Search results and share previews. TODO-CONTENT: descriptions need the shop's real wording. */
  seo: {
    homeTitle: (city: string) => string;
    /** About 150 characters each: what Google shows under the result. */
    descriptions: Record<"home" | SectionId, string>;
    ogImageAlt: string;
  };
  pages: Record<SectionId, { lead: string }>;
  footer: {
    address: string;
    hours: string;
    phone: string;
    followUs: string;
    rights: string;
  };
  homeBlocks: {
    galleryTitle: string;
    seeGallery: string;
    visitTitle: string;
    seeLocation: string;
    bookTitle: string;
    bookBody: string;
  };
  location: { addressTitle: string; openInMaps: string };
  contact: {
    callUs: string;
    formTitle: string;
    name: string;
    email: string;
    phone: string;
    optional: string;
    message: string;
    privacy: string;
    send: string;
    sending: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
    errors: Record<"required" | "invalid" | "too_long", string>;
    tooMany: string;
    failed: string;
  };
  /** Default wording of the Learn More story (an Editable Text). Paragraphs are separated by a blank line. */
  story: { title: string; body: string };
  openingHours: {
    title: string;
    loading: string;
    error: string;
    retry: string;
    /** In a table row: "Closed". */
    closed: string;
    /** Inside the footer summary: "Sun closed". */
    closedShort: string;
    specialDays: string;
    /** Monday first. */
    dayShort: string[];
    dayLong: string[];
  };
  notFound: { title: string; body: string; backHome: string };
  gallery: {
    loading: string;
    empty: string;
    error: string;
    retry: string;
    viewer: string;
    openPhoto: (position: number) => string;
    close: string;
    previous: string;
    next: string;
    counter: (position: number, total: number) => string;
    /** Alt text when a photo has no caption (MASTER.md). */
    altFallback: string;
  };
  error: { title: string; body: string };
};

const en: Messages = {
  siteName: "BarberPlug",
  skipToContent: "Skip to content",
  bookNow: "Book now",
  opensInNewTab: "(opens in a new tab)",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  mainNav: "Main",
  switchLanguage: "Language",
  languageName: { bg: "Български", en: "English" },
  sections: {
    learnMore: "Learn more",
    shop: "Shop",
    gallery: "Gallery",
    location: "Location",
    help: "Help",
  },
  home: {
    headline: "Sharp cuts. No compromise.", // TODO-CONTENT
    subline: "Classic and modern haircuts and beard work.", // TODO-CONTENT
    learnMore: "Learn more",
  },
  seo: {
    homeTitle: (city) => `BarberPlug – barbershop in ${city}`,
    descriptions: {
      home: "BarberPlug is a barbershop for classic and modern haircuts, skin fades and beard trims. Book your appointment online in a minute.",
      learnMore: "Meet BarberPlug: the story of the shop, the barbers behind the chair and the care that goes into every haircut and beard trim.",
      shop: "Grooming products from BarberPlug are coming soon. Until then, book a haircut or beard trim online and ask us what we use.",
      gallery: "See recent haircuts, skin fades and beard work from BarberPlug. Real photos from the shop, updated by our barbers.",
      location: "Find BarberPlug: address, directions in Google Maps and opening hours, including holidays and other special days.",
      help: "Questions for BarberPlug? Call us or send a message through the form, and we will reply by email as soon as we can.",
    },
    ogImageAlt: "BarberPlug barbershop",
  },
  pages: {
    learnMore: { lead: "The story of the shop and the people behind the chair." }, // TODO-CONTENT
    shop: { lead: "Grooming products are coming soon." },
    gallery: { lead: "Recent work from the shop." },
    location: { lead: "Where to find us and when we are open." },
    help: { lead: "Questions? Send us a message." },
  },
  footer: {
    address: "Address",
    hours: "Opening hours",
    phone: "Phone",
    followUs: "Follow us",
    rights: "All rights reserved.",
  },
  gallery: {
    loading: "Loading photos…",
    empty: "Photos are coming soon.",
    error: "The gallery could not be loaded.",
    retry: "Try again",
    viewer: "Photo viewer",
    openPhoto: (position) => `Open photo ${position}`,
    close: "Close",
    previous: "Previous photo",
    next: "Next photo",
    counter: (position, total) => `${position} of ${total}`,
    altFallback: "Haircut by BarberPlug",
  },
  homeBlocks: {
    galleryTitle: "Recent work",
    seeGallery: "See the gallery",
    visitTitle: "Visit us",
    seeLocation: "Directions and opening hours",
    bookTitle: "Ready for a fresh cut?",
    bookBody: "Pick a time that suits you and book online in a minute.",
  },
  location: { addressTitle: "Address", openInMaps: "Open in Google Maps" },
  contact: {
    callUs: "Prefer to talk? Call us:",
    formTitle: "Send a message",
    name: "Name",
    email: "Email",
    phone: "Phone",
    optional: "optional",
    message: "Message",
    privacy: "We use your details only to reply to you.",
    send: "Send message",
    sending: "Sending…",
    sentTitle: "Thank you!",
    sentBody: "Your message has been sent. We will reply as soon as we can.",
    sendAnother: "Send another message",
    errors: {
      required: "Please fill this in.",
      invalid: "Please check this.",
      too_long: "This is too long.",
    },
    tooMany: "Too many messages from your connection. Please try again later or call us.",
    failed: "The message could not be sent. Please try again or call us.",
  },
  story: {
    title: "Our story", // TODO-CONTENT
    body:
      "BarberPlug started with one chair and a simple idea: every cut should be done properly, without rushing.\n\n" +
      "Today the team works with the same care, whether it is a classic cut, a skin fade or a beard trim.", // TODO-CONTENT
  },
  openingHours: {
    title: "Opening hours",
    loading: "Loading opening hours…",
    error: "The opening hours could not be loaded.",
    retry: "Try again",
    closed: "Closed",
    closedShort: "closed",
    specialDays: "Special days",
    dayShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    dayLong: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },
  notFound: {
    title: "Page not found",
    body: "The page you are looking for does not exist or has moved.",
    backHome: "Back to home",
  },
  error: {
    title: "Something went wrong",
    body: "Please refresh the page or try again later.",
  },
};

const bg: Messages = {
  siteName: "BarberPlug",
  skipToContent: "Към съдържанието",
  bookNow: "Запази час",
  opensInNewTab: "(отваря се в нов раздел)",
  openMenu: "Отвори менюто",
  closeMenu: "Затвори менюто",
  mainNav: "Основна навигация",
  switchLanguage: "Език",
  languageName: { bg: "Български", en: "English" },
  sections: {
    learnMore: "За нас",
    shop: "Магазин",
    gallery: "Галерия",
    location: "Локация",
    help: "Помощ",
  },
  home: {
    headline: "Прецизно подстригване. Без компромиси.", // TODO-CONTENT
    subline: "Класически и модерни прически и оформяне на брада.", // TODO-CONTENT
    learnMore: "Научи повече",
  },
  seo: {
    homeTitle: (city) => `BarberPlug – бръснарница в ${city}`,
    descriptions: {
      home: "BarberPlug е бръснарница за класически и модерни прически, фейд и оформяне на брада. Запазете час онлайн за минута.",
      learnMore: "Запознайте се с BarberPlug: историята на бръснарницата, бръснарите зад стола и грижата за всяко подстригване.",
      shop: "Продуктите за грижа от BarberPlug идват скоро. Дотогава запазете час за подстригване или брада и ни попитайте какво ползваме.",
      gallery: "Вижте последната ни работа: прически, фейд и оформяне на брада. Истински снимки от бръснарницата BarberPlug.",
      location: "Как да намерите BarberPlug: адрес, упътване в Google Maps и работно време, включително празници и специални дни.",
      help: "Въпрос към BarberPlug? Обадете ни се или ни пишете през формата и ще ви отговорим по имейл възможно най-скоро.",
    },
    ogImageAlt: "Бръснарница BarberPlug",
  },
  pages: {
    learnMore: { lead: "Историята на бръснарницата и хората зад стола." }, // TODO-CONTENT
    shop: { lead: "Продуктите за грижа идват скоро." },
    gallery: { lead: "Последната ни работа." },
    location: { lead: "Къде да ни намерите и кога работим." },
    help: { lead: "Имате въпрос? Пишете ни." },
  },
  footer: {
    address: "Адрес",
    hours: "Работно време",
    phone: "Телефон",
    followUs: "Последвайте ни",
    rights: "Всички права запазени.",
  },
  gallery: {
    loading: "Зареждане на снимките…",
    empty: "Снимките идват скоро.",
    error: "Галерията не можа да се зареди.",
    retry: "Опитай отново",
    viewer: "Преглед на снимки",
    openPhoto: (position) => `Отвори снимка ${position}`,
    close: "Затвори",
    previous: "Предишна снимка",
    next: "Следваща снимка",
    counter: (position, total) => `${position} от ${total}`,
    altFallback: "Подстригване в BarberPlug",
  },
  homeBlocks: {
    galleryTitle: "Последна работа",
    seeGallery: "Разгледай галерията",
    visitTitle: "Посетете ни",
    seeLocation: "Как да стигнете и работно време",
    bookTitle: "Време за ново подстригване?",
    bookBody: "Изберете удобен час и запазете онлайн за минута.",
  },
  location: { addressTitle: "Адрес", openInMaps: "Отвори в Google Maps" },
  contact: {
    callUs: "Предпочитате да говорим? Обадете се:",
    formTitle: "Изпратете съобщение",
    name: "Име",
    email: "Имейл",
    phone: "Телефон",
    optional: "по желание",
    message: "Съобщение",
    privacy: "Използваме данните ви само за да ви отговорим.",
    send: "Изпрати съобщението",
    sending: "Изпращане…",
    sentTitle: "Благодарим!",
    sentBody: "Съобщението ви е изпратено. Ще отговорим възможно най-скоро.",
    sendAnother: "Изпрати ново съобщение",
    errors: {
      required: "Моля, попълнете това поле.",
      invalid: "Моля, проверете това поле.",
      too_long: "Текстът е твърде дълъг.",
    },
    tooMany: "Твърде много съобщения от вашата връзка. Опитайте по-късно или ни се обадете.",
    failed: "Съобщението не можа да се изпрати. Опитайте отново или ни се обадете.",
  },
  story: {
    title: "Нашата история", // TODO-CONTENT
    body:
      "BarberPlug започна с един стол и една проста идея: всяко подстригване да е направено както трябва, без бързане.\n\n" +
      "Днес екипът работи със същото внимание – независимо дали е класическа прическа, фейд или оформяне на брада.", // TODO-CONTENT
  },
  openingHours: {
    title: "Работно време",
    loading: "Зареждане на работното време…",
    error: "Работното време не можа да се зареди.",
    retry: "Опитай отново",
    closed: "Почивен ден",
    closedShort: "почивен ден",
    specialDays: "Специални дни",
    dayShort: ["Пон", "Вт", "Ср", "Чет", "Пет", "Съб", "Нед"],
    dayLong: ["Понеделник", "Вторник", "Сряда", "Четвъртък", "Петък", "Събота", "Неделя"],
  },
  notFound: {
    title: "Страницата не е намерена",
    body: "Страницата, която търсите, не съществува или е преместена.",
    backHome: "Към началната страница",
  },
  error: {
    title: "Нещо се обърка",
    body: "Презаредете страницата или опитайте отново по-късно.",
  },
};

export const MESSAGES: Record<Locale, Messages> = { bg, en };
