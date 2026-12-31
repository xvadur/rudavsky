export const address='rudavsky.xvadur.com'
export const seal='MOC.rudavx.xvadur.www->-||-.AlefAlefAlef'
export const stops=[
 ['ČAU','ZLO','UAČ','Čau, Zlo.','V duchu vyslovím jedno slovo. V tej chvíli ním myslím všetko, čo pod ním poznám.'],
 ['AHOJ','DOBRO','JOHA','Otočím sa ja.','Rukou hneď nato napíšem Dobro. Teraz ho čítam.'],
 ['DOBRO','AHOJ','DOBRO','Ahoj, Adam.','Slnko si s Mesiacom vymenilo miesto. Prsty sa na hladine nepustili.']
]
export const hebrew=[
 ['א','alef','1','Jedno písmeno. Tri samostatné alefy dávajú 1 + 1 + 1 = 3.'],
 ['אלף','alef','111','Keď rozpíšeš meno písmena, čítaš alef, lamed, koncové pe. Hodnoty 1 + 30 + 80 dávajú 111. Tri také mená dávajú 333.'],
 ['טוב','tov','17','Dobré. Sprava čítaš tet, vav, bet. Počítaj 9 + 6 + 2.'],
 ['כי טוב','ki tov','47','„Že je dobré.“ Kaf a jod pridajú 20 + 10 k hodnote 17. V Gn 1,4 sa tieto slová vzťahujú na svetlo.'],
 ['ספירות','sefirot',null,'Jednotné číslo je sefira. V Sefer Jecira 1,2 sa desať sefirot belima uvádza vedľa dvadsiatich dvoch písmen. Písmená sa členia na tri matky, sedem dvojitých a dvanásť jednoduchých.']
]
export const subjects=[
 ['stopa','Záznam','Čas, v ktorom prišla správa.'],
 ['obraz','Obraz','Číslo je na papieri alebo na displeji.'],
 ['cin','Rozhodnutie','Niekto na okamih počká alebo ho označí.'],
 ['strih','Poloha','Čas je adresou vo vnútri záznamu.']
]
// Dates are events / retrospective readings; never infer a capture time from a filename.
export const knots=[
 ['gen','19. 12.','Genezis','stopa','02:22:12','V rozhovore o Genezis je 02:22 časom prijatia otázky. Vtedy ešte nemuselo ísť o tému rozhovoru.','oko'],
 ['bud','26. 12.','Medzera','obraz','2 22','Na zábere o 02:21:47 šípka mieri do medzery medzi číslicami. Dve červené bodky vidno na inom zábere o 02:23:35.','bodka'],
 ['foto','26. 12.','Obraz obrazu','stopa','02:22:07','Medzi dvomi stavmi kresby zachytáva ďalší záber predchádzajúcu fotografiu na displeji.','teseract'],
 ['rubin','31. 12.','Rubín','obraz','2:22','Na znovu predloženom liste vedie od šesťuholníka cez slučku zvislá šípka do medzery v čase. Dátum patrí návratu k listu.','rubin'],
 ['komentar','28. 12.','Čakanie','cin','17:38:23','Pri zábere obrazovky so značkou 2:22 autor vysvetlil, že si na ňu počkal. Správa o čakaní má svoj vlastný čas.','pozornost'],
 ['cas','29. 12.','Pred časom','cin','02:19:44','Do zápisu prišlo „02:22“ skôr, než hodiny ukázali 02:22. V prepise je aj veta „Čakám do 02:22“.','kronos'],
 ['justice','29. 12.','Justice','obraz','02:21:04','Na prijatej fotografii je pod kartou VIII · Justice fialové 2:22. Do celej minúty na hodinách chýbalo 56 sekúnd.','oko'],
 ['odcet','29. 12.','Odpočet','stopa','02:22:23','Čas odčítaný na počítači sa líši od času správy, v ktorej sa neskôr objavil. Jeden okamih zanechal viac stôp.','kronos'],
 ['hudba','29. 12.','Kotva 3','strih','142 s','V odkaze na koncert je 2:22 pozícia prehrávania. Tá istá hodnota označí miesto pri každom návrate k záznamu.','loop'],
 ['perioda','29. 12.','Perióda','strih','142 mod 19 = 9','V Samuelovom modeli je jedna slučka dlhá 19 sekúnd. Po siedmich celých obehoch ostáva deväť sekúnd.','nekonecno'],
 ['prva','23. 12.','Páka','cin','06:04:31','V prvej vete už bolo slovo moc. Pri hľadaní jediného slova prešli odpovede cez páku, dosah a účinok. Na konci sa vrátili k moci.','golem'],
 ['jedenast','23. 12.','11:11','obraz','11:00:52','Značka 11:11 stojí na začiatku správy prijatej o 11:00:52. V neskoršom návrate ju Adam spojil s hľadaním slova moc.','pozornost'],
 ['moc','28. 12.','Moc','stopa','02:22:02,962','O 02:18:46 sa pri čísle 111 vrátila spomienka na páku a 11:11. Odpoveď o moci prišla o 02:22:02,962. Je to čas odpovede, nie čas vzniku otázky.','mos'],
 ['adresa','31. 12.','.com','obraz','11:11','Na konci adresy rudavsky.xvadur.com číta Adam odzadu MOC. Čas 11:11 pripísal k okamihu rozpoznania. Vlastný rozvinutý podpis už nie je mechanickým prepisom adresy.','xvadur'],
 ['jung','22. 12.','Jung','stopa','02:22:07','Pri otázke na Junga a Freuda nesie čas 02:22 priebežná odpoveď. Samotné číslo vtedy nebolo témou.','oko'],
 ['navrat','31. 12.','Ďalší návrat','cin','2:20 → 2:22','V poznámke k 2:20 vznikla otázka: S čím sa už spája 2:22? Z otázky vznikla táto sieť. Správa prišla o 02:42:17.','integracia']
]
export const bridges=[['prva','jedenast'],['jedenast','moc'],['prva','moc'],['moc','adresa'],['jedenast','adresa'],['navrat','adresa'],['jung','gen'],['bud','foto'],['bud','rubin'],['cas','justice'],['justice','odcet'],['komentar','cas'],['hudba','perioda'],['navrat','bud'],['navrat','cas'],['navrat','hudba'],['gen','foto']]
