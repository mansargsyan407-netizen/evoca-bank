// searchPages.js
export const searchPages = [
  // Հիմնական
  { title: 'Անհատ', path: '/individual', keywords: ['individual', 'personal', 'վարկեր'] },
  { title: 'Բիզնես', path: '/business', keywords: ['business', 'բիզնես'] },
  { title: 'Ակնթարթային վճարումներ', path: '/payments-evoca', keywords: ['payments', 'վճարում', 'платежи'] },
  { title: 'Մեր մասին', path: '/about', keywords: ['about', 'bank', 'о нас'] },
  { title: 'Նորություններ', path: '/news', keywords: ['news', 'новости'] },
  { title: 'Բլոգ', path: '/blog', keywords: ['blog', 'блог'] },
  { title: 'Կարիերա', path: '/careers', keywords: ['career', 'job', 'vacancy', 'աշխատանք'] },
  { title: 'Հասցեներ', path: '/addresses', keywords: ['address', 'branch', 'atm', 'map', 'մասնաճյուղ', 'բանկոմատ'] },
  { title: 'Գործընկերներ', path: '/partners', keywords: ['partners', 'գործընկեր'] },
  { title: 'Տոկոսադրույքներ', path: '/rates', keywords: ['rates', 'exchange', 'փոխարժեք', 'курс'] },
  { title: 'Սակագներ', path: '/fees', keywords: ['fees', 'tariffs', 'սակագին'] },
  { title: 'Կարծիքներ', path: '/reviews', keywords: ['reviews', 'կարծիք'] },

  // Վարկեր (անհատ)
  { title: 'Սպառողական վարկ', path: '/loans/1', keywords: ['loan', 'վարկ', 'кредит', 'consumer'] },
  { title: 'Ավտովարկ', path: '/loans/2', keywords: ['car', 'auto', 'ավտո', 'авто'] },
  { title: 'Անշարժ գույքով ապահովված վարկ', path: '/loans/3', keywords: ['property', 'անշարժ', 'գույք'] },
  { title: 'Evoca Power', path: '/loans/4', keywords: ['power'] },
  { title: 'Ոսկով ապահովված վարկ', path: '/loans/5', keywords: ['gold', 'ոսկի'] },
  { title: 'POS վարկ', path: '/loans/6', keywords: ['pos'] },
  { title: 'Քարտային վարկ', path: '/loans/7', keywords: ['card loan'] },
  { title: 'Հիփոթեք', path: '/loans/8', keywords: ['mortgage', 'հիփոթեք', 'ипотека'] },
  { title: 'Ակցիոն վարկ', path: '/loans/9', keywords: ['action', 'promo', 'ակցիա'] },
  { title: 'Հիփոթեք տեղահանվածներին', path: '/loans/10', keywords: ['displaced', 'տեղահանված'] },
  { title: 'Հողի ձեռքբերման վարկ', path: '/loans/11', keywords: ['land', 'հող'] },
  { title: 'Միկրովերանորոգման վարկ', path: '/loans/12', keywords: ['renovation', 'վերանորոգում'] },
  { title: 'Լիզինգ', path: '/loans/13', keywords: ['leasing', 'լիզինգ'] },
  { title: 'Օվերդրաֆտ', path: '/loans/14', keywords: ['overdraft'] },
  { title: 'Ներդրումային վարկ', path: '/loans/15', keywords: ['investment loan'] },
  { title: 'Ավտոկայանատեղի վարկ', path: '/loans/16', keywords: ['parking', 'կայանատեղի'] },
  { title: 'Հեծանիվի վարկ', path: '/loans/17', keywords: ['bicycle', 'bike', 'հեծանիվ'] },
  { title: 'Հիփոթեք ոչ ռեզիդենտներին', path: '/loans/18', keywords: ['non-resident', 'ոչ ռեզիդենտ'] },
  { title: 'Evoca Home', path: '/loans/19', keywords: ['home', 'տուն'] },
  { title: 'Ապահովված վարկ', path: '/loans/20', keywords: ['secured'] },
  { title: 'Առևտրային վարկեր', path: '/loans/21', keywords: ['trade loans'] },
  { title: 'Երիտասարդ ընտանիքի վարկ', path: '/loans/25', keywords: ['young family', 'ընտանիք'] },
  { title: 'Visa Infinite վարկ', path: '/loans/26', keywords: ['visa infinite loan'] },
  { title: 'Ուսանողական վարկ', path: '/loans/29', keywords: ['student', 'ուսանող'] },
  { title: 'Սահմանամերձ բնակավայրերի վարկ', path: '/loans/30', keywords: ['border', 'սահման'] },
  { title: 'Evolution վարկ', path: '/loans/31', keywords: ['evolution'] },
  { title: 'Զինվորական հիփոթեք', path: '/loans/32', keywords: ['military', 'զինվորական'] },

  // Քարտեր
  { title: 'Քարտեր', path: '/cards', keywords: ['card', 'cards', 'քարտ', 'карты'] },
  { title: 'Visa Infinite', path: '/visa-infinite', keywords: ['visa', 'infinite'] },
  { title: 'Visa Vision', path: '/visa-vision', keywords: ['visa', 'vision'] },
  { title: 'Visa Gold', path: '/cards/visa-gold-card', keywords: ['visa', 'gold'] },
  { title: 'Visa Classic', path: '/cards/visa-classic', keywords: ['visa', 'classic'] },
  { title: 'Visa Platinum', path: '/cards/visa-platinum', keywords: ['visa', 'platinum'] },
  { title: 'Visa Business', path: '/cards/visa-business-card', keywords: ['visa', 'business'] },
  { title: 'Visa Digital', path: '/cards/visa-digital', keywords: ['visa', 'digital'] },
  { title: 'MasterCard Standard', path: '/cards/mastercard-standard', keywords: ['mastercard', 'standard'] },
  { title: 'MasterCard Gold', path: '/cards/mastercard-gold', keywords: ['mastercard', 'gold'] },
  { title: 'MasterCard World Digital', path: '/cards/mastercard-world-digital', keywords: ['mastercard', 'world', 'digital'] },
  { title: 'UnionPay Gold', path: '/unionpay-gold', keywords: ['unionpay', 'gold'] },
  { title: 'UnionPay Business Platinum', path: '/cards/unionpay-business-platinum', keywords: ['unionpay', 'platinum', 'business'] },
  { title: 'ArCa Classic', path: '/cards/arca-classic', keywords: ['arca', 'classic'] },
  { title: 'Wilco Visa Infinite', path: '/cards/wilco-visa-infinite', keywords: ['wilco', 'visa', 'infinite'] },
  { title: 'Evoca թվային քարտեր', path: '/evoca-digital-cards', keywords: ['digital', 'թվային'] },
  { title: 'Նվեր քարտ', path: '/cards/gift-card', keywords: ['gift', 'նվեր'] },
  { title: 'Myler նվեր քարտ', path: '/cards/myler-gift-card', keywords: ['myler', 'gift'] },
  { title: 'Dalma քարտ', path: '/cards/dalma-card', keywords: ['dalma'] },
  { title: 'Rio քարտ', path: '/cards/rio-card', keywords: ['rio'] },

  // Ավանդներ
  { title: 'Ավանդներ', path: '/deposits/1', keywords: ['deposit', 'ավանդ', 'вклад'] },
  { title: 'Դասական ավանդ', path: '/deposits/1/classic', keywords: ['classic deposit', 'դասական'] },
  { title: 'Մանկական ավանդ', path: '/deposits/1/mankakan', keywords: ['kids', 'child', 'մանկական'] },
  { title: 'Evoca Online ավանդ', path: '/deposits/1/evoca-online', keywords: ['online deposit'] },

  // Հաշիվներ / Փոխանցումներ / Արժեթղթեր
  { title: 'Հաշիվներ', path: '/accounts', keywords: ['account', 'հաշիվ', 'счет'] },
  { title: 'Մետաղական հաշիվներ', path: '/accounts/metal', keywords: ['metal', 'մետաղ'] },
  { title: 'Հաշիվներ ոչ ռեզիդենտների համար', path: '/accounts/non-residents', keywords: ['non-resident', 'ոչ ռեզիդենտ'] },
  { title: 'Պահատուփեր', path: '/accounts/safe-deposit-boxes', keywords: ['safe', 'box', 'պահատուփ'] },
  { title: 'Փոխանցումներ', path: '/transfers/money', keywords: ['transfer', 'փոխանցում', 'перевод'] },
  { title: 'Վճարային համակարգեր', path: '/transfers/payment-systems', keywords: ['payment systems'] },
  { title: 'Արժեթղթեր', path: '/securities/investment-services', keywords: ['securities', 'investment', 'արժեթուղթ'] },
  { title: 'Պարտատոմսեր', path: '/securities/bonds', keywords: ['bonds', 'պարտատոմս'] },
  { title: 'Պահառություն', path: '/securities/custody', keywords: ['custody'] },
  { title: 'ՌԵՊՕ գործարքներ', path: '/securities/repo', keywords: ['repo'] },
  { title: 'EvocaINVEST', path: '/securities/evocainvest', keywords: ['invest'] },

  // Թվային
  { title: 'EvocaSALARY', path: '/evoca-salary', keywords: ['salary', 'աշխատավարձ'] },
  { title: 'EvocaTOUCH', path: '/evocatouch', keywords: ['touch', 'mobile', 'app'] },
  { title: 'EvocaONLINE', path: '/evoca-on', keywords: ['online', 'internet bank'] },
  { title: 'Առցանց վճարումներ', path: '/online-payments', keywords: ['online payments', 'վճարում'] },
  { title: 'Կոմունալ վճարումներ', path: '/online-payments/utility', keywords: ['utility', 'կոմունալ'] },
  { title: 'Ճանապարհային ոստիկանության վճարումներ', path: '/online-payments/police', keywords: ['police', 'ոստիկանություն', 'տուգանք'] },

  // Բիզնես
  { title: 'Արագ բիզնես վարկ', path: '/business/loans/quick-business-loan', keywords: ['quick', 'business loan'] },
  { title: 'ՓՄՁ վարկ', path: '/business/loans/sme', keywords: ['sme', 'փմձ'] },
  { title: 'Բիզնես լիզինգ', path: '/business/leasing', keywords: ['leasing', 'լիզինգ'] },
  { title: 'Առևտրային ֆինանսավորում', path: '/business/trade-finance', keywords: ['trade finance'] },
  { title: 'Ֆակտորինգ', path: '/business/factoring', keywords: ['factoring'] },
  { title: 'Ակրեդիտիվ', path: '/business/letter-of-credit', keywords: ['letter of credit', 'akreditiv'] },
  { title: 'Ինկասո', path: '/business/incasso', keywords: ['incasso'] },
  { title: 'POS տերմինալ', path: '/business/pos-terminal', keywords: ['pos', 'terminal', 'տերմինալ'] },
  { title: 'mPOS', path: '/business/mpos', keywords: ['mpos'] },

  // Կարիերա
  { title: 'Առավելություններ', path: '/benefits', keywords: ['benefits'] },
  { title: 'Հաճախ տրվող հարցեր', path: '/faq', keywords: ['faq', 'հարցեր'] },
  { title: 'Ինչպես դիմել', path: '/how-to-apply', keywords: ['apply', 'դիմել'] },
  { title: 'Պրակտիկա', path: '/internship', keywords: ['internship', 'պրակտիկա'] },
];

const normalize = (s) => s.toLowerCase().trim();

// Ընդհանուր որոնում՝ Header-ի և SiteSearch էջի համար
export const findPages = (query, t = (x) => x) => {
  const q = normalize(query);
  if (!q) return [];
  return searchPages.filter((p) =>
    normalize(`${t(p.title)} ${p.title} ${p.keywords.join(' ')}`).includes(q)
  );
};