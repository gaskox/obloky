# Obloky.sk: landing page

Statická stránka (HTML, CSS, JS), bez build kroku. Postavená podľa design handoffu v `../_design-v2/` (README.md a FLOW.md).

## Súbory
- `index.html`: vstupná obrazovka (jedna otázka) aj hlavná stránka. Hlavná stránka je celá v HTML, vstup je vrstva navrchu.
- `styles.css`, `script.js`: vzhľad a správanie (vstup, menu, formulár, pás log, recenzie).
- `assets/`: fotky, logá, logo Obloky.

## Spustenie lokálne
```bash
cd obloky-sk
python3 -m http.server 8000
```
Otvor http://localhost:8000. Odoslanie formulára lokálne zlyhá (žiadny server ho neprijme), na Netlify funguje.

## Nasadenie (Netlify)
Formulár je pripravený pre Netlify Forms (`data-netlify="true"`, honeypot `bot-field`, skryté pole `objekt`). Po nasadení nastav v Netlify e-mailovú notifikáciu na formulár `dopyt`.

## Pred ostrým spustením
- Zmaž `<meta name="robots" content="noindex, nofollow">` v `index.html`.
- Doplň všetky `[DOPLNIŤ: ...]` (hľadaj v `index.html`): telefón, e-mail, firma a IČO, meno a fotka predajcu, dni montáže, záruka, dotácia.
- Telefón: odkazy s `data-doplnit="telefón"` zmeň na `tel:+421...`.
- Recenzie sú skryté (`hidden`). Zobraz ich až so skutočnými Google recenziami: odstráň `hidden` zo sekcie `#recenzie` aj z odkazu `data-nav-recenzie` v menu.
- Pred a po: nahraď zástupné rámiky skutočnými fotkami a sekciu nechaj až od 3 realizácií.
- Doplň stránky Ochrana osobných údajov a Nastavenie cookies (odkazy majú `data-todo`).
- Fotky "o nás", "plastové okná" a HS portály sú stock. Nahraď ich.
- Súhlas na použitie log výrobcov je potvrdený len pre Fezanovu.
