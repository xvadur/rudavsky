# Atlas XVADUR · Geometria času

Prvé samostatné verejné vydanie Atlasu XVADUR. Spája Adamov inventár znakov, knižnicu čítaní a priestorové diela, ktoré môže návštevník sám rozhýbať.

[Otvoriť atlas](https://rudavsky.xvadur.com/) · [Inventár symbolov](https://rudavsky.xvadur.com/#/symboly) · [Knižnica](https://rudavsky.xvadur.com/#/kniznica)

- [Autogrimoár · 231 brán](public/autogrimoar/README.md) — veta, sila príkazu, tarot a mená, pečať a spätné čítanie. Trasa `#/autogrimoar` po zostavení atlasu.
- [Integrácia](https://rudavsky.xvadur.com/#/integracia) — sedem minút vpísaného času v ôsmich vrstvách. Pohyb trvá 4,047 sekundy, čo je odstup medzi prijatím dvoch správ.
- [Levicorpus](https://rudavsky.xvadur.com/#/levicorpus) — priestorová kresba v siedmich rovinách a [sieť súvislostí](https://rudavsky.xvadur.com/#/222).
- [Ľavá ruka](https://rudavsky.xvadur.com/#/ruka) a [Emócie I](https://rudavsky.xvadur.com/#/diela) — kresba v čase a kinetická plastika.

## Autorstvo

**Adam Rudavský / XVADUR** — koncepcia, pôvodné kresby, pomenovania znakov, umelecké zadania a výber tém. **Sol** — spracovanie hesiel a matematické čítanie stredu Integrácie. **Golem7:Main** — sprievodné texty, matematické vizualizácie, priestorová kresba a kód. Podrobnosti a odkazy na pôvodné vydania sú v časti [Autorstvo](https://rudavsky.xvadur.com/#/autorstvo).

## Spustenie zo zdroja

Použi Node.js 22.12+ alebo novšiu verziu kompatibilnú s Vite 8.

```sh
npm ci
npm test
npm run build
npm run preview
```

Na živý náhľad úprav použi `npm run dev`. Zostavenie do `dist/` obsahuje len verejnú edíciu. Na zostavenie netreba súkromné zdroje, prihlásenie ani API kľúč.

Po `npm ci` možno príkazom `node scripts/levicorpus-offline.mjs` vytvoriť `diela/Levicorpus.html`. Tento súbor otvoríš bez servera; odkazy mimo samostatnej edície vedú na živý atlas.

Repozitár obsahuje zdroj verejnej edície, nie osobný denník ani pracovný archív. K tomuto vydaniu nie je pridaná otvorená licencia.
## 91 : 91 · 31. december 2026

- [Chrám](https://rudavsky.xvadur.com/#/showcase) · jeden model podľa výkresov 47 a 67 z Veľkej lóže z 5. októbra. Jednotný násobok 20/3, hlavná loď 160 × 80 × 60 m, mozaika 40 × 50 m. Pohyb myšou alebo dotykom, výber 8 kamier šípkami a priamo zo spodnej lišty, priblíženie, deň/noc a 91 kamienkov. 3D busta Homéra: [SMK, KAS210, CC0](https://commons.wikimedia.org/wiki/File:Ubekendt,_Portr%C3%A6t_af_Homer_8_%C3%A5rh_fKr_,_gr%C3%A6sk_digter,_,_KAS210,_Statens_Museum_for_Kunst,_3D_model.stl). Obrysy súše: Natural Earth. Projekt Blender a GLB sú v pracovnom diela/, nie v publikovaných súboroch.
- [Hodiny](https://rudavsky.xvadur.com/#/hodiny) · Samuelov obeh DOBROAE z 28. 12. 2026 23:00:00 SEČ s časom Europe/Bratislava. Dĺžka 19 s, štyri štvrťfázy, variant 3 + 16 a Samuel 1–16–16–1. Šestnásť polí novej mozaiky namiesto zdrojových snímok. Záznam 23:23 trvá 21 s od prvej bodky po začiatok ďalšieho obehu.
- [Sieť](https://rudavsky.xvadur.com/#/222) · tento priestorový graf nahradil plochú schému. 178 uzlov, 397 vzťahov, 3D pružinové rozloženie a zmena mierky cez OrbitControls. Zdroje, čítania a heslá sa pridávajú automaticky cez atlasGraph.js. Nové texty: Palenque, Tolima, Tampa, Everest a alef. Značky 02:22 sú aj naďalej redakčné uzly; hrana ukazuje súvislosť, nie príčinu.
- [Váha slova](https://rudavsky.xvadur.com/#/vyhrazky) · desať ilustrácií v piatich dvojiciach, ovládanie šípkami, zväčšenie a priame cesty 1–10. Vety sú citáty, výtvarná a literárna vrstva je neskoršie čítanie.
- Samostatný súbor `diela/Levicorpus.html` od tejto verzie obsahuje aj chrám, všetky obrázky a obe sústavy hodín, lokálne výklady, heslá a 3D sieť. Ostatné diela a pôvodné internetové pramene sa otvárajú odkazom. Zdroj pre offline zostavenie je `scripts/levicorpus-offline.mjs`.
