/* Батч-код — рушій: аліаси брендів, форматування дат і статусів. UMD (браузер + Node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BatchKodEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MONTHS_UA = ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень',
    'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];
  var MONTHS_UA_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
    'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

  var POPULAR = [
    { id: 'dior', label: 'Dior' },
    { id: 'chanel', label: 'Chanel' },
    { id: 'estee-lauder', label: 'Estée Lauder' },
    { id: 'loreal-paris', label: "L'Oréal Paris" },
    { id: 'maybelline', label: 'Maybelline' },
    { id: 'garnier', label: 'Garnier' },
    { id: 'lancome', label: 'Lancôme' },
    { id: 'ysl', label: 'YSL' },
    { id: 'mac', label: 'MAC' },
    { id: 'tom-ford', label: 'Tom Ford' },
    { id: 'gucci-beauty', label: 'Gucci' },
    { id: 'versace', label: 'Versace' },
    { id: 'prada-beauty', label: 'Prada' },
    { id: 'givenchy', label: 'Givenchy' },
    { id: 'kenzo', label: 'Kenzo' },
    { id: 'hugo-boss', label: 'Hugo Boss' },
    { id: 'calvin-klein', label: 'Calvin Klein' },
    { id: 'carolina-herrera', label: 'Carolina Herrera' },
    { id: 'paco-rabanne', label: 'Paco Rabanne' },
    { id: 'dolce-gabbana', label: 'Dolce & Gabbana' },
    { id: 'kiehls', label: "Kiehl's" },
    { id: 'vichy', label: 'Vichy' },
    { id: 'la-roche-posay', label: 'La Roche-Posay' },
    { id: 'the-ordinary', label: 'The Ordinary' },
    { id: 'olaplex', label: 'Olaplex' },
    { id: 'nivea', label: 'Nivea' },
    { id: 'burberry', label: 'Burberry' },
    { id: 'chloe', label: 'Chloé' },
    { id: 'davidoff', label: 'Davidoff' },
    { id: 'mugler', label: 'Mugler' },
    { id: 'valentino-beauty', label: 'Valentino' },
    { id: 'ralph-lauren', label: 'Ralph Lauren' },
    { id: 'the-body-shop', label: 'The Body Shop' },
    { id: 'victorias-secret', label: "Victoria's Secret" }
  ];

  // Українські / російські назви → id бренду в API
  var BRAND_ALIASES = {
    'діор': 'dior', 'диор': 'dior', 'christian dior': 'dior',
    'шанель': 'chanel', 'шанэль': 'chanel',
    'есті лаудер': 'estee-lauder', 'ести лаудер': 'estee-lauder',
    'эсте лаудер': 'estee-lauder', 'estee lauder': 'estee-lauder',
    'лореаль': 'loreal-paris', 'лореаль париж': 'loreal-paris', 'loreal': 'loreal-paris',
    "l'oreal": 'loreal-paris', 'л ореаль': 'loreal-paris',
    'мейбелін': 'maybelline', 'мейбеллин': 'maybelline', 'мейбелін нью йорк': 'maybelline',
    'гарньє': 'garnier', 'гарнье': 'garnier',
    'ланком': 'lancome', 'ланкоме': 'lancome',
    'ів сен лоран': 'ysl', 'ив сен лоран': 'ysl', 'сен лоран': 'ysl',
    'yves saint laurent': 'ysl', 'yvessaintlaurent': 'ysl',
    'мак': 'mac', 'мейкап арт косметикс': 'mac',
    'том форд': 'tom-ford', 'tom ford': 'tom-ford',
    'гучи': 'gucci-beauty', 'гуссі': 'gucci-beauty', 'гучи гуссі': 'gucci-beauty',
    'версаче': 'versace',
    'прада': 'prada-beauty',
    'живанши': 'givenchy', 'живанші': 'givenchy',
    'кензо': 'kenzo',
    "х'юго босс": 'hugo-boss', 'хюго босс': 'hugo-boss', 'hugo boss': 'hugo-boss',
    'кальвін кляйн': 'calvin-klein', 'кальвин кляйн': 'calvin-klein', 'calvin klein': 'calvin-klein',
    'кароліна еррера': 'carolina-herrera', 'каролина эррера': 'carolina-herrera',
    'пако рабанн': 'paco-rabanne', 'пако рабан': 'paco-rabanne',
    'дольче габбана': 'dolce-gabbana', 'дольче і габбана': 'dolce-gabbana',
    'дольче энд габбана': 'dolce-gabbana', 'dolce gabbana': 'dolce-gabbana',
    'кілс': 'kiehls', "кіл'с": 'kiehls', "kiehl's": 'kiehls', 'кілс сінсе 1851': 'kiehls',
    'віші': 'vichy',
    'ла рош позе': 'la-roche-posay', 'ла рош-позе': 'la-roche-posay', 'la roche posay': 'la-roche-posay',
    'the ordinary': 'the-ordinary', 'звичайний': 'the-ordinary',
    'олаплекс': 'olaplex',
    'нівея': 'nivea', 'нивея': 'nivea', 'nivea': 'nivea',
    'берберрі': 'burberry', 'бурберрі': 'burberry',
    'хлоє': 'chloe', 'хлое': 'chloe',
    'давідофф': 'davidoff', 'давыдофф': 'davidoff',
    'мюглер': 'mugler',
    'валентіно': 'valentino-beauty', 'валентино': 'valentino-beauty',
    'ральф лорен': 'ralph-lauren', 'ralph lauren': 'ralph-lauren',
    'the body shop': 'the-body-shop', 'боді шоп': 'the-body-shop',
    "victoria's secret": 'victorias-secret', 'вікторія секрет': 'victorias-secret', 'виктория секрет': 'victorias-secret'
  };

  function normKey(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .replace(/[\u2019\u2018\u02BC`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeQuery(q) {
    var k = normKey(q);
    if (!k) return '';
    if (BRAND_ALIASES[k]) return BRAND_ALIASES[k];
    return k;
  }

  function pluralUa(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  // '2024-02-01' → 'лютий 2024'
  function formatMonthUa(iso, genitive) {
    var m = /^(\d{4})-(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    var mo = parseInt(m[2], 10);
    if (mo < 1 || mo > 12) return '';
    return (genitive ? MONTHS_UA_GEN[mo - 1] : MONTHS_UA[mo - 1]) + ' ' + m[1];
  }

  // 34 → '2 роки 10 місяців'
  function ageUa(months) {
    if (typeof months !== 'number' || !isFinite(months) || months < 0) return '';
    var y = Math.floor(months / 12), mo = months % 12;
    var parts = [];
    if (y) parts.push(y + ' ' + pluralUa(y, 'рік', 'роки', 'років'));
    if (mo) parts.push(mo + ' ' + pluralUa(mo, 'місяць', 'місяці', 'місяців'));
    if (!parts.length) return 'менше місяця';
    return parts.join(' ');
  }

  var STATUS_UA = {
    FRESH: ['Свіже', 'ok'],
    NEAR_EXPIRY: ['Скоро закінчується', 'warn'],
    EXPIRED: ['Термін минув', 'bad']
  };

  function statusUa(s) {
    var v = STATUS_UA[String(s || '').toUpperCase()];
    if (v) return { label: v[0], cls: v[1] };
    return { label: 'Немає даних', cls: 'neutral' };
  }

  // Витягує з відповіді API те, що показуємо користувачу.
  function parseDecode(d) {
    if (!d || !d.brand) return null;
    var st = statusUa(d.status);
    return {
      brand: d.brand.name || '',
      production: formatMonthUa(d.productionDate),
      expiry: formatMonthUa(d.expiryDate, true),
      age: ageUa(d.ageMonths),
      pao: d.defaultPaoMonths || 0,
      shelf: d.unopenedShelfLifeMonths || 0,
      status: st.label,
      cls: st.cls,
      cloned: !!d.knownClonedCode,
      recalls: d.activeRecallsCount || 0
    };
  }

  return {
    MONTHS_UA: MONTHS_UA,
    MONTHS_UA_GEN: MONTHS_UA_GEN,
    POPULAR: POPULAR,
    BRAND_ALIASES: BRAND_ALIASES,
    normKey: normKey,
    normalizeQuery: normalizeQuery,
    pluralUa: pluralUa,
    formatMonthUa: formatMonthUa,
    ageUa: ageUa,
    statusUa: statusUa,
    parseDecode: parseDecode
  };
});
