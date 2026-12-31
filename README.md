# Atlas XVADUR · Geometria času

Prvé samostatné verejné vydanie Atlasu XVADUR. Spája Adamov inventár znakov, knižnicu čítaní a priestorové diela, ktoré môže návštevník sám rozhýbať.

[Otvoriť atlas](https://rudavsky.xvadur.com/) · [Inventár symbolov](https://rudavsky.xvadur.com/#/symboly) · [Knižnica](https://rudavsky.xvadur.com/#/kniznica)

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
