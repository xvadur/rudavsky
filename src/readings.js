import {extend} from './mosty.js'
import {at} from './video.js'
const mit='https://classics.mit.edu/Plato/'
const math='https://mathworld.wolfram.com/'
const eq='https://keepsilence.org/the-equinox/'
export const bible=(s,n)=>'https://biblia.sk/citanie/seb/'+s+'/'+n
const ref=(number,url)=>[number,url]
const P=(name,file)=>ref('Platón · '+name,mit+file+'.html')
const T=P('Timaios, 20d – 26e a 53c – 56c','timaeus')
const R=P('Ústava VII, 514a – 521b','republic.8.vii')
const B=(name,s,n)=>ref(name,bible(s,n))
const video=(name,time)=>ref('After Skool · '+name,at(time))
const solid=ref('Wolfram MathWorld · Platónske telesá',math+'PlatonicSolid.html')
const sphere=ref('NASA · precesia zemskej osi','https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/')
const AL=ref('Liber AL · tri kapitoly, Hermetic Cloud','https://hermeticcloud.com/library/liber-al/')
const J=ref('Philemon Foundation · Liber Novus','https://philemonfoundation.org/works/red-book/')
const D=ref('Sepher Sephiroth · čísla 14 a 28','https://hermetics.net/media-library/kabbalah/04-aleister-crowley-sepher-sephiroth-part-4/')
const readings=[]
function add(id,category,title,art,lead,parts,sources,more='',time=null,lab=''){
 readings.push({id,title,category,art,lead,parts,sources,more:more.split(' ').filter(Boolean),time,lab})
}
add('jaskyna','Filozofia','Platónova jaskyňa','cave','Čo sa zmení, keď sa pozorovateľ otočí? Na stene videl tiene. Teraz môže vidieť aj to, kto nesie predmety pred ohňom.',[
 ['Odkiaľ prichádza hlas','V siedmej knihe Ústavy poznajú väzni iba pohľad pred seba. Keby sa za ich chrbtom niekto ozval a stena vrátila ozvenu, komu by hlas priradili? Viditeľnému tieňu. Platón tým vkladá do obrazu aj poslucháča. Spojí dve skutočné skúsenosti, zvuk a pohyb, ale nevie, ako spolu vznikli.'],
 ['Pomalé privykanie','Po otočení bolia oči. Ani vonku človek nezačne pohľadom do slnka. Najskôr rozozná tiene, odrazy vo vode a až potom samotné veci. Zmena stanoviska ešte neznamená, že sa z nového miesta človek hneď vyzná.'],
 ['Návrat k ľuďom','Rozprávanie pokračuje cestou späť do tmy. Ten, kto vyšiel von, bude zase chvíľu vidieť horšie než ostatní. Ak má niekomu ukázať, čo videl, musí sa znovu naučiť orientovať aj v ich podmienkach. Preto má táto knižnica pri výklade vždy cestu späť k pôvodine.']
],[R,video('Stavba vo vedomí',6246)],'pamat timaios geometria',6246)
add('hermes','Symbolika','Hermes a reč','hermes','V dialógu Kratylos sa Sókrates pýta, čo majú spoločné posol, tlmočník, obchodník a ten, kto dokáže klamať. Všetci pracujú s rečou.',[
 ['Meno pridelené za činnosť','V Skutkoch 14 sa v Lystre po uzdravení človeka dav pokúša pomenovať dvoch návštevníkov. Barnabáša nazývajú Zeus a Pavla Hermes. Rozprávač uvedie aj dôvod druhého mena: Pavol viedol reč. Dvaja ľudia stoja na rovnakom mieste, ale úloha pri rozprávaní ich odlišuje.'],
 ['Kto prehovoril za koho','Pavol a Barnabáš proti tomu, za koho ich dav pokladá, protestujú. Príbeh teda zachytáva pridelenie mena aj nesúhlas jeho nositeľa. Keď tu čítame Herma ako funkciu, vieme presne povedať, kto ju rozpoznal a v čom.'],
 ['Ústna tradícia','Posol môže správu oznámiť raz. Tradícia potrebuje aj ďalšieho človeka, ktorý ju povie v inej chvíli. Skús bez pozerania prerozprávať scénu a potom sa vráť k 12. veršu. Zostalo v tvojom podaní aj to, prečo práve Pavol dostal toto meno? To je rozdiel medzi zapamätaním postavy a prenesením zmyslu jej mena.']
],[P('Kratylos, 407e – 408b','cratylus'),B('Skutky 14,8 – 18','sk',14),video('Miera človeka a anjela',5832)],'pamat theuth den',5832)
add('rok','Kozmológia','Veľký rok','sun','Z pohybu zemskej osi môžeme urobiť ciferník. Ktorá časť ciferníka patrí oblohe a ktorú sme doplnili sami?',[
 ['Dve otáčania','Zem sa otáča okolo osi. Aj smer tejto osi sa pomaly mení. Tento druhý pohyb si môžeš predstaviť na roztočenom vĺčiku, ktorého os opisuje kužeľ. Jeden obeh osi je oveľa dlhší ako ľudský život.'],
 ['Čisté delenie','V Carlsonovom modeli je kruh rozdelený na 360 dielov po 72 rokov. Jeden obeh potom trvá 25 920 rokov. Štvrtina je 6 480 a dvanástina 2 160. To sú aj dve hodnoty, ktoré vypočítal zo stien telies.'],
 ['Dva časy vedľa seba','NASA uvádza približne 25 771,5 roka pre cyklus osovej precesie. Jeho štvrtina je 6 442,875 roka. Na tom istom ciferníku sa dá ukázať rozdiel medzi ideálnym členením a približným fyzikálnym obdobím bez toho, aby sme jedno zamieňali za druhé.']
],[sphere,video('Dĺžka cyklu',846)],'geometria den mierka',846,'geometry')
add('skarabeus','Mytológia','Skarabeus','scarab','Jeden predmet leží na hrudi. Iný priletí k oknu. Pri čítaní oboch príbehov záleží aj na tom, kto ho komu podal.',[
 ['Srdce ako svedok','V Metropolitnom múzeu je srdcový skarabeus Manhaty. Egyptské zaklínadlo 30B sa prihovára srdcu, aby pri súde nesvedčilo proti zosnulému. Orientáciu dáva miesto, na ktoré predmet kládli, a adresát slov.'],
 ['Okno','V Jungovom opise pacientka rozpráva sen, v ktorom dostane zlatého skarabea. Jung počuje pri okne hmyz, otvorí ho, zachytí zlatoňa a podá ho pacientke. V príbehu sa zopakuje viac než tvar chrobáka. Zopakuje sa aj darovanie.'],
 ['Čo urobí čitateľ','Polož vedľa seba gesto položenia a gesto podania. Prvé uvádza predmet do vzťahu so srdcom. Druhé mení poslucháča na účastníka rozprávania. Táto podobnosť nepotrebuje predpoklad, že sú obe udalosti historicky odvodené jedna od druhej.']
],[ref('The Met · Heart Scarab of Manhata','https://www.metmuseum.org/art/collection/search/547646'),ref('R. Main · Jungov príklad, s. 2','https://www.jungstudies.net/wp-content/uploads/2010/09/mainr1.pdf#page=2')],'jung theuth kamen')
add('geometria','Geometria','Geometria času','sun','Randall Carlson v prednáške Hidden Mathematics kreslí telesá, ráta uhly a otáča veľké hodiny. Prejdime tú istú cestu tak, aby sa na každom kroku dalo niečo zmeniť.',[
 ['01 · Čo presne sčítava','Nie je to uhol medzi dvoma stenami. Na každej stene telesa si predstav papierový mnohouholník. Pri päťuholníku z jedného vrcholu vzniknú tri trojuholníky, teda 540°. Dvanásť stien krát 540° dáva 6 480°. Carlson ho pri čase 15:01 kladie vedľa štvrtiny svojho veľkého roka.'],
 ['02 · Spoločný menovateľ','Spočítaj všetky rohy na všetkých stenách. Ak je E počet hrán a F počet stien, každú hranu stretneš dvakrát. Súčet uhlov preto je 180° × (2E − 2F). Eulerov vzťah V − E + F = 2 z toho pre konvexný mnohosten urobí 360° × (V − 2). Na výsledok teda stačí poznať počet vrcholov V.'],
 ['03 · Pokus, ktorý rozlíši dve vysvetlenia','Vytiahni kocku do kvádra. Rozmer sa zmení, pravidelnosť zmizne a osem vrcholov zostane. Dostaneš opäť 2 160°. Zhoda čísla s jedným veľkým mesiacom nevyberá práve kocku spomedzi všetkých konvexných telies s ôsmimi vrcholmi.'],
 ['04 · Otoč postup','Carlson delí cyklus na uhlové úseky po 10°, 20°, 30°, 50° a 90°. V ideálnom kalendári pripadá na jeden stupeň 72 rokov. Keď za úsek kruhu vezmeš 5 × (V − 2) stupňov, vyjde 72 × 5 × (V − 2) = 360 × (V − 2). Číselná zhoda je teraz vysvetlená. Otvorená historická otázka znie: kde boli presne tieto úseky používané pred porovnaním s telesami?'],
 ['05 · Stavba v človeku','Pri 1:44:06 sa otázka obráti. Človek si kreslením vytvára spôsob, ako rozpoznať ďalší obraz. Túto myšlienku možno skúsiť na sebe. Vyber iné teleso, spočítaj vrcholy a pred odhalením výsledku predpovedz jeho súčet uhlov.']
],[video('Päť telies',446),video('Návrat k vedomiu',6246),solid,ref('Eulerov vzťah',math+'PolyhedralFormula.html'),sphere],'dualita timaios rok skuska',8,'geometry')
add('timaios','Filozofia','Timaios a päť telies','cave','Najprv otázka o tom, ako veci vznikajú. Potom pravouhlé trojuholníky. V Timaiovi medzi nimi stojí obraz sveta, ktorý možno skladať.',[
 ['Dva základné tvary','V pasáži 53c – 55c prejde Platón od telies k plochám a od plôch k trojuholníkom. Pri rovnoramennom pravouhlom trojuholníku sa núka štvorec. Druhý základný typ skladá rovnostranné trojuholníky.'],
 ['Štyri živly a piaty tvar','Kocka pripadne zemi, štvorsten ohňu, osemsten vzduchu a dvadsaťsten vode. O piatom zložení hovorí rozprávač pri usporiadaní celku. Priradenie materiálov patrí k textu dialógu, nie k dnešnej chémii.'],
 ['Čo možno predviesť','Otoč kocku. Z troch viditeľných stien sa môže stať jedna. Stien neubudlo. V tejto jednoduchej skúške sa oddeľuje to, čo je vlastnosťou telesa, od toho, čo závisí od miesta oka.']
],[T,solid],'jaskyna dualita pyramida',673,'geometry')
add('uhly','Geometria','Čo chýba do roviny','sun','Rozstrihni roh papierovej kocky a rozlož tri jeho štvorce na stôl. Kde sa vzala prázdna štvrtina kruhu?',[
 ['Jeden roh','V každom vrchole kocky sú tri pravé uhly. Po rozložení ostáva 90°. Osem takých miest znamená 720°. Tento súčet uhlových nedostatkov treba odlíšiť od súčtu uhlov samotných štvorcov.'],
 ['Osemsten','Tu sa stretávajú štyri trojuholníky po 60°. Do roviny chýba 120°. Šesť vrcholov dá opäť 720°. Vyskúšaj ostatné telesá.'],
 ['Prečo práve 720','Od 360° krát počet vrcholov odčítaj súčet vnútorných uhlov všetkých stien. Zostanú dve celé otočky. Pri konvexnom mnohostene je táto hodnota nezávislá od toho, akými mnohouholníkmi sme povrch uzavreli.']
],[ref('Eulerov vzťah',math+'PolyhedralFormula.html'),solid],'geometria dualita',534,'geometry')
add('dualita','Geometria','Keď sa stena stane bodom','sun','Vlož bod do stredu každej steny a spoj stredy susedných stien. Do jedného telesa si práve zakreslil ďalšie.',[
 ['Dva pohľady','Šesť stien kocky dáva šesť vrcholov osemstena. Jeho osem stien zodpovedá ôsmim vrcholom kocky. Pri dvanásťstene si miesta vymenia dvanástka a dvadsiatka. Štvorsten je duálny sám sebe.'],
 ['Návrat','Zopakuj operáciu v menšom telese. Dostaneš pôvodný typ, avšak v menšej mierke. Vrátil sa vzťah medzi bodmi a stenami, nie dĺžky pôvodných hrán.']
],[solid,video('Stredy stien',683)],'uhly geometria',683,'geometry')
add('mierka','Kozmológia','Míľa a Mesiac','sun','Priemer rovnakého telesa sa dá vyjadriť dvoma rôznymi číslami. Ktoré vzťahy zostanú, keď zmeníme pravítko?',[
 ['Premena','NASA pri Mesiaci uvádza polomer približne 1 080 míľ. Po zdvojení je to približne 2 160 míľ, teda blízko číslu kocky z prednášky. V kilometroch je to približne 3 476. Prevod mení číslice, ale nie Mesiac.'],
 ['Skúška podielom','Vydeľ vzdialenosť k Mesiacu jeho priemerom. Obe hodnoty prepočítaj rovnakým koeficientom. V zlomku sa vykráti. Astronomická vzdialenosť sa však počas obehu mení, preto treba povedať aj to, kedy sa meralo alebo aký priemer sa použil.']
],[ref('NASA · Moon Facts','https://science.nasa.gov/moon/facts/'),video('Priemer Mesiaca',2328)],'pyramida rok',2328)
add('pyramida','Geometria','Dve pyramídy','cave','Čo vznikne, keď tú istú štvorbokú pyramídu obrátime a priložíme k prvej základňou?',[
 ['Druhý vrchol','Vznikne teleso s ôsmimi trojuholníkovými stenami a šiestimi vrcholmi. Výška sa zdvojnásobí. Takto pri 1:15:43 uvažuje Carlson o vzťahu výšky pyramídy a priemeru Zeme.'],
 ['Kedy je osemsten pravidelný','Ak má hrana štvorca dĺžku a, od stredu k jeho rohu je a/√2. Aby aj hrana vedúca k vrcholu mala dĺžku a, musí mať každá z oboch pyramíd výšku a/√2. Toto je dodatočná podmienka. Samotné zrkadlenie ju nezaručí.'],
 ['Ktorá základňa?','Pred meraním treba vybrať hranicu stavby. Pri násobení mierkou 43 200 sa rozdiel dvoch centimetrov zmení na 864 metrov. Preto má zmysel čítať aj časť o sokli, ktorú by pri samotnom výsledku ľahko prekryla jeho presnosť.']
],[video('Sokel stavby',3504),video('Pomer 43 200',3963),video('Obrátenie',4538),solid],'uhly mierka',4538)
add('skuska','Metóda','Čo unesie zhoda','cave','Rovnaké číslo sa dá dostať rôznymi cestami. V jednej môže byť výsledkom dôkazu, v druhej východiskom ďalšej otázky.',[
 ['Pravidlo pred výsledkom','Najskôr zapíš jednotku, rozsah, dovolenú odchýlku a pravidlo, podľa ktorého vyberieš príklady. Ak ich nastavíš až po výsledku, našiel si kandidáta na vysvetlenie, ale zatiaľ si ho neskúšal na novom prípade.'],
 ['Príklad z konca videa','Pri 1:57:23 sú na časovej osi rozmiestnené body odvodené od veľkého roka. Pri skúške periodickosti nestačí ukázať blízke dátumy. Rozhodujú aj udalosti mimo zvolených pásiem a porovnanie s inými periódami.'],
 ['Dve použitia','Súkromný symbol môže byť dôležitý práve tým, čo pripomenie konkrétnemu človeku. Ak sa naň odvolávame ako na vysvetlenie stavby, ktorú postavil niekto iný, potrebujeme stopy po jeho postupe. Každé čítanie kladie inú otázku.']
],[video('Výber udalostí',6795),video('Porovnanie cyklov',7043)],'mierka geometria',7043)
export default readings

add('den','Písmo','Ako vznikne deň','cave','Kým vezmeme do ruky hodiny, už rozlišujeme svetlo a tmu. V úvode Genezis sa poradie nedá nahradiť jedinou ilustráciou.',[
 ['Oddeliť a pomenovať','V prvej kapitole rozprávač najskôr opisuje oddelenie svetla od tmy a až potom ich pomenovanie. Rytmus večera a rána označuje prvý deň.'],
 ['Čo príde až na štvrtý deň','Svetlá, podľa ktorých sa označujú dni, roky a obdobia, prichádzajú v rozprávaní až štvrtý deň. Text teda používa rytmus dňa skôr, než opíše jeho nebeské meradlá.'],
 ['Ľudské stanovisko','Keď čítame Genezis ako rozprávanie človeka, môžeme si všimnúť výber slov: viditeľný rozdiel, meno, poradie a opakovanie. Z poradia slov sa tak dá skúmať usporiadanie skúsenosti. Otázka veku jednotlivých rozprávačských vrstiev už vyžaduje iné pramene.']
],[B('Genezis 1,3 – 19','gn',1),ref('Hebrejský text · Gn 1,1','https://www.sefaria.org/Genesis.1.1?lang=bi')],'rok cislo theuth',121)
add('theuth','Filozofia','Písmo a živá pamäť','hermes','Theuth prinesie panovníkovi písmo ako dar pre pamäť. Panovník sa pýta, čo bude robiť človek, keď bude zápis stále poruke.',[
 ['Dve úlohy','V závere Faidra sa od seba oddelia uchovanie znakov a schopnosť vybaviť si zmysel. Nápis možno preniesť bez autora, no na opakovanú otázku nevie sám od seba zmeniť odpoveď.'],
 ['Skúška pre dnešné okno','Stroj môže odpovedať viackrát a zakaždým inak. To ešte nezaručuje návrat k tomu istému miestu. Ak po oprave otvorí pôvodnú vetu s jej okolím, vieme porovnať, čo sa v odpovedi naozaj zmenilo.']
],[P('Faidros, 274c – 276a','phaedrus')],'pamat hermes')
add('pamat','Filozofia','Kto si pamätá príbeh','hermes','V úvode Timaia sa čitateľ stretne s rozprávačmi skôr než s geometrickými telesami.',[
 ['Reťaz hlasov','Kritias sa vracia k tomu, čo ako dieťa počul od staršieho príbuzného. V rozprávaní sa dostane k Solónovi, egyptským kňazom a ich zápisom. Máme pred sebou literárne zobrazenie prenosu medzi hlasom a písmom.'],
 ['Skúška návratu','Prečítaj si príbeh odzadu. Pri každej vrstve sa opýtaj, odkiaľ môže tento človek vedieť to, čo rozpráva. Takto možno obnoviť cestu zachovania príbehu bez toho, aby jeho dĺžka sama potvrdila historicitu Atlantídy.']
],[T,video('Dejiny a mýtus',6625)],'theuth hermes',6625)
add('slovo','Číslo a reč','Koľko váži pravda','hermes','Rozdiel medzi 64 a 72 môže byť jediný člen. O výsledku sa rozhodovalo ešte pred počítaním.',[
 ['Písmená s číselnou hodnotou','V gréckom alfabetickom zápise čísel zodpovedajú niektoré písmená jednotkám, iné desiatkam či stovkám. Prepisuj presne, až potom sčítaj.'],
 ['Dva vstupy','Pri slove ἀλήθεια dostaneš 1 + 30 + 8 + 9 + 5 + 10 + 1 = 64. Prednáška pri výpočte ráta aj úvodné éta. Pripojením člena ἡ dostaneš 72. Rozdiel si môžeš vyskúšať nižšie.'],
 ['Čo sa zachovalo','Po preklade na slovenské slovo pravda vieme rozprávať o podobnej myšlienke, ale pôvodný súčet sa nepreniesol so slovom. Preto sa v atlase číselná hodnota nikdy neoddeľuje od konkrétneho zápisu.']
],[video('Grécky príklad',5043),ref('MacTutor · Greek number systems','https://mathshistory.st-andrews.ac.uk/HistTopics/Greek_numbers/'),ref('Isopséphia · základné pravidlá','https://en.wikipedia.org/wiki/Isopsephy')],'cislo hermes',5043,'greek')
add('cislo','Číslo a reč','Dve štrnástky','sun','Číslo 28 môže znamenať počet písmen, súčet siedmich čísel alebo výsledok práce s hebrejskou abecedou. Čítaj vždy aj to, čo sa rátalo.',[
 ['Celok z vlastných deliteľov','Čísla 1, 2, 4, 7 a 14 sú všetky kladné delitele 28 menšie než samotné číslo. Ich súčet je 28, preto ide o dokonalé číslo. Súčasne 1 + 2 + 3 + 4 + 5 + 6 + 7 = 28. Rovnosť tu platí presne.'],
 ['Slovník','V Sepher Sephiroth sú pri 14 okrem iného יד (ruka) a זהב (zlato), pri 28 כח (moc, sila) a יחוד (zjednotenie). Ide o položky konkrétneho slovníka, ktorý radí slová podľa súčtu číselných hodnôt ich písmen.'],
 ['Prvý obraz Genezis','V zápise בראשית ברא אלהים את השמים ואת הארץ možno bez medzier napočítať 28 písmen v siedmich slovách. Tu rátame písmená. Nie je to rovnaká operácia ako pri počítaní hebrejských hodnôt.']
],[D,ref('Perfect Number · MathWorld',math+'PerfectNumber.html'),ref('Sefaria · בראשית','https://www.sefaria.org/Genesis.1.1?lang=bi')],'den slovo',303)
add('celo','Písmo','Meno na čele','scarab','V Zjavení 14 sa čítanie začína tým, čo Ján vidí, a pokračuje tým, čo počuje.',[
 ['Pohľad a spev','Na vrchu Sion stojí zástup. Text uvádza počet, mená na čelách, hlas z neba a pieseň, ktorú sa treba naučiť. Pomenovanie zvonka a osvojenie piesne zvnútra sú odlišné úkony.'],
 ['Carlsonov krok','Pri 1:29:23 Carlson kladie otázku, či sa pravidelné štúdium čísel môže stať spôsobom vnímania. To je jeho čítanie motívu čela. Skús si pri druhom čítaní všímať iba slovesá počúvania, učenia a nasledovania.']
],[B('Zjavenie 14,1 – 5','zj',14),video('Meno na čele',5363)],'mesto babylon',5363)
add('babylon','Písmo','Kto narieka nad Babylonom','scarab','Po výzve vyjsť z mesta nasledujú hlasy ľudí, ktorí jeho zánikom strácajú obchod.',[
 ['Čítaj zoznam až do konca','V Zjavení 18 sa rozprávanie pozastaví pri tovare. Zlato, látky, vône, potraviny, dopravné prostriedky. Na konci zoznamu sa ocitne aj človek. Poradie je súčasťou významu.'],
 ['Druhé mesto','V Zjavení 21 sa drahokamy objavia znovu. Teraz sa z nich stali základy mesta. To isté slovo môže označiť predmet predaja aj niečo, na čom sa stavia. Zmenila sa úloha materiálu vo vzťahu k ľuďom.']
],[B('Zjavenie 18,4 a 11 – 19','zj',18),B('Zjavenie 21,18 – 21','zj',21)],'mesto celo',5190)
add('mesto','Písmo','Mesto zmerané človekom','sun','Kto je na jednej strane meradla a kto na druhej? Zjavenie túto otázku položí uprostred opisu Nového Jeruzalema.',[
 ['Pôdorys a výška','Zjavenie 21,16 uvádza rovnakú dĺžku, šírku aj výšku mesta. Štvorec na papieri zachytí len dve z nich. Pri pokuse o priestorovú rekonštrukciu pribudne tretí rozmer. Kocka je možné znázornenie tohto čítania.'],
 ['Sedemnásty verš','Pri hradbe sa v texte stretáva ľudská miera s rukou anjela. V symbolickom čítaní je pozoruhodné, že prostredníci používajú spoločné meradlo. Pri historickom prepočte treba navyše určiť, akú dĺžku malo v danom preklade štádium alebo lakeť.']
],[B('Zjavenie 21,15 – 17','zj',21),video('Ľudská miera',5832)],'mierka babylon',5820)
add('kruzidlo','Geometria','Dva stredy','sun','Ruka si môže zapamätať polomer bez toho, aby poznala jeho číselnú hodnotu.',[
 ['Prvý ťah','Zvoľ bod A a nakresli kružnicu. Označ na nej B. Bez zmeny roztvorenia postav hrot do B a nakresli druhú. Každý stred sa teraz nachádza na obvode druhej kružnice.'],
 ['Čo priniesol druhý ťah','K obom stredom pripoj jeden z priesečníkov. Všetky tri dĺžky sú rovnaké, preto vznikol rovnostranný trojuholník. Keď zabudneš číslo, postup stále funguje. Ak zmeníš otvorenie kružidla, výsledok už nebude ten istý.']
],[ref('Euklides · Základy I.1','https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI1.html')],'kamen geometria',3731)
add('kamen','Alchýmia','Kameň a kružidlo','scarab','Na Maierovej rytine je nástroj priamo v ruke postavy. Pri prechode z hotového znaku späť ku kresleniu sa z obrazu stane návod.',[
 ['Štyri obrysy','V embléme XXI diela Atalanta fugiens je dvojica v kruhu, okolo neho štvorec, trojuholník a ďalší kruh. Výklad vo Furnace and Fugue identifikuje kresliacu postavu ako Herma Trismegista.'],
 ['Opačný smer','Začni vonkajším kruhom. Vždy odober len poslednú vrstvu. Ak začneš namiesto toho v strede, pri každom kroku niečo pridávaš. Obrázok na konci môže vyzerať rovnako, ale v oboch smeroch od človeka žiada inú prácu.']
],[ref('M. Maier · Emblém XXI, reprodukcia','https://commons.wikimedia.org/wiki/File:Michael_Maier_Atalanta_Fugiens_Emblem_21.jpeg'),ref('Furnace and Fugue · Weight, Number, Measure, obr. 5','https://www.furnaceandfugue.org/essays/bianchi/')],'kruzidlo hermes',null,'back')
add('jung','Psychológia','Čierne knihy a červená kniha','cave','Medzi prvým zápisom a knihou pre druhého človeka je práca, ktorú v hotovom diele ľahko prehliadneme.',[
 ['Začiatok','Jung v roku 1913 vedome ponechal priestor fantázii a zaznamenával jej priebeh. Postup neskôr pomenoval aktívnou imagináciou. Nie je jedno, či čítame prvý zápis, neskorší komentár alebo výtvarnú podobu.'],
 ['Návrat k materiálu','Z vybraných záznamov v Čiernych knihách vznikal rukopis Liber Novus, rozšírený o výklady a lyrické spracovanie. Pri čítaní možno skúsiť oddeliť opis obrazu od toho, čo si o ňom autor myslí až potom.']
],[J],'skarabeus zapis')
add('liber-al','Hermetizmus','Liber AL vel Legis','scarab','Tri kapitoly, tri polohy hlasu. Najskôr sa zorientuj v tom, kto hovorí a kde je miesto čitateľa.',[
 ['I · Nuit','Pri I:3–6 sa pohľad presúva medzi hviezdou, číslom a stredom. Pri I:36 a I:54 si všimni, čo sa má zachovať pri prepise. Ak sa zámerne uchová aj nezvyčajná forma, nie je možné bez následku automaticky opraviť každý znak.'],
 ['II · Hadit','II:2–8 mení pozíciu pozorovateľa vo vzťahu k stredu. V II:75–76 zostáva číselný a písmenový rad pre ďalšieho čitateľa. Porovnaj, čo je skutočne napísané, s tým, čo prišiel doplniť komentátor.'],
 ['III · Ra-Hoor-Khuit','Pri III:39 a III:47 sleduj pokyny k rukopisu, jeho vyhotoveniu a reprodukcii. Keď sa význam viaže na polohu znaku, k textu treba priložiť aj podobu stránky.']
],[AL,ref('The Equinox I/10 · dobová tlač','https://keepsilence.org/the-equinox/1.10/liber-l_low.pdf#page=3')],'zapis vola naspat',null,'liber')
add('zapis','Hermetizmus','Liber E · Denník cvičenia','hermes','Výsledok získa čitateľa až vtedy, keď dokáže obnoviť podmienky, v ktorých vznikol.',[
 ['Pred začiatkom','V prvej časti Liber E sa má zaznamenať aj miesto, čas, okolnosti a možné chyby. Zápisník preto nevzniká až pri úspechu. Začína sa ešte pred ním.'],
 ['Kedy sa zhodneme','V druhej časti rozlíš doslovnú zhodu predpovede s kartou od symbolickej podobnosti. Ak pravidlo zmeníme až po vytiahnutí karty, zmenili sme aj otázku. Podobný rozdiel je medzi presným súčtom uhlov a výkladom jeho hodnoty.']
],[ref('Liber E, I–II · The Equinox I/1',eq+'1.1/liber-exercitiorum_low.pdf#page=3')],'skuska naspat')
add('naspat','Hermetizmus','Liber ThIShARB · Opačne','hermes','Zápis sa dá mechanicky otočiť za sekundu. Človeku trvá dlhšie, kým obráti smer pozornosti.',[
 ['Od výsledku k podnetu','V prvej metóde sa cvičí aj spätný postup. Pri návrate od posledného činu k predchádzajúcim treba zakaždým obnoviť, čo bolo ešte len otvorené.'],
 ['Dva pokusy','Obráť poradie písmen v slove. Potom skús odzadu prerozprávať posledných päť minút. V prvom prípade sa zmení usporiadanie znakov. V druhom sa ukáže, ktoré chvíle si vôbec zachytil.']
],[ref('Liber ThIShARB, §§ 7–19 · The Equinox I/7',eq+'1.7/liber-thisarb_low.pdf#page=5')],'theuth kamen',null,'back')
add('vola','Hermetizmus','Liber II · Vôľa a smer','cave','Práve teraz môžem chcieť veľa vecí. Čo z nich vydrží dosť dlho, aby to určilo smer mojej práce?',[
 ['Od výroku k rozhodnutiu','V Liber II Crowley odlišuje zistenie vlastnej vôle od konania podľa každého okamžitého želania. Pri čítaní sleduj poradie: najskôr potrebujem zistiť, čo je mojím smerom, až potom viem, či sa ním pohybujem.'],
 ['Ako to pozorovať','Zvoľ si jednu prácu. Polož vedľa seba prvé zadanie, poslednú vykonanú vec a najstaršie rozhodnutie, ktoré stále platí. Ktorá z troch viet najpresnejšie určuje, kam sa pohybuješ?']
],[ref('Liber II · The Message of the Master Therion',eq+'3.1/liber-ii_low.pdf#page=3')],'liber-al zapis')
add('liber-o','Hermetizmus','Liber O · Sústreďovanie','scarab','Čo robia v jednej miestnosti vôňa, farba, číslo a geometrický obraz?',[
 ['Jedna predstava','Druhá časť opisuje výber viacerých podnetov, ktoré pozornosť vracajú k jednej myšlienke. Dôležité je, čo si človek cez predmet vybaví. Samotné nahromadenie predmetov ešte nevytvára vzťah.'],
 ['Prečo vlastné prevedenie','V bodoch 4 a 5 má svoje miesto aj postup, ktorému autor rozumie a ktorý si sám usporiadal. Skús preniesť postup do iného priestoru. Ktorá časť bola osobná a ktorú dokáže zopakovať iný človek?']
],[ref('Liber O, II.4–5 · The Equinox I/2',eq+'1.2/liber-o_low.pdf#page=7')],'liber-al jung')
extend(add)
export const paths=[
 ['Hlas, ktorý prechádza medzi ľuďmi','hermes','theuth','Kto ponesie význam ďalej, keď pôvodný hovoriaci odíde?'],
 ['Prvý deň a posledné mesto','den','mesto','Porovnaj rytmus, ktorý ešte nemá nebeské hodiny, s mestom, ktoré už nepotrebuje ich svetlo. Čítaj aj Zj 21,23.'],
 ['Dve cesty k číslu 6 480','geometria','rok','Zachovaj pravidlo merania, potom zmeň jedinú premennú. Ktorá z hodnôt sa pohne?'],
 ['Okno a obraz','jaskyna','skarabeus','Prvý človek sa obráti k svetlu. Druhý sa otočí za zvukom. V oboch príbehoch sa rozhoduje o tom, či sa pozorovateľ pohne.'],
 ['Obraz a pracovný zápis','jung','zapis','Čo muselo zostať zaznamenané, aby bolo možné aj po rokoch odlíšiť zážitok od jeho výkladu?'],
 ['Kruh okolo kruhu','kamen','kruzidlo','Ktoré vzťahy dokážeš znovu zostrojiť bez toho, aby si poznal pôvodný rozmer?'],
 ['Smer čítania','naspat','pamat','Ako sa líši opačné poradie písmen od cesty späť k prvému rozprávačovi?'],
 ['Hodnota jedného znaku','cislo','slovo','Raz spočítaj písmená a druhýkrát ich číselné hodnoty. Kedy je naozaj zachovaný ten istý vstup?']
]

