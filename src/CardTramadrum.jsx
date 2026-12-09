import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const topNavLinks = [
  { label: 'Քարտեր', to: '/cards', active: false },
  { label: 'Քարտերի տրամադրում և սպասարկում', to: '/card-tramadrum', active: true },
  { label: 'Սոցիալական ապահովության վճարային քարտեր', to: '/card-vchar', active: false },
  { label: 'Evoca Benefits', to: '/evoca-benefits', active: false }
];

const accordionData = [
  {
    title: 'Քարտի տրամադրում և ակտիվացում',
    items: [
      'Բանկը հաճախորդներին տրամադրում է Հաշվարկային կամ Վարկային՝ «ArCa» լոկալ, «Visa», «Mastercard» և «UnionPay» միջազգային վճարային համակարգերի քարտեր:',
      'Քարտային հաշիվները բացվում և վարվում են ՀՀ դրամով, ԱՄՆ դոլարով, ԵՎՐՈ-ով և ՌԴ ռուբլով:',
      'Արագ փոխանցման համակարգերով ստացված գումարները հաճախորդի կարգադրությամբ կարող են հաշվեգրվել նաև հաճախորդի Բանկում ունեցած այլ Քարտային հաշվին:',
      'Բանկը դիմումի համաձայն Քարտապանի կողմից լիազորված անձանց կարող է տրամադրել Լրացուցիչ քարտեր: Քարտային հաշիվը տնօրինում է հիմնական Քարտի Քարտապանը: Հիմնական Քարտի Քարտապանը պատասխանատվություն է կրում տրամադրված բոլոր Լրացուցիչ Քարտերով իրականացված գործարքների համար: Լրացուցիչ քարտը կարող է տրամադրվել անմիջականորեն այն օգտագործողին միայն հիմնական Քարտապանի նախապես ներկայացված գրավոր համաձայնության դեպքում:',
      'Բանկը Քարտապանի Քարտային հաշվի դրական մնացորդի նկատմամբ հաշվեգրում է տոկոսագումարներ, տոկոսադրույքի չափը սահմանվում է Բանկի սակագներով:',
      'Վճարային Քարտը Քարտապանին է տրամադրվում Բանկի գլխամասային գրասենյակում, մասնաճյուղերում, ինչպես նաև առաքման միջոցով՝ Վճարային քարտի ստացման դիմումը ներկայացնելուն հաջորդող 7 (յոթ) աշխատանքային օրվա ընթացքում:',
      'Քարտապանը Վճարային քարտը ստանալիս պետք է ներկայացնի անձը հաստատող այն փաստաթուղթը, որով դիմել է քարտի համար (անձնագիր կամ նույնականացման քարտ):',
      'Բանկը Քարտապանին Վճարային Քարտը կարող է տրամադրել PIN ծածկագրով կամ առանց PIN ծածկագրի: Վճարային Քարտը և PIN ծածկագիրը Քարտապանին տրամադրվում են առանձին փակ ծրարներով: Վճարային Քարտը առանց PIN ծածկագրի տրամադրման դեպքում քարտի ակտիվացումը և Հաճախորդի կողմից PIN ծածկագրի սահմանումը կատարվում է Հաճախորդի համար Բանկում գրանցված հեռախոսահամարին ստացված OTP գաղտնաբառի միջոցով:',
      'Քարտը և PIN ծածկագիրը ստանալուն պես Քարտապանը պետք է ստուգի ծրարի փակ և անվնաս լինելը, քարտի և PIN- ծածկագրի առկայությունը ծրարում, համապատասխանությունը քարտի պատվիրման հայտին, ինչպես նաև քարտի վրա նշված տվյալների ճշտությունը: Անհամապատասխանությունների դեպքում Քարտապանը պետք է անմիջապես տեղեկացնի Բանկին:',
      'Վճարային Քարտը ստանալուն պես Քարտապանը պարտավոր է անմիջապես ստորագրել Վճարային Քարտի հակառակ կողմի վրա ստորագրության համար նախատեսված մասում: Վճարային Քարտի հակառակ կողմում ստորագրության բացակայությունը կամ դրա անհամապատասխանությունը օրինական հիմք է քարտի սպասարկումը մերժելու և այն առգրավելու համար:',
      'Բանկի կողմից Վճարային Քարտերը տրամադրվում են մինչև 5 (հինգ) տարի ժամկետով:',
      'Հաճախորդի ներկայացրած դիմումի հիման վրա Բանկը կարող է վարկավորել Հաճախորդի Քարտային հաշիվը՝ վերջինիս հետ կնքելով համապատասխան վարկային սահմանաչափի տրամադրման պայմանագիր:',
      'Եթե Հաճախորդը Վճարային քարտը պատվիրելուց հետո 30 օրացուցային օրվա ընթացքում չի դիմում Բանկ Վճարային քարտը ստանալու համար, ապա Բանկը կարող է ոչնչացնել Վճարային քարտը՝ փակելով քարտային հաշիվը, և չվերադարձնել գանձված միջնորդավճարները:'
    ]
  },
  { title: 'Վճարային քարտի վճարներ և գանձումներ', items: [] },
  { title: 'Վճարային Քարտի օգտագործման, պահպանման և անվտանգության կանոնները', items: [] },
  { title: 'Վճարային Քարտի օգտագործումը', items: [] },
  { title: 'Արտարժույթով արտահայտված գործառնությունների կատարում', items: [] },
  { title: 'Վճարային Քարտի առգրավում/բռնագանձում', items: [] },
  { title: 'Վճարային Քարտի բլոկավորում/ապաբլոկավորում', items: [] },
  { title: 'Վճարային Քարտի վերաթողարկում', items: [] },
  { title: 'Քարտային գործառնությունների բողոքարկում', items: [] },
  { title: 'Քարտային հաշվի վերաբերյալ տեղեկատվության և Քաղվածքի տրամադրում', items: [] },
  { title: 'Վճարային Քարտի փակում', items: [] },
  { title: 'Օտարերկրյա Հաշիվների Հարկման Համապատասխանության ակտի (FATCA) ծանուցում', items: [] },
  { title: 'Քարտային գործառնությունների մոնիտորինգ և անվտանգություն', items: [] },
  { title: 'Քարտի թոքենացում և մոբայլ (NFC) վճարումներ', items: [] },
  { title: 'Հնարավոր զեղծարարություններից խուսափելու համար.', items: [] }
];

const documentsList = [
  'Կենսաթոշակային քարտեր',
  'Evoca Gift քարտեր (Տեղեկատվական ամփոփագիր)',
  'Տեղեկատվական ամփոփագիր (Բանկային հաշիվներ) 08.06.26',
  'Visa Digital քարտեր (Տեղեկատվական ամփոփագիր)',
  '«ԷՎՈԿԱԲԱՆԿ» ԲԲԸ վճարային քարտերի կիրառմամբ EvocaTouch բջջային հավելվածով թվայնացված ք...',
  'Visa Infinite քարտեր (Տեղեկատվական ամփոփագիր)',
  'UnionPay Business Platinum քարտեր (Տեղեկատվական ամփոփագիր)',
  'UnionPay UPI Gold քարտեր (Տեղեկատվական ամփոփագիր)',
  'Visa Vision քարտեր (Տեղեկատվական ամփոփագիր)',
  'Mastercard World Digital (Տեղեկատվական ամփոփագիր)',
  'Dalma Gift քարտեր (Տեղեկատվական ամփոփագիր)',
  "Garage Masters' Mall Gift քարտեր",
  'Digital Gift քարտեր (Տեղեկատվական ամփոփագիր)',
  'Rio Gift քարտեր (Տեղեկատվական ամփոփագիր)',
  'MBG Gift քարտեր (Տեղեկատվական ամփոփագիր)',
  'Վճարային քարտերի տրամադրման և սպասարկման պայմաններ 01.02.2026թ',
  'Համալիր բանկային ծառայությունների մատուցման պայմաններ 16.05.2025թ.',
  'Դեբետային և կրեդիտային քարտեր (Տեղեկատվական ամփոփագիր) 17.03.2026',
  'Evoca Travel (Տեղեկատվական ամփոփագիր) 17.03.2026',
  'Visa Platinum քարտեր (Տեղեկատվական ամփոփագիր)',
  'Տեղեկատվական ամփոփագիր (arca UPI cobadge)',
  'USSD և 3D Secure ծառայություն'
];

export default function CardTramadrum() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleAccordion = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="min-h-screen bg-white text-[#1f2937] font-sans relative">
      {/* Վերևի նավիգացիոն շերտ (Header-ի վերևում) */}
      <div className="w-full bg-[#6d00e6] text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center">
          {topNavLinks.map((item, idx) => (
            <Link
              key={idx}
              to={item.to}
              className={`px-6 py-3.5 text-xs sm:text-sm font-bold transition-colors ${
                item.active
                  ? 'bg-[#5400b8] text-white'
                  : 'text-white/95 hover:bg-[#5d00c7]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Floating Left Social Bar */}
      <div className="hidden lg:flex flex-col fixed left-8 top-48 bg-[#f3f4f6] rounded-lg p-1.5 gap-3 shadow-sm z-20 text-[#6b7280]">
        <a href="#fb" className="p-1.5 hover:text-[#7c3aed] transition">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
          </svg>
        </a>
        <a href="#in" className="p-1.5 hover:text-[#7c3aed] transition">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
          </svg>
        </a>
        <a href="#ig" className="p-1.5 hover:text-[#7c3aed] transition">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
        </a>
      </div>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center text-xs text-gray-500 gap-2 mb-8">
          <Link to="/" className="hover:text-[#7c3aed]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
          </Link>
          <span>›</span>
          <span className="hover:text-[#7c3aed] cursor-pointer">Անհատ</span>
          <span>›</span>
          <span className="hover:text-[#7c3aed] cursor-pointer">Քարտեր</span>
          <span>›</span>
          <span className="text-gray-700 font-medium">Քարտերի տրամադրում և սպասարկում</span>
        </nav>

        {/* Page Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-12">
          Քարտերի տրամադրում և սպասարկում
        </h1>

        {/* Section Header */}
        <h2 className="text-lg font-bold uppercase tracking-wide text-gray-900 mb-6">
          ԱՆՀՐԱԺԵՇՏ ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ
        </h2>

        {/* Accordions */}
        <div className="space-y-3 mb-16">
          {accordionData.map((section, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border transition-all duration-200 ${
                  isOpen
                    ? 'border-[#8b5cf6] bg-white shadow-sm'
                    : 'border-gray-200 bg-white hover:border-[#c4b5fd]'
                }`}
              >
                <button
                  onClick={() => toggleAccordion(idx)}
                  className="w-full flex items-center gap-4 px-5 py-4 text-left focus:outline-none"
                >
                  <svg
                    className={`w-4 h-4 text-[#7c3aed] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                  <span className={`text-sm sm:text-base font-bold ${isOpen ? 'text-gray-900' : 'text-gray-700'}`}>
                    {section.title}
                  </span>
                </button>

                {isOpen && section.items.length > 0 && (
                  <div className="px-6 sm:px-10 pb-6 pt-2">
                    <ol className="space-y-4">
                      {section.items.map((text, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-3 text-sm text-gray-700 leading-relaxed">
                          <span className="text-[#7c3aed] font-bold min-w-[20px]">
                            {itemIdx + 1}.
                          </span>
                          <span>{text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Documents Section */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Փաստաթղթեր</h2>
          <div className="space-y-3">
            {documentsList.map((doc, idx) => (
              <a
                key={idx}
                href={`#doc-${idx}`}
                className="flex items-center gap-4 bg-[#f5f3ff]/70 hover:bg-[#ede9fe] transition-colors rounded-xl px-5 py-4 group"
              >
                <div className="text-[#7c3aed] shrink-0">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.6}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 11v6m0 0l-2-2m2 2l2-2" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-800 group-hover:text-[#6d28d9] transition-colors">
                  {doc}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Օնլայն և մոբայլ բանկինգ Banner */}
      <section className="w-full bg-[#6b21a8] text-white py-12 px-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="w-full lg:w-1/2 flex items-center justify-center gap-4">
            <div className="relative w-full max-w-[420px]">
              <div className="relative rounded-t-xl border-[8px] border-b-0 border-neutral-800 bg-neutral-900 shadow-2xl overflow-hidden aspect-[16/10]">
                <iframe
                  src="https://www.youtube.com/embed/KwAgMHEx8ys"
                  title="EvocaTOUCH Video"
                  className="w-full h-full border-0"
                  allowFullScreen
                ></iframe>
              </div>
              <div className="w-[108%] -translate-x-[4%] h-2.5 bg-neutral-700 rounded-b-lg border-t border-neutral-600 shadow-md"></div>
            </div>
          </div>

          <div className="w-full lg:w-1/2 space-y-5">
            <h2 className="text-2xl md:text-3xl font-extrabold">Օնլայն և մոբայլ բանկինգ</h2>
            <p className="text-purple-100 text-xs md:text-sm leading-relaxed">
              Evocabank-ը արագ, պարզ և նորարար ծառայություններ մատուցող բանկ է, որն առանձնանում է
              տեղեկատվական նորագույն տեխնոլոգիաների ակտիվ կիրառմամբ։
            </p>

            <div>
              <button className="bg-white text-purple-900 px-6 py-2.5 rounded-full font-bold text-xs hover:bg-purple-50 transition shadow-md">
                Դառնալ հաճախորդ
              </button>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="bg-white p-1 rounded-lg shadow-md shrink-0">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://www.evoca.am"
                  alt="QR Code"
                  className="w-16 h-16"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-purple-100">
                  Ներբեռնել հավելվածները`
                </span>
                <div className="flex items-center gap-2">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                    alt="App Store"
                    className="h-7 cursor-pointer"
                  />
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                    alt="Google Play"
                    className="h-7 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Footer Section */}
      <footer className="w-full bg-[#f8f8fa] text-[#2d2d2d] pt-10 pb-6 px-6 border-t border-gray-100 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-end pb-4 border-b border-gray-200 gap-4">
          <div className="text-gray-400 text-[11px]">
            Թարմացվել է` 31/08/2026 17:46
          </div>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-8">
          {/* Column 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-1">
              <span className="text-xl font-black text-purple-700 tracking-tight">evoca</span>
              <span className="text-xl font-black text-gray-800 tracking-tight">BANK</span>
            </div>
            <p className="text-gray-600 leading-relaxed text-[12px]">
              ք. Երևան, 0010,<br />
              Հանրապետության 44/2
            </p>
            <p className="text-gray-500 leading-normal text-[11px]">
              Evocabank-ը վերահսկվում է Հայաստանի Հանրապետության Կենտրոնական բանկի կողմից
            </p>
            <p className="text-[10px] text-gray-400 pt-1">
              1990 - 2026, © ԲՈԼՈՐ ԻՐԱՎՈՒՆՔՆԵՐԸ ՊԱՇՏՊԱՆՎԱԾ ԵՆ
            </p>
          </div>

          {/* Column 2 */}
          <div className="space-y-2">
            <h4 className="font-bold text-gray-900 mb-3 text-xs">Բանկի մասին</h4>
            <p className="hover:text-purple-700 cursor-pointer">Մեր մասին</p>
            <p className="hover:text-purple-700 cursor-pointer">Ղեկավարություն</p>
            <p className="hover:text-purple-700 cursor-pointer">Բաժնետերեր</p>
            <p className="hover:text-purple-700 cursor-pointer">Հաշվետվություններ</p>
            <p className="hover:text-purple-700 cursor-pointer">Իրավական ակտեր</p>
            <p className="hover:text-purple-700 cursor-pointer">Սակագներ</p>
            <p className="hover:text-purple-700 cursor-pointer">Օտարվող գույք</p>
            <p className="hover:text-purple-700 cursor-pointer">Կառուցապատողներ</p>
            <p className="hover:text-purple-700 cursor-pointer">Գործընկեր ավտոսրահներ</p>
            <p className="hover:text-purple-700 cursor-pointer">Սակագների արխիվ</p>
          </div>

          {/* Column 3 */}
          <div className="space-y-2">
            <h4 className="font-bold text-gray-900 mb-3 text-xs">Օգտակար հղումներ</h4>
            <p className="hover:text-purple-700 cursor-pointer leading-tight">
              Հաճախորդի իրավունքները (Բողոքի ներկայացման կանոններ)
            </p>
            <p className="hover:text-purple-700 cursor-pointer leading-tight">
              Հաճախորդի ռեզիդենտության չափանիշներ
            </p>
            <p className="hover:text-purple-700 cursor-pointer">Կարգավորում</p>
            <p className="hover:text-purple-700 cursor-pointer">Գաղտնիության քաղաքականություն</p>
            <p className="hover:text-purple-700 cursor-pointer">Ֆին. հաշտարար</p>
            <p className="hover:text-purple-700 cursor-pointer leading-tight">
              Ֆինանսական հանցագործությունների կանխարգելում
            </p>
            <p className="hover:text-purple-700 cursor-pointer leading-tight">
              Հղումներ Բանկի քարտապանների համար
            </p>
          </div>

          {/* Column 4 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-gray-900 text-xs">Այլ հղումներ</h4>
              <div className="flex gap-2 text-gray-400 text-xs">
                <span className="hover:text-purple-600 cursor-pointer">f</span>
                <span className="hover:text-purple-600 cursor-pointer">📷</span>
                <span className="hover:text-purple-600 cursor-pointer">p</span>
                <span className="hover:text-purple-600 cursor-pointer">▶</span>
                <span className="hover:text-purple-600 cursor-pointer">in</span>
              </div>
            </div>

            <p className="hover:text-purple-700 cursor-pointer">EvocaONLINE</p>
            <p className="hover:text-purple-700 cursor-pointer">Պահատուփեր</p>
            <p className="hover:text-purple-700 cursor-pointer">Հաճախ տրվող հարցեր</p>
            <p className="hover:text-purple-700 cursor-pointer">Հայտարարություններ</p>
            <p className="hover:text-purple-700 cursor-pointer">Dibrary</p>
            <p className="hover:text-purple-700 cursor-pointer">Բուկլետներ</p>

            <div className="pt-2 space-y-1">
              <p className="text-[#6b21a8] font-bold hover:underline cursor-pointer">
                Բանկի հասցեները և աշխատաժամերը
              </p>
              <p className="text-[#6b21a8] font-bold hover:underline cursor-pointer">
                Կապ մեզ հետ
              </p>
              <p className="text-[#6b21a8] font-bold text-xs">+374 10 605555</p>
              <p className="text-[#6b21a8] font-extrabold text-sm">8444</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200/60 pt-4 max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-gray-400">
          <p className="max-w-2xl">
            Հարգելի՛ այցելու, Կայքի որևէ տեղեկատվության վերաբերյալ տարբեր լեզուներում անհամապատասխանություն...
          </p>
          <div className="flex gap-4">
            <span className="font-bold text-gray-500">arca</span>
            <span className="font-bold text-gray-500">fininfo</span>
          </div>
        </div>

        {/* Floating Online Chat Widget */}
        <div className="fixed bottom-4 right-4 z-50 flex items-center">
          <button className="bg-[#6b21a8] text-white font-bold text-xs px-4 py-2 rounded-l-full shadow-lg hover:bg-purple-800 transition">
            Գրեք մեզ, մենք օնլայն ենք !
          </button>
          <div className="bg-purple-500 p-2 rounded-full text-white shadow-lg -ml-2 cursor-pointer">
            💬
          </div>
        </div>
      </footer>
    </div>
  );
}
