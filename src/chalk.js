// What is written on the blackboard: pure content, and the strokes to draw it. No DOM.
// One board: 'line|line|line#picture~answer~wrong answer'. _ is the gap for the answer. At most three lines, or two and a picture.
// Swedish in Swedish, English in English, everything else in the Swedish of a Swedish school.
import { PICS, strokes, width, write } from './chalk-font.js';
const G = { // subject: nine grades with three boards each; then two more for grades 1-3, 4-6 and 7-9, so that a school week has no repeats
  math: [
    ['2+3=_#apples~5~6', '10-4=_|6+4=10~6~5', '7<9|5+5=_~10~11'], ['12+7=_|20-5=15~19~18', '8+8=_|9+9=18~16~15', '5+5+5=15|3×5=_~15~12'], ['3×4=_|4×4=16|5×4=20~12~13', '6×7=_|42/7=6~42~48', '100-35=_|65+35=100~65~75'],
    ['7×8=_|56/8=7~56~54', '{1/4}+{1/4}={1/_}#cake~2~8', '250+250=_|4×250=1000~500~600'], ['{1/2}={2/_}#cake~4~3', '0,5+0,25=_~0,75~0,30', '12×11=_|144/12=12~132~122'], ['50%=_|25%=0,25~0,5~0,05', '{1/2}+{1/4}={_/4}#cake~3~2', '3×3×3=_|3³=27~27~9'],
    ['x+5=12|x=_~7~17', '-3+8=_|4-9=-5~5~11', '2x=18|x=_~9~16'], ['3x+2=14|3x=12|x=_~4~6', '3²+4²=_²#triangle~5~7', '5²=25|√81=_~9~8'], ['y=2x+1|x=3|y=_~7~9', '3(x+2)=21|x+2=7|x=_~5~9', 'x²=49|x>0|x=_~7~24'],
    ['1+2+3=_|3+2+1=6~6~5', '9-9=_|9+0=9~0~1'], ['1000/10=_|10×100=1000~100~10', '9×9=_|81/9=9~81~72'], ['2³=_|2×2×2=8~8~6', '20% · 50=_|0,2 · 50=10~10~25']],
  read: [
    ['Å Ä Ö|å ä ö', 'k_tt#cat~a~e', 's_l#sun~o~u'], ['en bil|två bil_~ar~er', 'h_nd#dog~u~o', 'b_ll#ball~o~å'], ['Katten|s_ver.#cat~o~å', 'stor|större|st_rst~ö~o', 'ett hus|två h_s#house~u~ö'],
    ['springa|jag spring_r|jag sprang~e~a', 'jag äter|jag åt|jag har ä_it~t~d', 'glad|gladare|glad_st~a~e'], ['Substantiv:|hund, hus,|s_l~o~å', 'en röd bil|ett rö_ hus~tt~d', 'i dag: går|i går: g_ck~i~e'], ['Verb: läsa|Adjektiv:|sn_ll~ä~e', 'subj_kt|objekt~e~ä', 'sjö, stjärna|sked, _jorta~sk~sj'],
    ['Hon läser|en bok.|Subjekt: _~hon~bok', 'större _ jag|mindre än du~än~som', 'Jag tror|_ det regnar.~att~och'], ['Strindberg|Lagerlöf#book', 'Metafor:|Livet är|en r_sa~e~i', 'Han tar|_ cykel.~sin~hans'], ['Tes|Argument|Sluts_ts~a~o', 'Källa:|Vem? När?|Var_ör?~f~v', 'Selma Lagerlöf|Nobelpriset|19_~09~21'],
    ['a o u å|e i y ä _~ö~o', 'f_sk#fish~i~e'], ['Punkt .|Fråga _~?~!', 'äpple|flera äppl_n#apple~e~o'], ['Dikt:|sol - st_l~o~å', 'Bokmässa|i Göteborg#book']],
  eng: [
    ['Hello!|My name is...', 'c_t#cat~a~e', 'one two|thr_e~e~i'], ['I am|you are|he _~is~are', 'a red|_pple#apple~a~e', 'd_g#dog~o~a'], ['I have|she h_s~a~e', 'sun, moon|st_r#star~a~e', 'one cat|two cat_#cat~s~z'],
    ['go|went|g_ne~o~i', 'It is|rain_ng.#drop~i~e', 'big|bigger|bigg_st~e~i'], ['I like|She like_~s~z', 'I eat|I ate|I have eat_n~e~i', 'here|th_re~e~a'], ["I don't|She does_'t~n~m", 'quick|quick_y~l~t', 'see|saw|se_n~e~a'],
    ['much water|m_ny books~a~e', 'I have|be_n there~e~a', 'Where are|_ou from?~y~j'], ['If it rains,|I will st_y.~a~e', 'She said|th_t he left.~a~e', 'write|wrote|wri_ten~t~d'], ['To be, or|not to b_~e~i', 'The letter|was writt_n.~e~o', 'Although|it rained,|we pl_yed.~a~e'],
    ['b_rd#bird~i~e', 'f_sh#fish~i~e'], ['Monday|T_esday|Wednesday~u~o', 'a h_use#house~o~a'], ['London|New York|S_dney~y~i', 'good|better|b_st~e~a']],
  nature: [
    ['Blomma:|rot, bl_d#flower~a~o', 'Sol|v_tten#plant~a~e', 'vår sommar|höst v_nter~i~e'], ['Fågeln har|_ ben#bird~2~4', 'Sp_ndel:|8 ben#spider~i~e', 'björk|och t_ll#tree~a~e'], ['is → vatten|→ ång_#drop~a~o', 'ägg → larv|→ puppa|→ fj_ril~ä~e', 'solen|jorden|m_nen~å~o'],
    ['Jorden går|runt s_len#orbit~o~å', 'gräs → hare|→ r_v~ä~e', 'Hjärtat|slår#heart'], ['8 planeter|Störst:|J_piter~u~o', 'CO₂ in|O_ ut#plant~₂~³', 'Skelettet:|206 b_n~e~ä'], ['H₂O =|v_tten#drop~a~e', 'Ljus:|300 000 km|i sek_nden~u~o', 'Batteri|och l_mpa#bulb~a~o'],
    ['Cell:|kärna|m_mbran~e~i', 'O₂ = syre|H₂ = v_te~ä~e', '100 km|på 2 timmar|= _ km/h~50~200'], ['pH 7 =|neutr_lt~a~e', '2H₂+O₂|→ 2H₂_~O~N', 'F = m · a|N_wton#apple~e~u'], ['A - T|C - _#dna~G~T', 'U = R · I|12 = 4 · _~3~8', 'E = mc²|Einst_in~e~i'],
    ['Fisken|har fen_r#fish~o~a', 'Solen är|en stj_rna#sun~ä~e'], ['Magneten:|N och _~S~M', 'Kotte → frö|→ tr_d#tree~ä~e'], ['Bladet gör|s_cker#sun~o~å', 'Evolution:|Darw_n#bird~i~e']],
  art: [
    ['röd + gul|= or_nge~a~o', 'Rita en sol#sun', 'blå + gul|= gr_n~ö~o'], ['röd + blå|= l_la~i~e', 'Rita|en katt#cat', 'cirkel|kvadrat#shapes'], ['Varma|färger:|röd, gul', 'Rita|en fisk#fish', 'vitt + rött|= r_sa~o~å'],
    ['Ljus och|skugga#ball', 'Rita|ett hus#house', 'Motfärger:|gul - l_la~i~e'], ['Nära: stort|Långt bort:|l_tet~i~e', 'Ansikte#portrait', 'Mosaik|ruta + ruta#grid'], ['Perspektiv#road', 'Carl|Larsson#house', 'svart + vitt|= gr_tt~å~o'],
    ['Vincent|van Gogh|Solr_sor~o~å', 'skiss|→ färg|→ tavla', 'Bilden|i tre delar#grid'], ['Skala 1:2|10 cm → _ cm~5~20', 'Picasso|Kubism#shapes', 'cyan, gult,|mag_nta~e~i'], ['Grafik|Tryck|Skulptur', 'Da Vinci|Mona L_sa~i~e', 'Två|flyktpunkter#road'],
    ['Kalla|färger:|blå, gr_n~ö~o', 'Rita|en blomma#flower'], ['Porträtt#portrait', 'Collage:|klipp, l_mma~i~e'], ['Form följer|funkti_n~o~u', 'Stilleben#apple']],
  music: [
    ['Do Re Mi#notes', 'Klappa:|1 2 3 _~4~5', 'piano: svagt|forte: st_rkt~a~o'], ['C D E F|G A _ C~H~D', 'Trumma:|1 2 3 4', 'Do Re Mi|Fa _ La~So~Si'], ['Fem linjer#staff', 'Vals:|1 2 _~3~4', 'hög ton|låg ton#notes'],
    ['G-klav#clef', 'Helnot = 4|Halvnot = _~2~3', 'Fiolen har|_ strängar~4~6'], ['Ackord C:|C E _~G~F', 'Takt 3/4:|1 2 3 1 2 3', '1 fjärdedel|= 2 åttond_lar~e~a'], ['dur: glad|moll: l_dsen~e~ä', 'Gitarren har|_ strängar~6~4', 'ABBA|Waterloo|19_~74~84'],
    ['Ackord Am:|A C _~E~D', 'Vers|Refräng|Vers', 'bas, trummor|= k_mp~o~å'], ['Blues:|12 t_kter~a~o', 'Oktav:|C → C#staff', 'Mozart|Beethoven|B_ch~a~o'], ['C-dur:|C F _~G~H', 'Tempo:|120 slag|i min_ten~u~o', 'Grieg|Sibelius#notes'],
    ['Sjung:|Blinka lilla|stj_rna~ä~e', 'Lyssna!#notes'], ['Paus:|var tyst|1 2 3 4', 'Kör:|sopran, _lt~a~o'], ['Noter:|C D E F#clef', 'Reggae:|slag 2 och _~4~3']],
  sport: [
    ['Hopp!|1 2 3 4 _~5~6', 'Bollen:|kasta|f_nga~å~o', 'Värm upp!#runner'], ['spring|hoppa|kr_p~y~i', 'Kull!#runner', 'Lag A|Lag B#ball'], ['Drick|vatten#drop', 'Handboll:|_ spelare~7~11', 'kasta|→ fånga#ball'],
    ['Puls: 10 s × 6|= 1 min_t~u~o', 'Innebandy:|5 + målv_kt~a~o', 'Rättvist|spel#heart'], ['Fotboll:|_ spelare~11~12', 'Stafett:|4×100=_~400~104', 'Längdhopp#runner'], ['Simma:|200=8×_~25~50', 'Basket:|_ i laget~5~6', 'Orientering#compass'],
    ['kondition|+ styrka', 'Häcklöpning#runner', 'Volleyboll:|_ spelare~6~5'], ['Puls:|vila 70|spring 150', 'Friidrott:|spjut, k_la~u~o', '1 varv = 400 m|1600 m = _ varv~4~3'], ['Maraton:|42 195 _~m~km', 'mat + sömn|+ träning', 'Fair play#heart'],
    ['Balans:|ett ben#runner', 'Stopp - gå|spring!'], ['Simma:|ben, armar,|_ndas~a~o', 'Norr|Söder#compass'], ['Uthållighet#heart', 'OS|fem ringar#ball']],
  work: [
    ['Såg#saw', 'Hammare#hammer', 'Limma|2 bitar'], ['Fågelholk#birdhouse', 'slipa|→ måla', 'Penna: 10 _~cm~km'], ['Spika|rakt#hammer', 'Såga|rakt#saw', 'björk|och t_ll#tree~a~e'],
    ['Skruv#screw', 'Mät 2 gånger|såga _~1~3', 'rita → såga|→ sl_pa~i~e'], ['Holk:|hål 32 mm#birdhouse', '1 cm = _ mm~10~100', 'Skydds-|glasögon!'], ['Pall:|_ ben#stool~3~2', 'Skala 1:10|1 m → _ cm~10~100', 'Borr 5 mm|Skruv 6 mm'],
    ['furu: mjukt|ek: h_rt~å~o', 'Rät vinkel:|_°#triangle~90~45', 'hyvla|slipa|olja'], ['Area:|2×3=_~6~5', 'Löda:|370°|Varmt!', 'Ritning:|fram|sida, topp'], ['trä → papper|→ åter_inn~v~f', 'Volym:|2×2×3=_~12~7', 'idé|→ skiss|→ mod_ll~e~ä'],
    ['Lim: vänta|10 min_ter~u~o', 'Städa|bänken!'], ['Slöjd: rita|en pall#stool', 'Spik|eller skruv?#screw'], ['Hållbart:|laga, _ter-|använd~å~o', 'Säkerhet:|glasögon på!']],
};
const F = { // förskoleklass: five boards each; the first letters, counting to ten, a picture to name
  math: ['1 2 3 _~4~7', '1+1=_~2~3', '4 5 6 _~7~2', '2+1=_~3~5', '8 9 _~10~1'],
  read: ['A B _~C~G', 'A a|B b|C c', '_ol#sun~s~m', 'katt#cat', 'D E _~F~O'],
  nature: ['sol#sun', 'fisk#fish', 'träd#tree', 'fågel#bird', 'blomma#flower'],
  art: ['röd|gul|blå', 'hus#house', 'äpple#apple', 'boll#ball', 'hund#dog'],
  music: ['Klappa!|1 2 3', 'Sjung!#notes', 'högt|lågt', 'La la la#notes', 'Dansa!|1 2 3 4'],
  sport: ['Hopp!|1 2 3', 'Spring!#runner', 'Stopp!|Gå!', 'boll#ball', 'Stå på|ett ben'],
};
const parse = t => { const [text, right, wrong] = t.split('~'), [lines, pic] = text.split('#'); return { lines: lines.split('|'), pic: pic || null, right: right ?? null, wrong: wrong ?? null }; }, cache = new Map();
export function boards(subj, grade) { const k = subj + grade; if (!cache.has(k)) { const l = G[subj] || G.read, g = Math.max(1, Math.min(9, grade)); cache.set(k, (grade === 0 ? F[subj] || F.read : [...l[g - 1], ...l[9 + Math.floor((g - 1) / 3)]]).map(parse)); } return cache.get(k); }
const mix = (...n) => n.reduce((h, v) => Math.imul(h ^ v, 2654435761) >>> 7 ^ Math.imul(h, 31), 977) >>> 0;
// Which one: the next in the row for every lesson of this subject, so the same day and lesson always give the same board.
// before: lessons of the subject earlier today, each: such lessons in a day.
export const choose = (subj, grade, cls, day, before = 0, each = 1) => (mix(cls, subj.length * 7 + subj.charCodeAt(0)) + (day - 1) * each + before) % boards(subj, grade).length;
export const silly = (cls, day, slot) => 1 + mix(cls, day, slot) % 3;
export const steps = b => b.lines.length + (b.pic ? 1 : 0);

/* What is on one board now. subj, grade, n: which text; done: steps ready; part: 0..1 of the next one; ans: null, 'right', 'wrong';
   apart: 0..1 of the answer; face: 0 or 1..3 with part; wipe: 0..1 cleaned. */
export const W = 512, H = 256;
export const contentOf = B => B?.subj ? boards(B.subj, B.grade)[B.n] : null;
const gapOf = b => b.right === null ? 5 : Math.max(2.6, width(b.right)), SIZE = [0, 9, 7.4, 5.4];
// Everything to draw, in order: { color, list: strokes, part }. The first line comes first, then the picture, then the rest.
export function drawing(B) {
  const out = [], part = i => i < B.done ? 1 : i === B.done ? B.part : 0, add = (list, color, p) => { if (p > 0) out.push({ list, color, part: p }); };
  const pic = (name, x, y, k, p) => { const P = PICS[name], n = P.length / 2; for (let i = 0; i < n; i++) add(strokes(P[i * 2 + 1], k, x, y), P[i * 2], Math.min(1, Math.max(0, p * n - i))); };
  if (B.face) { pic('silly' + B.face, 156, 28, 20, B.part); return out; }
  const b = contentOf(B); if (!b) return out; const n = b.lines.length, right = gapOf(b), room = b.pic ? 296 : 456, k0 = SIZE[n];
  const widest = Math.max(...b.lines.map(l => width(l, right))), k = Math.min(k0, room / widest), pitch = (H - 36) / n, tall = b.lines.some(l => l.includes('{')); // fractions are higher than a line
  b.lines.forEach((l, i) => {
    const y = 18 + pitch * (i + .5) - k * (tall ? 5.2 : 5.4), r = write(l, k, 28, y, right), step = i ? i + (b.pic ? 1 : 0) : 0, p = part(step); add(r.list, i === 0 && n === 3 && l.endsWith(':') ? 'y' : 'w', p);
    if (r.gap && p === 1) { const g = r.gap; if (!B.ans) add([[[g.x, g.y + 10.6 * g.k], [g.x + g.w, g.y + 10.6 * g.k]]], 'y', 1); else { const t = B.ans === 'wrong' ? b.wrong : b.right, q = g.k * Math.min(1, (g.w / g.k + 1) / width(t)); add(write(t, q, g.x + (g.w - width(t) * q) / 2, g.y + (g.k - q) * 10).list, 'y', B.apart); } }
  });
  if (b.pic) { const staff = ['notes', 'staff', 'clef'].includes(b.pic); pic(b.pic, staff ? 358 : 336, staff ? 66 : 54, staff ? 12.2 : 14.6, part(1)); } return out; // the lines of a staff begin at the very edge of the picture: keep them off the words
}
export const capHeight = b => { const right = gapOf(b); return 10 * Math.min(SIZE[b.lines.length], (b.pic ? 296 : 456) / Math.max(...b.lines.map(l => width(l, right)))); };
