/* verify.cjs – kontrollerar Mellan raderna utan webbläsare.
   node verify.cjs */
const fs = require('fs');
const path = require('path');

const HAR = __dirname;
const PUB = path.join(HAR, 'public');
let fel = 0, kontroller = 0;
function ok(namn, villkor, extra) {
  kontroller += 1;
  if (!villkor) { fel += 1; console.log('FEL:', namn, extra === undefined ? '' : extra); }
}

const w = {};
new Function('window', fs.readFileSync(path.join(PUB, 'data.js'), 'utf8'))(w);
const D = w.MR;
const U = D.uppgifter;

const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').replace(/[”"']/g, '').trim();

/* 1. struktur */
ok('15 uppgifter', U.length === 15, U.length);
for (let n = 1; n <= 3; n += 1) {
  ok('nivå ' + n + ' har fem uppgifter', U.filter(u => u.niva === n).length === 5);
}
U.forEach((u, i) => {
  ok('uppgift ' + i + ' har tre svar', Array.isArray(u.svar) && u.svar.length === 3);
  ok('uppgift ' + i + ' unika svar', new Set(u.svar.map(norm)).size === 3);
  ok('uppgift ' + i + ' rätt index giltigt', Number.isInteger(u.ratt) && u.ratt >= 0 && u.ratt < 3);
  ok('uppgift ' + i + ' har text, fråga, förklaring',
    u.text && u.fraga && u.forklaring && u.text.length > 40 && u.fraga.length > 8 && u.forklaring.length > 30);
  /* rätt svar får inte stå ordagrant i texten – det är hela poängen */
  const svar = norm(u.svar[u.ratt]);
  const text = norm(u.text);
  const karna = svar.replace(/[.!?]$/, '');
  ok('uppgift ' + i + ': rätt svar står inte i texten', !text.includes(karna), karna);
  ok('uppgift ' + i + ': frågan avslöjar inte svaret', !norm(u.fraga).includes(karna), karna);
  /* distraktorerna får inte vara samma som rätt svar */
  u.svar.forEach((s, k) => {
    if (k !== u.ratt) ok('uppgift ' + i + ': distraktor ' + k + ' skiljer sig', norm(s) !== svar);
  });
  /* förklaringen ska peka på en ledtråd ur texten: minst ett innehållsord gemensamt */
  const ord = (s) => norm(s).split(/[^a-zåäöé0-9]+/).filter(x => x.length > 3);
  const textord = new Set(ord(u.text));
  const gemensamt = ord(u.forklaring).filter(x => textord.has(x));
  ok('uppgift ' + i + ': förklaringen knyter an till texten', gemensamt.length >= 1, gemensamt);
});

/* 2. röst: varje replik har en nyckel och en fil */
const ljud = {};
new Function('window', fs.readFileSync(path.join(PUB, 'ljud', 'lines.js'), 'utf8'))(ljud);
const ROST = ljud.__ROST || {};
const repliker = [];
Object.keys(D.fraser).forEach(k => repliker.push(D.fraser[k]));
U.forEach(u => { repliker.push(u.text); repliker.push(u.fraga); repliker.push(u.forklaring); });
repliker.forEach(r => {
  ok('röstnyckel finns: ' + r.slice(0, 30), !!ROST[r.trim()]);
  const f = ROST[r.trim()];
  if (f) ok('mp3 finns: ' + f, fs.existsSync(path.join(PUB, 'ljud', f + '.mp3')));
});
ok('röstkartan har minst 50 nycklar', Object.keys(ROST).length >= 50, Object.keys(ROST).length);

/* 3. ingen talsyntes, rätt scriptordning, kodsnutten med */
const app = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
ok('ingen speechSynthesis i app.js', !/speechSynthesis/i.test(app));
ok('ingen speechSynthesis i index.html', !/speechSynthesis/i.test(html));
ok('lines.js före rosten.js', html.indexOf('ljud/lines.js') < html.indexOf('ljud/rosten.js'));
ok('kotten.js med', html.includes('https://www.skolappar.org/kotten.js'));
ok('lang=sv', html.includes('<html lang="sv">'));
ok('viewport-fit=cover', html.includes('viewport-fit=cover'));

/* 4. Lgr22-citatet ordagrant */
const CITAT = 'Att urskilja innehåll som kan vara direkt uttalat eller indirekt uttryckt i texten.';
ok('Lgr22-citatet i data.js', D.lgr22Text.includes(CITAT));
ok('Lgr22-citatet i index.html', html.includes(CITAT));
ok('Lgr22-id', D.lgr22 === 'SV.7-9.1.1');

/* 5. inga externa adresser utom kodsnutten */
/* canonical, og:url och delningsbild (appens egen adress och katalogens bild) och länken till katalogsidan är metadata och länkar, inget som laddas */
const DELNING = /(href|content)="https:\/\/(mellanraderna|www)\.skolappar\.org\/[^"]*"/g;
const urler = (html.replace(DELNING, '').match(/https?:\/\/[^"'\s]+/g) || []).filter(u => !u.includes('www.skolappar.org/kotten.js'));
ok('inga andra externa adresser', urler.length === 0, urler);

console.log(kontroller + ' kontroller, ' + fel + ' fel');
process.exit(fel ? 1 : 0);
