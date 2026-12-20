'use strict';
const fs = require('fs');
const path = require('path');
const E = require(path.join(__dirname, '..', 'assets', 'engine.js'));

let ok = 0, fail = 0;
function eq(a, b, msg) { if (a === b) ok++; else { fail++; console.log('FAIL', msg || '', '| got:', JSON.stringify(a), 'want:', JSON.stringify(b)); } }

// pluralUa
eq(E.pluralUa(1, 'рік', 'роки', 'років'), 'рік');
eq(E.pluralUa(2, 'рік', 'роки', 'років'), 'роки');
eq(E.pluralUa(5, 'рік', 'роки', 'років'), 'років');
eq(E.pluralUa(11, 'рік', 'роки', 'років'), 'років');
eq(E.pluralUa(21, 'рік', 'роки', 'років'), 'рік');
eq(E.pluralUa(22, 'рік', 'роки', 'років'), 'роки');
eq(E.pluralUa(25, 'рік', 'роки', 'років'), 'років');
eq(E.pluralUa(112, 'рік', 'роки', 'років'), 'років');

// ageUa
eq(E.ageUa(0), 'менше місяця');
eq(E.ageUa(1), '1 місяць');
eq(E.ageUa(2), '2 місяці');
eq(E.ageUa(5), '5 місяців');
eq(E.ageUa(12), '1 рік');
eq(E.ageUa(13), '1 рік 1 місяць');
eq(E.ageUa(34), '2 роки 10 місяців');
eq(E.ageUa(11), '11 місяців');
eq(E.ageUa(-1), '');

// formatMonthUa
eq(E.formatMonthUa('2024-02-01'), 'лютий 2024');
eq(E.formatMonthUa('2027-02-01'), 'лютий 2027');
eq(E.formatMonthUa('2025-12-01'), 'грудень 2025');
eq(E.formatMonthUa('2025-01-01'), 'січень 2025');
eq(E.formatMonthUa('2027-02-01', true), 'лютого 2027');
eq(E.formatMonthUa('bad'), '');
eq(E.formatMonthUa(null), '');

// normalizeQuery / aliases
eq(E.normalizeQuery('Діор'), 'dior');
eq(E.normalizeQuery('  ШАНЕЛЬ  '), 'chanel');
eq(E.normalizeQuery('Есті Лаудер'), 'estee-lauder');
eq(E.normalizeQuery("L'Oréal Paris"), "l'oréal paris");
eq(E.normalizeQuery("L'Oreal"), 'loreal-paris');
eq(E.normalizeQuery('Ів Сен Лоран'), 'ysl');
eq(E.normalizeQuery("х'юго босс"), 'hugo-boss');
eq(E.normalizeQuery('LA ROCHE-POSAY'), 'la roche-posay');
eq(E.normalizeQuery('Dior'), 'dior');
eq(E.normalizeQuery(''), '');

// statusUa
eq(E.statusUa('FRESH').cls, 'ok');
eq(E.statusUa('NEAR_EXPIRY').label, 'Скоро закінчується');
eq(E.statusUa('EXPIRED').cls, 'bad');
eq(E.statusUa('???').cls, 'neutral');

// parseDecode — реальна відповідь API (Dior 4B01)
const sample = {
  brand: { name: 'Christian Dior' },
  status: 'NEAR_EXPIRY', datePrecision: 'month',
  productionDate: '2024-02-01', expiryDate: '2027-02-01',
  ageMonths: 34, remainingMonths: 2,
  unopenedShelfLifeMonths: 36, defaultPaoMonths: 24,
  knownClonedCode: false, activeRecallsCount: 0
};
const p = E.parseDecode(sample);
eq(p.brand, 'Christian Dior');
eq(p.production, 'лютий 2024');
eq(p.expiry, 'лютого 2027');
eq(p.age, '2 роки 10 місяців');
eq(p.pao, 24);
eq(p.shelf, 36);
eq(p.status, 'Скоро закінчується');
eq(p.cls, 'warn');
eq(E.parseDecode(null), null);

// консистентність POPULAR: немає дублікатів id, id = slug
const ids = E.POPULAR.map(x => x.id);
eq(new Set(ids).size, ids.length);
ok += ids.every(x => /^[a-z0-9-]+$/.test(x)) ? 1 : 0;
// аліаси вказують тільки на валідні id зі списку або схожі slug
const badAlias = Object.entries(E.BRAND_ALIASES).filter(([, v]) => !/^[a-z0-9-]+$/.test(v));
eq(badAlias.length, 0);

console.log((fail ? 'FAILED' : 'OK') + ': ' + ok + ' перевірок пройдено' + (fail ? ', ' + fail + ' провалено' : ''));
process.exit(fail ? 1 : 0);
