"use client";
import { useLangStore } from "@/store/useStore";

export type Language = "ru" | "ro";

const dict = {
  ru: {
    // Brand
    brandTagline: "Маркетплейс ароматов",

    // Nav
    navCatalog: "Каталог",
    navRecommend: "AI‑подбор",
    navMessages: "Сообщения",
    navSell: "+ Продать",
    navLogin: "Войти",
    navRegister: "Регистрация",
    navProfile: "Профиль",
    navSettings: "Настройки",
    navLogout: "Выйти",
    searchPlaceholder: "Поиск ароматов, брендов…",

    // Home
    homeTitle: "Покупайте и продавайте ароматы",
    homeSubtitle: "Откройте для себя оригинальную парфюмерию от проверенных продавцов — флаконы, сплиты и деканты по честным ценам.",
    homeBrowse: "Открыть каталог",
    homeAiMatch: "✨ AI‑подбор аромата",
    homeSellYours: "Продать свой аромат",
    homeRecent: "Свежие объявления",
    homeAll: "Все объявления →",
    homeNoListings: "Пока нет объявлений. Станьте первым продавцом!",
    homeFeature1Title: "Безопасные сделки",
    homeFeature1Text: "Атомарные транзакции защищают покупателей и продавцов.",
    homeFeature2Title: "Проверенные продавцы",
    homeFeature2Text: "Рейтинги формируются из реальных отзывов покупателей.",
    homeFeature3Title: "AI‑подбор",
    homeFeature3Text: "Опишите желаемый аромат — и найдите свой идеальный парфюм.",

    // Auth
    authWelcomeBack: "С возвращением",
    authLoginSubtitle: "Войдите в свой аккаунт",
    authSignIn: "Войти",
    authNoAccount: "Нет аккаунта?",
    authToRegister: "Зарегистрироваться",
    authCreateAccount: "Создать аккаунт",
    authRegisterSubtitle: "Присоединяйтесь к парфюмерному сообществу",
    authHaveAccount: "Уже есть аккаунт?",
    authPassword: "Пароль",
    authUsername: "Имя пользователя",
    authUsernameHint: "Латинские буквы, цифры и подчёркивание. Минимум 3 символа.",
    authPasswordHint: "Минимум 8 символов",
    authConfirmPassword: "Подтвердите пароль",
    authLoginFailed: "Не удалось войти",
    authRegisterFailed: "Не удалось зарегистрироваться",

    // Catalog
    catalog: "Каталог",
    catalogResults: "Результаты по запросу",
    catalogEmpty: "Ничего не найдено. Попробуйте другие фильтры.",
    catalogEmptyWithQuery: "Ничего не найдено по запросу",
    catalogPrev: "← Назад",
    catalogNext: "Вперёд →",
    catalogPage: "Страница",
    catalogOf: "из",

    // Filters
    filterType: "Тип",
    filterAllTypes: "Все типы",
    filterConcentration: "Концентрация",
    filterAny: "Любая",
    filterPrice: "Цена, MDL",
    filterFrom: "От",
    filterTo: "До",
    filterVolume: "Остаток, мл",
    filterMin: "Мин.",
    filterMax: "Макс.",
    filterSort: "Сортировка",
    filterNewest: "Сначала новые",
    filterPriceAsc: "Цена ↑",
    filterPriceDesc: "Цена ↓",
    filterHasBox: "С оригинальной коробкой",
    filterReset: "Сбросить фильтры",

    // Listing types/statuses
    typeBottle: "Флакон",
    typeSplit: "Сплит",
    typeDecant: "Декант",
    statusActive: "Активно",
    statusReserved: "Зарезервировано",
    statusSold: "Продано",
    statusArchived: "В архиве",
    statusPending: "Ожидает",
    statusCompleted: "Завершено",
    statusCancelled: "Отменено",
    statusDisputed: "Спор",

    // Listing detail
    listingNotFound: "Объявление не найдено",
    listingRemainingOf: "Остаток",
    listingMl: "мл",
    listingBox: "Коробка",
    listingCap: "Колпачок",
    listingReceipt: "Чек",
    listingBatch: "Батч‑код",
    listingDescription: "Описание",
    listingBuyFor: "Купить за",
    listingUnavailable: "Недоступно",
    listingMessageSeller: "Написать продавцу",
    listingEdit: "Редактировать",
    listingReviews: "отзывов",

    // Listing form (new/edit)
    listingNew: "Новое объявление",
    listingFragrance: "Аромат",
    listingSearchFragrance: "Поиск аромата",
    listingSearchPlaceholder: "Введите бренд или название…",
    listingNothingFound: "Ничего не найдено",
    listingDetails: "Детали",
    listingTotalVolume: "Объём флакона, мл",
    listingRemaining: "Остаток, мл",
    listingPriceLabel: "Цена, MDL",
    listingBatchOpt: "Батч‑код (опционально)",
    listingDescOpt: "Описание (опционально)",
    listingDescPlaceholder: "Состояние, год покупки, важные детали…",
    listingPhotos: "Фотографии",
    listingPhotoNote: "До 10 фото, до 20 МБ каждое. Форматы: JPG, PNG, WebP.",
    listingUploading: "Загрузка фото…",
    listingPublish: "Опубликовать",
    listingCreateFailed: "Не удалось создать объявление",
    listingWithBox: "С коробкой",
    listingWithCap: "С колпачком",
    listingWithReceipt: "С чеком",
    listingBatchCodePlaceholder: "например, X7B43A",
    listingEditTitle: "Редактирование объявления",
    listingStatusLabel: "Статус",
    listingSave: "Сохранить",
    listingArchive: "В архив",
    listingArchiveConfirm: "Перенести объявление в архив? Покупатели не будут его видеть.",
    listingDeletePhotoConfirm: "Удалить это фото?",
    listingLoadFailed: "Не удалось загрузить объявление",
    listingSaveFailed: "Не удалось сохранить",

    // Profile
    profileMyListings: "Мои объявления",
    profileMyTransactions: "Сделки",
    profileNewListing: "+ Новое объявление",
    profileNoListings: "Объявлений пока нет",
    profileCreateFirst: "Создать первое объявление →",
    profileNoTransactions: "Сделок пока нет",
    profileBuyer: "Покупатель",
    profileSeller: "Продавец",

    // Settings
    settings: "Настройки",
    settingsDisplayName: "Отображаемое имя",
    settingsDisplayNameHint: "Показывается в ваших объявлениях",
    settingsCity: "Город",
    settingsAvatar: "URL аватара",
    settingsBio: "О себе",
    settingsBioPlaceholder: "Расскажите покупателям о себе…",
    settingsSave: "Сохранить",
    settingsSaved: "Сохранено",
    settingsSaveFailed: "Не удалось сохранить",
    settingsEmailVerification: "Подтверждение email",
    settingsEmailVerificationText: "Подтвердите email, чтобы публиковать объявления.",
    settingsResend: "Отправить письмо повторно",
    settingsSending: "Отправка…",
    settingsAlreadyVerified: "Email уже подтверждён",
    settingsEmailSent: "Письмо отправлено",
    settingsSendFailed: "Не удалось отправить",

    // Messages
    messagesTitle: "Сообщения",
    messagesEmpty: "Переписок пока нет",
    messagesEmptyHint: "Откройте объявления и напишите продавцам, чтобы начать общение.",
    messagesAbout: "По объявлению",
    messagesYou: "Вы: ",
    messagesAllConv: "← Все переписки",
    messagesEmptyThread: "Сообщений пока нет. Поздоровайтесь!",
    messagesPlaceholder: "Введите сообщение…",
    messagesSend: "Отправить",

    // Transactions
    txTitle: "Сделка",
    txNotFound: "Сделка не найдена",
    txBack: "← Назад в профиль",
    txListing: "Объявление",
    txMarkCompleted: "Подтвердить получение",
    txCancel: "Отменить",
    txLeaveReview: "Оставить отзыв",
    txReviewPlaceholder: "Поделитесь впечатлениями (опционально)",
    txSubmitReview: "Опубликовать отзыв",
    txReviewSubmitted: "✓ Отзыв опубликован",

    // Users (public profile)
    userNotFound: "Пользователь не найден",
    userListings: "Объявления",
    userReviewsTab: "Отзывы",
    userNoListings: "Нет активных объявлений",
    userNoReviews: "Отзывов пока нет",
    userActiveListings: "активных объявлений",
    userVerified: "✓ Проверенный",
    userMessage: "Написать",

    // Recommend
    recommendTitle: "AI‑подбор аромата",
    recommendSubtitle: "Опишите, какой аромат вам нужен — и AI найдёт подходящие варианты.",
    recommendPlaceholder: "Например: что‑то свежее и цитрусовое для лета, с лёгкой ноткой перца. Стойкое, но ненавязчивое.",
    recommendButton: "Подобрать",
    recommendShort: "Опишите аромат хотя бы 10 символами",
    recommendFailed: "Не удалось получить подбор",
    recommendResults: "Рекомендации",
    recommendByAi: "Подобрано AI",
    recommendNoMatches: "Совпадений не найдено. Попробуйте другое описание.",

    // Verify email
    verifyChecking: "Проверяем…",
    verifyMissingToken: "Отсутствует токен подтверждения",
    verifySuccess: "Email подтверждён",
    verifyFailed: "Не удалось подтвердить",
    verifyFailedDefault: "Не удалось подтвердить email",
    verifyToProfile: "В профиль →",
    verifyRequestNew: "Запросить новую ссылку →",

    // Fragrance page
    fragHome: "Главная",
    fragNotFound: "Аромат не найден",
    fragTop: "Верхние ноты",
    fragMiddle: "Ноты сердца",
    fragBase: "Базовые ноты",
    fragActiveListings: "Активные объявления",
    fragNoListings: "По этому аромату пока нет активных объявлений.",
    fragSimilar: "Похожие ароматы",
    fragNotesFromFragrantica: "Пирамида нот по версии Fragrantica",
    fragNotesPending: "Получаем пирамиду нот…",

    // Footer
    footerCatalog: "Каталог",
    footerSell: "Продать",
    footerAi: "AI‑подбор",

    // Home — enriched
    homeSearchBig: "Поиск аромата, бренда или продавца",
    homeTrending: "Популярные ароматы",
    homeTrendingSub: "Чаще всего размещают сейчас",
    homeCategories: "Категории",
    homeCatBottles: "Остатки во флаконе",
    homeCatBottlesSub: "Бутылки от прошлых владельцев",
    homeCatSplits: "Сплиты",
    homeCatSplitsSub: "Делим один флакон на несколько",
    homeCatDecants: "Отливанты",
    homeCatDecantsSub: "Маленькие пробники",
    homeCatNew: "Новые поступления",
    homeCatNewSub: "Последние объявления",
    homeOffers: "предложений",
    homeOffer: "предложение",
    homeOffersFew: "предложения",
    homeAiHelperTitle: "AI‑помощник",
    homeAiHelperSub: "Опиши настроение или назови любимый аромат — получи подборку похожих.",
    homeAiTryNow: "Попробовать",
    homeTopSellers: "Проверенные продавцы",
    homeTopSellersSub: "С реальными отзывами и десятками сделок",
    homeNoTopSellers: "Пока нет продавцов с отзывами.",
    homeStatsSellers: "продавцов",
    homeStatsSellersOne: "продавец",
    homeStatsSellersFew: "продавца",
    homeStatsDeals: "завершённых сделок",
    homeStatsDealsOne: "завершённая сделка",
    homeStatsDealsFew: "завершённые сделки",
    homeStatsPositive: "положительных отзывов",

    // Top utility bar
    topBrands: "Бренды",
    topSellers: "Продавцы",
    topCatalog: "Каталог",
    topForum: "Форум",
    topFaq: "FAQ",
    topContacts: "Контакты",
    eventsLabel: "События",
    eventFair: "🎟 Ярмарка ароматов · 25 июня",
    eventDiscount: "🔥 −30% на Byredo до конца месяца",
    eventNew: "✨ Новые поступления Tom Ford",

    // Big search
    bigSearchPlaceholder: "Поиск аромата, бренда или продавца…",
    bigSearchAi: "Подобрать с AI",
    bigSearchGo: "Найти",

    // Hero categories (4 big)
    heroCatSplits: "СПЛИТЫ",
    heroCatBottles: "ОСТАТКИ",
    heroCatDecants: "ОТЛИВАНТЫ",
    heroCatSluda: "СЛЮДА",

    // Category page titles & subs
    catSplitsTitle: "Сплиты",
    catSplitsSub: "Доли больших флаконов",
    catBottlesTitle: "Остатки во флаконе",
    catBottlesSub: "Бутылки от прошлых владельцев",
    catDecantsTitle: "Отливанты",
    catDecantsSub: "Маленькие переливы и пробы",
    catSludaTitle: "Слюда",
    catSludaSub: "Пробники, тест‑полоски, мини",

    // Extended filters
    filterTotalVolume: "Объём флакона, мл",
    filterFillPct: "Заполнено, %",
    filterSeller: "Продавец",
    filterSellerPlaceholder: "Имя или ник продавца",
    filterBrand: "Бренд",
    filterBrandPlaceholder: "Название бренда",
    filterYear: "Год выпуска аромата",
    filterWithReceipt: "С чеком",
    filterAcquisitionSource: "Источник (опционально)",
    filterDecantVolume: "Объём отливанта, мл",

    // Placeholder pages
    pageSoon: "Скоро",
    pageSoonDesc: "Эта страница в разработке. Скоро здесь будет много интересного.",
    forumDesc: "Обсуждение ароматов, обмен опытом, советы знатоков.",
    faqDesc: "Ответы на самые частые вопросы о площадке.",
    contactsDesc: "Связь с поддержкой и сотрудничество.",
    sellersTitle: "Все продавцы",
    sellersSub: "С рейтингами и подтверждёнными сделками",
    brandsTitle: "Бренды",
    brandsSub: "Все ароматы по брендам",

    // Fragrance category badges (3rd badge)
    catSplit: "Сплит",
    catBottle: "Остаток во флаконе",
    catNewMica: "Новый в слюде",
    catDecant: "Отливант",
    catRarity: "Редкость",
    catDiscontinued: "Снятость",
    catNone: "Без категории",
    listingCategoryLabel: "Категория",

    // Reputation (20-point) & purchases
    sellerReputation: "Репутация",
    sellerReputationOf: "из 20",
    sellerPurchases: "покупок",
    sellerPurchase: "покупка",
    sellerPurchasesFew: "покупки",

    // Split participation
    splitParticipantsTitle: "Участники сплита",
    splitNoParticipants: "Пока никто не вступил. Будь первым!",
    splitClaimed: "Занято",
    splitAvailable: "Доступно",
    splitYouJoined: "Вы участвуете",
    splitFrozen: "Заявка заморожена. Свяжитесь с продавцом, чтобы разморозить.",
    splitContactSeller: "Написать продавцу",
    splitJoinTitle: "Вступить в сплит",
    splitMlLabel: "Сколько мл вы берёте",
    splitMlPlaceholder: "например, 10",
    splitOwnAtomizer: "У меня есть свой атомайзер",
    splitJoinButton: "Вступить в сплит",
    splitWithdraw: "Отозвать заявку",
    splitWithdrawConfirm: "Точно отозвать заявку?",
    splitJoinFailed: "Не удалось вступить",
    splitNotEnough: "Недостаточно объёма",
    splitYouHaveAtomizer: "Со своим атомайзером",
    splitNoAtomizer: "Без атомайзера",
    splitUnfreeze: "Разморозить",
    splitStatusFrozen: "Заморожено",
    splitStatusActive: "Активна",
    splitYourShare: "Ваша доля",
    splitNeedLogin: "Войдите, чтобы вступить в сплит",
    splitClaimBottle: "Занять флакон",
    splitClaimMode: "Я хочу занять флакон целиком",
    splitClaimMinHint: "Минимум 30% от общего объёма",
    splitClaimMinError: "Для занятия флакона нужно минимум {min} мл (30% от {total} мл)",
    splitBottleKeeper: "Держатель флакона",
    splitBottleAlreadyClaimed: "Флакон уже занят другим участником",
    splitBottleClaimedBy: "Флакон занял",

    // Favorites
    favoritesTitle: "Избранное",
    favoritesEmpty: "Пока ничего в избранном",
    favoritesEmptyHint: "Жмите на сердечко на странице объявления, чтобы добавить.",
    favoritesAdd: "В избранное",
    favoritesRemove: "Убрать из избранного",
    favoritesLoginRequired: "Войдите, чтобы добавлять в избранное",
    navFavorites: "Избранное",

    // Fragrantica preload button
    preloadNotes: "Подгрузить ноты с Fragrantica",
    preloadNotesPending: "Запросили — ноты появятся через минуту",
    preloadNotesReady: "✓ Ноты загружены",
    preloadNotesFailed: "Не удалось получить ноты",
    preloadSelectFirst: "Сначала выберите аромат",

    // Listing — enriched
    listingPerMl: "за мл",
    listingProduced: "Произведено",
    listingBatchCode: "Батч‑код",
    sellerSales: "продаж",
    sellerSale: "продажа",
    sellerSalesFew: "продажи",
    sellerVerified: "Верифицирован",
    sellerOnSite: "На сайте",
    sellerYears: "г.",
    sellerYearsRu1: "год",
    sellerYearsRu24: "года",
    sellerYearsRu: "лет",
    sellerMonths: "мес.",
    sellerToday: "сегодня",
    sellerActiveListings: "активных",
    relatedSameFragrance: "Другие предложения этого аромата",
    relatedBySeller: "Другие объявления продавца",
    relatedSimilar: "Похожие ароматы",
    addToFavorites: "В избранное",
  },
  ro: {
    // Brand
    brandTagline: "Marketplace de parfumuri",

    // Nav
    navCatalog: "Catalog",
    navRecommend: "Sugestii AI",
    navMessages: "Mesaje",
    navSell: "+ Vinde",
    navLogin: "Autentificare",
    navRegister: "Înregistrare",
    navProfile: "Profil",
    navSettings: "Setări",
    navLogout: "Ieșire",
    searchPlaceholder: "Caută parfumuri, branduri…",

    // Home
    homeTitle: "Cumpără și vinde parfumuri",
    homeSubtitle: "Descoperă parfumuri originale de la vânzători verificați — flacoane, split-uri și decanturi la prețuri corecte.",
    homeBrowse: "Vezi catalogul",
    homeAiMatch: "✨ Sugestii AI",
    homeSellYours: "Vinde parfumul tău",
    homeRecent: "Anunțuri recente",
    homeAll: "Toate anunțurile →",
    homeNoListings: "Încă nu există anunțuri. Fii primul vânzător!",
    homeFeature1Title: "Tranzacții sigure",
    homeFeature1Text: "Tranzacțiile atomice protejează cumpărătorii și vânzătorii.",
    homeFeature2Title: "Vânzători verificați",
    homeFeature2Text: "Reputația se construiește din recenzii reale.",
    homeFeature3Title: "Sugestii AI",
    homeFeature3Text: "Descrie aroma dorită — și găsește parfumul perfect.",

    // Auth
    authWelcomeBack: "Bine ai revenit",
    authLoginSubtitle: "Conectează-te în contul tău",
    authSignIn: "Conectare",
    authNoAccount: "Nu ai cont?",
    authToRegister: "Înregistrează-te",
    authCreateAccount: "Creează cont",
    authRegisterSubtitle: "Alătură-te comunității parfumurilor",
    authHaveAccount: "Ai deja cont?",
    authPassword: "Parolă",
    authUsername: "Nume utilizator",
    authUsernameHint: "Litere latine, cifre și liniuță de jos. Minim 3 caractere.",
    authPasswordHint: "Minim 8 caractere",
    authConfirmPassword: "Confirmă parola",
    authLoginFailed: "Autentificarea a eșuat",
    authRegisterFailed: "Înregistrarea a eșuat",

    // Catalog
    catalog: "Catalog",
    catalogResults: "Rezultate pentru",
    catalogEmpty: "Nu s-a găsit nimic. Încearcă alte filtre.",
    catalogEmptyWithQuery: "Nu s-a găsit nimic pentru",
    catalogPrev: "← Înapoi",
    catalogNext: "Înainte →",
    catalogPage: "Pagina",
    catalogOf: "din",

    // Filters
    filterType: "Tip",
    filterAllTypes: "Toate tipurile",
    filterConcentration: "Concentrație",
    filterAny: "Oricare",
    filterPrice: "Preț, MDL",
    filterFrom: "De la",
    filterTo: "Până la",
    filterVolume: "Rest, ml",
    filterMin: "Min.",
    filterMax: "Max.",
    filterSort: "Sortare",
    filterNewest: "Cele mai noi",
    filterPriceAsc: "Preț ↑",
    filterPriceDesc: "Preț ↓",
    filterHasBox: "Cu cutie originală",
    filterReset: "Resetează filtrele",

    // Listing types/statuses
    typeBottle: "Flacon",
    typeSplit: "Split",
    typeDecant: "Decant",
    statusActive: "Activ",
    statusReserved: "Rezervat",
    statusSold: "Vândut",
    statusArchived: "Arhivat",
    statusPending: "În așteptare",
    statusCompleted: "Finalizat",
    statusCancelled: "Anulat",
    statusDisputed: "În dispută",

    // Listing detail
    listingNotFound: "Anunțul nu a fost găsit",
    listingRemainingOf: "Rest",
    listingMl: "ml",
    listingBox: "Cutie",
    listingCap: "Capac",
    listingReceipt: "Bon",
    listingBatch: "Cod batch",
    listingDescription: "Descriere",
    listingBuyFor: "Cumpără cu",
    listingUnavailable: "Indisponibil",
    listingMessageSeller: "Scrie vânzătorului",
    listingEdit: "Editează",
    listingReviews: "recenzii",

    // Listing form (new/edit)
    listingNew: "Anunț nou",
    listingFragrance: "Parfum",
    listingSearchFragrance: "Caută parfum",
    listingSearchPlaceholder: "Introdu brandul sau denumirea…",
    listingNothingFound: "Nu s-a găsit nimic",
    listingDetails: "Detalii",
    listingTotalVolume: "Volum flacon, ml",
    listingRemaining: "Rest, ml",
    listingPriceLabel: "Preț, MDL",
    listingBatchOpt: "Cod batch (opțional)",
    listingDescOpt: "Descriere (opțional)",
    listingDescPlaceholder: "Stare, anul cumpărării, detalii importante…",
    listingPhotos: "Fotografii",
    listingPhotoNote: "Până la 10 foto, max 20 MB fiecare. Formate: JPG, PNG, WebP.",
    listingUploading: "Se încarcă fotografiile…",
    listingPublish: "Publică",
    listingCreateFailed: "Nu s-a putut crea anunțul",
    listingWithBox: "Cu cutie",
    listingWithCap: "Cu capac",
    listingWithReceipt: "Cu bon",
    listingBatchCodePlaceholder: "ex. X7B43A",
    listingEditTitle: "Editare anunț",
    listingStatusLabel: "Status",
    listingSave: "Salvează",
    listingArchive: "În arhivă",
    listingArchiveConfirm: "Muți anunțul în arhivă? Cumpărătorii nu îl vor mai vedea.",
    listingDeletePhotoConfirm: "Ștergi această fotografie?",
    listingLoadFailed: "Nu s-a putut încărca anunțul",
    listingSaveFailed: "Nu s-a putut salva",

    // Profile
    profileMyListings: "Anunțurile mele",
    profileMyTransactions: "Tranzacții",
    profileNewListing: "+ Anunț nou",
    profileNoListings: "Încă nu există anunțuri",
    profileCreateFirst: "Creează primul anunț →",
    profileNoTransactions: "Încă nu există tranzacții",
    profileBuyer: "Cumpărător",
    profileSeller: "Vânzător",

    // Settings
    settings: "Setări",
    settingsDisplayName: "Nume afișat",
    settingsDisplayNameHint: "Apare în anunțurile tale",
    settingsCity: "Oraș",
    settingsAvatar: "URL avatar",
    settingsBio: "Despre tine",
    settingsBioPlaceholder: "Spune-le cumpărătorilor despre tine…",
    settingsSave: "Salvează",
    settingsSaved: "Salvat",
    settingsSaveFailed: "Nu s-a putut salva",
    settingsEmailVerification: "Confirmare email",
    settingsEmailVerificationText: "Confirmă adresa de email pentru a publica anunțuri.",
    settingsResend: "Retrimite emailul",
    settingsSending: "Se trimite…",
    settingsAlreadyVerified: "Emailul este deja confirmat",
    settingsEmailSent: "Email trimis",
    settingsSendFailed: "Nu s-a putut trimite",

    // Messages
    messagesTitle: "Mesaje",
    messagesEmpty: "Încă nu există conversații",
    messagesEmptyHint: "Deschide anunțurile și scrie vânzătorilor pentru a începe.",
    messagesAbout: "Despre anunțul",
    messagesYou: "Tu: ",
    messagesAllConv: "← Toate conversațiile",
    messagesEmptyThread: "Încă nu există mesaje. Salută!",
    messagesPlaceholder: "Scrie un mesaj…",
    messagesSend: "Trimite",

    // Transactions
    txTitle: "Tranzacție",
    txNotFound: "Tranzacția nu a fost găsită",
    txBack: "← Înapoi la profil",
    txListing: "Anunț",
    txMarkCompleted: "Confirmă primirea",
    txCancel: "Anulează",
    txLeaveReview: "Lasă o recenzie",
    txReviewPlaceholder: "Împărtășește experiența ta (opțional)",
    txSubmitReview: "Publică recenzia",
    txReviewSubmitted: "✓ Recenzie publicată",

    // Users
    userNotFound: "Utilizatorul nu a fost găsit",
    userListings: "Anunțuri",
    userReviewsTab: "Recenzii",
    userNoListings: "Nu există anunțuri active",
    userNoReviews: "Încă nu există recenzii",
    userActiveListings: "anunțuri active",
    userVerified: "✓ Verificat",
    userMessage: "Scrie",

    // Recommend
    recommendTitle: "Sugestii AI",
    recommendSubtitle: "Descrie parfumul dorit — AI va găsi opțiuni potrivite.",
    recommendPlaceholder: "Ex.: ceva proaspăt și citric pentru vară, cu o notă ușoară de piper. De lungă durată, dar nu copleșitor.",
    recommendButton: "Sugerează",
    recommendShort: "Descrie parfumul cu cel puțin 10 caractere",
    recommendFailed: "Nu s-au putut obține sugestii",
    recommendResults: "Recomandări",
    recommendByAi: "Sugerat de AI",
    recommendNoMatches: "Nu s-au găsit potriviri. Încearcă altă descriere.",

    // Verify email
    verifyChecking: "Se verifică…",
    verifyMissingToken: "Lipsește tokenul de confirmare",
    verifySuccess: "Email confirmat",
    verifyFailed: "Confirmarea a eșuat",
    verifyFailedDefault: "Nu s-a putut confirma emailul",
    verifyToProfile: "Spre profil →",
    verifyRequestNew: "Solicită un nou link →",

    // Fragrance
    fragHome: "Acasă",
    fragNotFound: "Parfumul nu a fost găsit",
    fragTop: "Note de vârf",
    fragMiddle: "Note de inimă",
    fragBase: "Note de bază",
    fragActiveListings: "Anunțuri active",
    fragNoListings: "Încă nu există anunțuri active pentru acest parfum.",
    fragSimilar: "Parfumuri similare",
    fragNotesFromFragrantica: "Piramida notelor de la Fragrantica",
    fragNotesPending: "Se obține piramida notelor…",

    // Footer
    footerCatalog: "Catalog",
    footerSell: "Vinde",
    footerAi: "Sugestii AI",

    // Home — enriched
    homeSearchBig: "Caută parfum, brand sau vânzător",
    homeTrending: "Parfumuri populare",
    homeTrendingSub: "Cele mai listate acum",
    homeCategories: "Categorii",
    homeCatBottles: "Resturi în flacon",
    homeCatBottlesSub: "Flacoane de la foști proprietari",
    homeCatSplits: "Split-uri",
    homeCatSplitsSub: "Împărțim un flacon între mai multe persoane",
    homeCatDecants: "Decanturi",
    homeCatDecantsSub: "Mostre mici",
    homeCatNew: "Recent adăugate",
    homeCatNewSub: "Cele mai noi anunțuri",
    homeOffers: "oferte",
    homeOffer: "ofertă",
    homeOffersFew: "oferte",
    homeAiHelperTitle: "Asistent AI",
    homeAiHelperSub: "Descrie dispoziția sau numește parfumul preferat — primește o selecție similară.",
    homeAiTryNow: "Încearcă",
    homeTopSellers: "Vânzători verificați",
    homeTopSellersSub: "Cu recenzii reale și zeci de tranzacții",
    homeNoTopSellers: "Încă nu există vânzători cu recenzii.",
    homeStatsSellers: "vânzători",
    homeStatsSellersOne: "vânzător",
    homeStatsSellersFew: "vânzători",
    homeStatsDeals: "tranzacții finalizate",
    homeStatsDealsOne: "tranzacție finalizată",
    homeStatsDealsFew: "tranzacții finalizate",
    homeStatsPositive: "recenzii pozitive",

    // Top utility bar
    topBrands: "Branduri",
    topSellers: "Vânzători",
    topCatalog: "Catalog",
    topForum: "Forum",
    topFaq: "FAQ",
    topContacts: "Contacte",
    eventsLabel: "Evenimente",
    eventFair: "🎟 Târg de parfumuri · 25 iunie",
    eventDiscount: "🔥 −30% la Byredo până la sfârșitul lunii",
    eventNew: "✨ Sosiri noi Tom Ford",

    // Big search
    bigSearchPlaceholder: "Caută parfum, brand sau vânzător…",
    bigSearchAi: "Sugerează cu AI",
    bigSearchGo: "Caută",

    // Hero categories (4 big)
    heroCatSplits: "SPLIT-URI",
    heroCatBottles: "RESTURI",
    heroCatDecants: "DECANTURI",
    heroCatSluda: "MICĂ",

    // Category page titles & subs
    catSplitsTitle: "Split-uri",
    catSplitsSub: "Cote din flacoane mari",
    catBottlesTitle: "Resturi în flacon",
    catBottlesSub: "Flacoane de la foști proprietari",
    catDecantsTitle: "Decanturi",
    catDecantsSub: "Transvazări mici și mostre",
    catSludaTitle: "Mică",
    catSludaSub: "Mostre, benzi de testare, mini",

    // Extended filters
    filterTotalVolume: "Volum flacon, ml",
    filterFillPct: "Umplut, %",
    filterSeller: "Vânzător",
    filterSellerPlaceholder: "Nume sau pseudonim",
    filterBrand: "Brand",
    filterBrandPlaceholder: "Nume brand",
    filterYear: "Anul lansării",
    filterWithReceipt: "Cu bon",
    filterAcquisitionSource: "Sursă (opțional)",
    filterDecantVolume: "Volum decant, ml",

    // Placeholder pages
    pageSoon: "În curând",
    pageSoonDesc: "Această pagină este în dezvoltare. În curând vor fi multe lucruri interesante aici.",
    forumDesc: "Discuții despre parfumuri, schimb de experiență, sfaturi de la cunoscători.",
    faqDesc: "Răspunsuri la cele mai frecvente întrebări despre platformă.",
    contactsDesc: "Contactați suportul și partenerii noștri.",
    sellersTitle: "Toți vânzătorii",
    sellersSub: "Cu evaluări și tranzacții confirmate",
    brandsTitle: "Branduri",
    brandsSub: "Toate parfumurile după brand",

    // Fragrance category badges (3rd badge)
    catSplit: "Split",
    catBottle: "Rest în flacon",
    catNewMica: "Nou în mică",
    catDecant: "Decant",
    catRarity: "Raritate",
    catDiscontinued: "Discontinuat",
    catNone: "Fără categorie",
    listingCategoryLabel: "Categorie",

    // Reputation (20-point) & purchases
    sellerReputation: "Reputație",
    sellerReputationOf: "din 20",
    sellerPurchases: "achiziții",
    sellerPurchase: "achiziție",
    sellerPurchasesFew: "achiziții",

    // Split participation
    splitParticipantsTitle: "Participanți la split",
    splitNoParticipants: "Încă nimeni nu s-a alăturat. Fii primul!",
    splitClaimed: "Rezervat",
    splitAvailable: "Disponibil",
    splitYouJoined: "Tu participi",
    splitFrozen: "Cererea este înghețată. Contactează vânzătorul pentru a o dezgheța.",
    splitContactSeller: "Scrie vânzătorului",
    splitJoinTitle: "Alătură-te split-ului",
    splitMlLabel: "Câți ml vei lua",
    splitMlPlaceholder: "ex. 10",
    splitOwnAtomizer: "Am atomizorul meu",
    splitJoinButton: "Alătură-te split-ului",
    splitWithdraw: "Retrage cererea",
    splitWithdrawConfirm: "Sigur retragi cererea?",
    splitJoinFailed: "Nu te-ai putut alătura",
    splitNotEnough: "Volum insuficient",
    splitYouHaveAtomizer: "Cu atomizor propriu",
    splitNoAtomizer: "Fără atomizor",
    splitUnfreeze: "Dezgheață",
    splitStatusFrozen: "Înghețată",
    splitStatusActive: "Activă",
    splitYourShare: "Cota ta",
    splitNeedLogin: "Conectează-te pentru a te alătura",
    splitClaimBottle: "Rezervă flaconul",
    splitClaimMode: "Vreau să rezerv flaconul întreg",
    splitClaimMinHint: "Minim 30% din volumul total",
    splitClaimMinError: "Pentru rezervarea flaconului e nevoie de minim {min} ml (30% din {total} ml)",
    splitBottleKeeper: "Custodele flaconului",
    splitBottleAlreadyClaimed: "Flaconul este deja rezervat de alt participant",
    splitBottleClaimedBy: "Flaconul a fost rezervat de",

    // Favorites
    favoritesTitle: "Favorite",
    favoritesEmpty: "Încă nu există favorite",
    favoritesEmptyHint: "Apasă pe inimă pe pagina anunțului pentru a adăuga.",
    favoritesAdd: "La favorite",
    favoritesRemove: "Elimină din favorite",
    favoritesLoginRequired: "Conectează-te pentru a adăuga la favorite",
    navFavorites: "Favorite",

    // Fragrantica preload button
    preloadNotes: "Încarcă notele de la Fragrantica",
    preloadNotesPending: "Cerere trimisă — notele apar într-un minut",
    preloadNotesReady: "✓ Notele au fost încărcate",
    preloadNotesFailed: "Nu s-au putut obține notele",
    preloadSelectFirst: "Selectează mai întâi un parfum",

    // Listing — enriched
    listingPerMl: "pe ml",
    listingProduced: "Produs",
    listingBatchCode: "Cod batch",
    sellerSales: "vânzări",
    sellerSale: "vânzare",
    sellerSalesFew: "vânzări",
    sellerVerified: "Verificat",
    sellerOnSite: "Pe site",
    sellerYears: "ani",
    sellerYearsRu1: "an",
    sellerYearsRu24: "ani",
    sellerYearsRu: "ani",
    sellerMonths: "luni",
    sellerToday: "azi",
    sellerActiveListings: "active",
    relatedSameFragrance: "Alte oferte pentru acest parfum",
    relatedBySeller: "Alte anunțuri ale vânzătorului",
    relatedSimilar: "Parfumuri similare",
    addToFavorites: "La favorite",
  },
} as const;

export type TKey = keyof typeof dict.ru;

export function useT() {
  const lang = useLangStore((s) => s.lang);
  return (key: TKey): string => dict[lang][key] ?? dict.ru[key] ?? key;
}

export function useLang() {
  return useLangStore((s) => s.lang);
}

export function formatPrice(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  return num.toLocaleString("ru-MD", { maximumFractionDigits: 2 }) + " MDL";
}

export function formatDate(d: Date | string, lang: Language, opts?: Intl.DateTimeFormatOptions): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString(lang === "ro" ? "ro-MD" : "ru-MD", opts);
}

export function formatTime(d: Date | string, lang: Language): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleTimeString(lang === "ro" ? "ro-MD" : "ru-MD", { hour: "2-digit", minute: "2-digit" });
}

export function formatDateTime(d: Date | string, lang: Language): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString(lang === "ro" ? "ro-MD" : "ru-MD");
}

export function formatPricePerMl(price: number | string, volumeMl: number): string | null {
  const p = typeof price === "string" ? Number(price) : price;
  if (!volumeMl || volumeMl <= 0 || !Number.isFinite(p)) return null;
  const perMl = p / volumeMl;
  const rounded = perMl >= 10 ? Math.round(perMl) : Number(perMl.toFixed(1));
  return rounded.toLocaleString("ru-MD", { maximumFractionDigits: 1 }) + " MDL";
}

export function memberSince(createdAt: string | Date, lang: Language): string {
  const created = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  const now = new Date();
  const months = (now.getFullYear() - created.getFullYear()) * 12 + (now.getMonth() - created.getMonth());
  const dict_ = lang === "ro" ? dict.ro : dict.ru;
  if (months < 1) return dict_.sellerToday;
  if (months < 12) return `${months} ${dict_.sellerMonths}`;
  const years = Math.floor(months / 12);
  if (lang === "ro") return `${years} ${dict_.sellerYears}`;
  // Russian pluralization
  const mod10 = years % 10;
  const mod100 = years % 100;
  let label: string;
  if (mod10 === 1 && mod100 !== 11) label = dict.ru.sellerYearsRu1;
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) label = dict.ru.sellerYearsRu24;
  else label = dict.ru.sellerYearsRu;
  return `${years} ${label}`;
}

export function pluralizeOffers(n: number, lang: Language): string {
  const d = lang === "ro" ? dict.ro : dict.ru;
  if (lang === "ro") {
    if (n === 1) return d.homeOffer;
    return d.homeOffers;
  }
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.homeOffer;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.homeOffersFew;
  return d.homeOffers;
}

export function pluralizeSellers(n: number, lang: Language): string {
  const d = lang === "ro" ? dict.ro : dict.ru;
  if (lang === "ro") return n === 1 ? d.homeStatsSellersOne : d.homeStatsSellers;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.homeStatsSellersOne;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.homeStatsSellersFew;
  return d.homeStatsSellers;
}

export function pluralizeDeals(n: number, lang: Language): string {
  const d = lang === "ro" ? dict.ro : dict.ru;
  if (lang === "ro") return n === 1 ? d.homeStatsDealsOne : d.homeStatsDeals;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.homeStatsDealsOne;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.homeStatsDealsFew;
  return d.homeStatsDeals;
}

export function pluralizeSales(n: number, lang: Language): string {
  const d = lang === "ro" ? dict.ro : dict.ru;
  if (lang === "ro") return n === 1 ? d.sellerSale : d.sellerSales;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.sellerSale;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.sellerSalesFew;
  return d.sellerSales;
}

export function pluralizePurchases(n: number, lang: Language): string {
  const d = lang === "ro" ? dict.ro : dict.ru;
  if (lang === "ro") return n === 1 ? d.sellerPurchase : d.sellerPurchases;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.sellerPurchase;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.sellerPurchasesFew;
  return d.sellerPurchases;
}

// Reputation on 20-point scale from a 5-star rating
export function rating5to20(rating5: number): number {
  return Math.round(rating5 * 4 * 10) / 10;
}
