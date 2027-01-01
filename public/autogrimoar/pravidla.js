/* XVADUR 231. Toto je vrstva autorských rozhodnutí, nie prepis prameňov.
 * zámer | korene slov | karta | obraz | prvý úkon | pozorovateľný návrat | otvorená otázka
 * Priraďuj podľa významu, nie podľa čísla. Väzbu karta → dekan → dvojica už počíta engine.js. */
const PRAVIDLA = [
 ['Hlas','hlas slov jazyk kremik kremyk kremen stroj algoritm cipu cipov prikaz zaklin prekli grimoar vyrok citac hovori poviem povi pisem napisa kniha basen spev tvor text piesen metal rec vyslov','W2','hlas z popola','poviem svoju vetu nahlas bez vysvetľovania','poslucháč vlastnými slovami vráti jej zmysel','Čie slová by zostali, keby si odložil vypožičané mená?'],
 ['Sloboda','slobod pút puta pútá hranic odist odchod unik uvoln oslobod zlom retaz kluc','S8','otvorenú bránu','pomenujem jednu vec, ktorej dnes poviem nie','jedna hodina zostane v mojich rukách','Ktoré dvere držíš zavreté z vlastnej strany?'],
 ['Pokoj','pokoj mier zmier ticho tich spim spanok pokojny domov odpocin oddych samota pokojne','S2','ticho medzi údermi','odložím jeden zdroj hluku','minútu počujem miestnosť bez zásahu','Čo bude počuť, keď utíchne posledná odpoveď?'],
 ['Láska','lask miluj lubim blizk vztah spoj blizkost brat priatel niekoho srdc radost','C2','dve otvorené dlane','vyslovím ponuku a počkám na slobodnú odpoveď','nechám zaznieť aj nesúhlas','Čo môže rozhodnúť iba druhý?'],
 ['Pamäť','povodn spomien pamat zabud zaznam zapis archiv zazit vrati vrat navrat minulos histori dennik predtym cas vcer','C6','niť cez dva časy','otvorím pôvodnú vetu vedľa dnešnej','ukážem presné slovo, ktoré sa zmenilo','Čo si vtedy ešte nemohol vedieť?'],
 ['Poznanie','vedi vie chape pochop pravd vede vedom pozn zdroj domysl zist vidim uvid pozor hlad zmysel otazk skum tajom mudr rozumi ucim mysli dokaz','S6','ostrie rozlíšenia','zapíšem, čo očakávam pred otočením obrazu','odlíšim predpoveď od výsledku','Ktorý výsledok by zmenil tvoj názor?'],
 ['Stavba','postav chram plan dieln prac urob stav vytvor vyrob program stroj cip budov dom firma architekt peniaz zarob bohat podnik','P3','kameň pod rukou','zostavím jeden funkčný diel','niekto ho použije bez môjho návodu','Čo bude fungovať aj po tvojom odchode?'],
 ['Premena','premena premen zmen alchym zroden zrodit ohen prechod premenit zanik zaciat novy nova vznik','P2','koleso premeny','vymením jedinú podmienku','porovnám stav pred zmenou a po nej','Ktorá vlastnosť prežije otočenie?'],
 ['Odvaha','strach odvaha odvah boji neboj risk moc sil vytrv presad boj zvitaz vyhr rozhod','W7','plameň proti vetru','vykonám najmenší vratný krok','viem pomenovať jeho skutočný následok','Čoho sa bojíš a čo z toho už nastalo?'],
 ['Svedectvo','slav vidiet ukazujem kamera natac film svet divak publikum tvorba scen vystup obraz svetl','W6','oheň pred očami','ukážem aj okamih pred výsledkom','divák vie opísať, čo videl bez môjho komentára','Čo by si bol ochotný ukázať aj pri neúspechu?'],
 ['Zármutok','smrt zomre strata bolest smut smutok zial koniec lutujem plac slzy chyba chybaš rozluck','S3','stôl s voľným miestom','zachytím jeden detail bez dodatočného príbehu','ostane spomienka, ktorú rozpoznám','Čo chceš uchovať bez toho, aby si to musel opraviť?'],
 ['Tvar','kruh bod kresl hviezd geometr mandal pentagram kock teser tesser trojuhol meraj mierk pomer tvar priesto uhol pohlad perspektiv','P8','čiaru medzi dvoma bodmi','nakreslím tie isté body v inom poradí','nájdem miesto, kde sa stopy rozchádzajú','Čo sa zmenilo v obraze a čo iba v tebe?'],
 ['Rytmus','gong rezon zvuk rytm hudb ton vibr kmit frekven vlna pocuj pocuv','W8','kruh po údere','vypočujem si jeden úder až do ticha','zaznamenám, kde a kedy sa zmenil dozvuk','Ozval sa ďalší úder alebo ešte doznieva prvý?'],
 ['Rovnováha','spravod rovnovah rovna rovno dlh vah sud vyrovn peniaze odmen delit delen','P6','váhy bez závažia','použijem rovnakú mieru na oba prípady','viem ukázať obidve strany porovnania','Prijal by si ten istý súd po výmene miest?'],
 ['Voľba','vola volim vyber moznost cesta smer vychod rozhod cestovat hladam idem ciel prah ist','W3','horizont troch ciest','vyberiem jednu cestu a pomenujem, čo nechávam otvorené','rozpoznám, kam ma prvý krok doviedol','Čo je tvoje rozhodnutie a čo zvyk?'],
 ['Spojenie','spolu tim komun rodin lud clovek vzt vztah kontakt prepoj prenos komunikacia','P10','most cez dve brehy','odovzdám jedinú vetu druhému človeku','vráti mi ju jeho vlastným obrazom','Čo sa počas prenosu zachovalo?']
]
// Heslá sú stručné čítania motívov z jednotlivých čísel Goetie, nie prísľuby účinku.
const MOTIVY = [
 'neviditeľnosť a ústup z pohľadu','reč a návrat toho, kto odišiel','hľadanie stratených vecí','učenie a hlasy minulosti','skrytá príčina a mechanické umenie','príťažlivosť cudzieho majetku','minulosť a zmierenie sporov','reč zvierat a odkryté poklady','poznanie umení a skrytých vecí','filozofia, byliny a prírodopis','otázka a zmierenie','odhalenie túžby',
 'prudká príťažlivosť','luk, šíp a trvajúci spor','skryté veci a vývoj stretu','telesná túžba a premena podoby','zmena podoby a zmier medzi ľuďmi','kamene, byliny a ďaleká cesta','vzájomná náklonnosť','poklady a poznanie času','astronómia a vlastnosti kameňov','odvaha a dôvtip','oheň a dôvtip','výrečnosť a obnovená povesť',
 'umenia a ničivé dôsledky','výrečnosť a bohatstvo','rétorika a jazyky','odpovede, pri ktorých treba rozlišovať lož','otázky pôvodu a minulosť','jazyky a dobré meno','pamäť, logika a etika','počty, remeslá a geometria','filozofia a prenos z miesta na miesto','búrka, blesk a odpoveď','stret a vernosť','hviezdy, byliny a kamene',
 'hlas vtáka a poézia','veže a ich vybavenie','stavba a úmysly iných','odňatie hodnosti a zmierenie','vietor a more','vody a lode','opevnenia a vysoké veže','odňatie zmyslov a vrátenie vecí','múry a odkrývanie skrytého','hviezdy, drevo a pamiatka mŕtvych','náklonnosť a priateľstvo','rozum a premena kovov',
 'zvuk vôd a geometria','logika, reč a astronómia','viaceré tváre a dôvtip','astronómia a slobodné umenia','hlasy tvorov a spor','filozofia a otázky predkom','pravdivosť odpovede a priazeň','ukryté predmety a čas','premenlivý obraz seba','astrológia a poklady','pohyby neba a postavenie','remeslo a vedy',
 'premena vody a kovu','skryté poklady a hady','rozkol a nebezpečenstvo','minulosť a hranice dôvery','geometria a meranie','gramatika, logika, rečníctvo a hľadanie','zvuk nástrojov a pohyb stromov','priazeň a hodnosti','hviezda v pentakli, vtáky a kamene','rýchlosť prenosu a hľadanie','mnohé tváre a myšlienky','odhalenie krádeže a návrat vecí'
]
const PROFILES = [
 ['Blázon','vykroč bez hotovej mapy'],['Mág','spoj meno s úkonom'],['Veľkňažka','nechaj otázku chvíľu bez odpovede'],['Cisárovná','daj vznikajúcej veci priestor'],['Cisár','urči rozsah svojej zodpovednosti'],['Hierofant','rozlíš naučené pravidlo od jeho účelu'],['Milenci','rozpoznaj, čo spájaš a čo tým meníš'],['Voz','udrž jeden smer medzi protichodnými ťahmi'],['Žiadostivosť','daj túžbe vedomý smer'],['Pustovník','posvieť si na jediný detail'],['Šťastie','sleduj, čo sa vracia v premenách'],['Vyrovnanie','použi na seba rovnakú mieru'],['Obesenec','otoč vlastnú perspektívu'],['Smrť','dovoľ jednej forme skončiť'],['Umenie','zmiešaj rozdielne zložky v presnej miere'],['Diabol','nájdi väzbu, ktorej hovoríš sloboda'],['Veža','prever, na čom drží stavba'],['Hviezda','nájdi smer aj v diaľke'],['Mesiac','rozlíš odraz od jeho pôvodu'],['Slnko','ukáž, čo bolo v tieni'],['Aeón','zmeň meradlo aj so spôsobom čítania'],['Vesmír','pozri sa spätne na celé dielo']
]
const SUITS={W:['palíc','oheň','činu'],C:['pohárov','voda','citu'],S:['mečov','vzduch','úsudku'],P:['diskov','zem','hmoty']}
const MINORS={
 W:['Prameň ohňa','Vláda','Cnosť','Zavŕšenie','Zápas','Víťazstvo','Odvaha','Rýchlosť','Sila','Útlak'],
 C:['Prameň vody','Láska','Hojnosť','Prepych','Sklamanie','Potešenie','Nestriedmosť','Ľahostajnosť','Šťastie','Nasýtenie'],
 S:['Prameň vzduchu','Mier','Žiaľ','Prímerie','Porážka','Veda','Márnosť','Zásah','Krutosť','Skaza'],
 P:['Prameň zeme','Zmena','Dielo','Moc','Starosť','Úspech','Neúspech','Rozvážnosť','Zisk','Bohatstvo']
}
const DETAILS={
 W:['zapáľ prvý podnet','pýtaj sa, nad čím naozaj vládneš','preveď zámer do činu','dokonči rozrobenú vec','oddeľ tvorivé napätie od hádky','unes aj pohľad druhých','postav sa za vec aj bez presily','sleduj prenos medzi dvoma miestami','chráň zdroj vlastnej sily','rozpoznaj, čo ťa tlačí k zemi'],
 C:['daj pocitu nádobu','nechaj druhému vlastnú odpoveď','rozdeľ sa o prebytok','preskúmaj cenu pohodlia','pomenuj nesplnené očakávanie','vráť sa k tomu, čo bolo dobré','skontroluj, či sa potešenie nemení na únik','všimni si, čo už nevyživuje','povedz, čo ti stačí','zastav prúd, keď je nádoba plná'],
 S:['vyslov presné rozlíšenie','nechaj dve strany dohovoriť','priznaj dôvod smútku','odlož boj, nie otázku','odlíš prehru od vlastnej hodnoty','zmeň jednu vec a pozoruj rozdiel','prever účel ďalšieho pokusu','odstráň jeden rušivý vstup','neobráť presnosť proti sebe','rozober chybný predpoklad'],
 P:['polož prvý kameň','sleduj, čo ostane pri zmene','daj práci overiteľný tvar','stanov hranicu vlastníctva','spočítaj skutočné náklady','porovnaj dávanie a prijímanie','vyber, čo už nebudeš živiť','dovoľ detailu dozrieť','všimni si spoločný vklad','sprístupni výsledok druhým']
}
const HOURS=['Barim · Samuel / Samael','Cevorym · Anael','Dansor · Vequaniel','Elechym · Vathmiel','Fealech · Sasquiel','Genapherim · Saniel','Hamarym · Barquiel','Jafanym · Osmadiel','Karron · Quabriel','Lamarhon · Oriel','Maneloym · Bariel','Nahalon · Beratiel','Omalharien · Sabrathan','Panezur · Tartys','Quabrion · Serquanich','Ramersy · Jefischa','Sanayfar · Abasdarhon','Thaazaron · Zaazenach','Venaydor · Mendrion','Xymalim · Narcoriel','Zeschar · Pamyel','Malcho · Iassuarim','Aalacho · Dardariel','Xephan · Sarandiel']
const WINDS=[['Východ','Carnesiel'],['Juh','Caspiel'],['Západ','Amenadiel'],['Sever','Demoriel']]
const ZODIAC=['Baran','Býk','Blíženci','Rak','Lev','Panna','Váhy','Škorpión','Strelec','Kozorožec','Vodnár','Ryby']
const PLANETS={Mars:'Mars',Venus:'Venuša',Sun:'Slnko',Moon:'Mesiac',Jupiter:'Jupiter',Saturn:'Saturn',Mercury:'Merkúr'}
// Dvanásť polôh latinského Almadelu podľa porovnávacej tabuľky J. H. Petersona.
const ALTITUDES=[
 ['Thaor','Adonay','biela'],['Corona','Heloym','ružová'],['Heremon','Pius','žltá'],['Pantheon','Helyon','azúrová'],['Bym','Heloy','zelená'],['Noym','Hely','fialová'],['Baffor','Yoth','holubičia'],['Decor','Beth / Heth','pávia'],['Saphet','Agla','zelená a modrosivá'],['Bastra','Tetragramathon','priesvitná'],['Saruech','Saday','vlastná voľba'],['Elyzan','Ya','biela, zelená a červená']
]

// Vlastný slovenský register. Nejde o preklad rituálov ani o texty piesní.
const KOV = [
 'aj keby mi vzali javisko, z hrdla mi ho nevezmú',
 'kľúčom je ruka, ktorá sa konečne otvorí',
 'nech železo zvoní, kým v ňom nezostane ticho',
 'nech druhá dlaň zostane slobodná aj v mojej',
 'čo zhltol čas, vyrazím po písmene do kovu',
 'radšej praskne moje zrkadlo, než by malo klamať',
 'nech prvý úder zaznie skôr než posledný sľub',
 'v peci odkladám starý tvar, nie vlastné meno',
 'strach smie kráčať so mnou, nie predo mnou',
 'aj keby zhasli všetky svetlá, svedok zostane',
 'tvoje miesto nevyplním cudzím menom',
 'pohnem očami a z kruhu vyrastie chrám',
 'keď stíchne gong, ešte stále sa chveje podlaha',
 'na oboch miskách nech leží ten istý kameň',
 'kam položím nohu, tam sa rozdelí cesta',
 'z tisícich hlasov nech nevypadne ten najtichší'
]
