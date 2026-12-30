# youtube-natural-volume

Rozšíření pro Brave/Chromium, které převádí lineární hlasitost YouTube na mocninnou křivku, včetně ovládání šipkami. Nejvíc záleží na tom, aby se posuvník YouTube a jeho normalizace hlasitosti chovaly dál normálně.

## Stav

- Otevřené úkoly: `TODO.md`, hotové v `docs/stav/hotovo.md`. Aktuální stav a další postup: `docs/stav-projektu.md`, historie kol v `docs/stav/denik-*.md`.

## Stack

- Manifest V3, čistý JavaScript bez závislostí a bez buildu. Test potřebuje Node 22+ a Brave.

## Build & Run

```
npm test
SHOTS=/tmp/shots npm test   # navíc uloží snímky popupu
```

- Test pouští souběžně českou a anglickou verzi v dočasných profilech proti skutečnému YouTube, takže potřebuje síť. Jiný prohlížeč: proměnná `BROWSER`.
- Ruční instalace: `brave://extensions` → Načíst rozbalené → `extension/`.

## Mapa souborů

- `extension/volume.js`: běží ve světě stránky, přepisuje `HTMLMediaElement.prototype.volume` a počítá křivku.
- `extension/bridge.js`: předává nastavení z `chrome.storage` do stránky přes `data-natural-volume` na `<html>`.
- `extension/defaults.js`: výchozí nastavení pro bridge a popup.
- `extension/popup.*`: vypínač a nastavení exponentu.
- `extension/_locales/`: texty cs a en, výchozí je en.
- `tests/e2e.mjs`: test celého rozšíření včetně popupu.

## Architektonická rozhodnutí

- Zvolen přepis `volume` místo zachytávání kláves, protože tak funguje myš, šipky i kolečko a posuvník YouTube ukazuje správnou hodnotu.
- Křivka se počítá z `getVolume()` přehrávače místo z hodnoty videa, protože YouTube do ní násobí normalizaci hlasitosti a ta by se jinak umocnila také.
- Vypnuto = exponent 1 místo odebrání přepisu, protože to platí hned a bez obnovení stránky.
- Nastavení jde přes DOM místo zpráv, protože svět stránky nemá přístup k `chrome.storage`.

## Pravidla

- **Větve:** větší změny ve vlastní krátké větvi, po sloučení ji smaž. PR jen na pokyn uživatele. Pushnuté commity nepřepisuj.
- **Stav a deník:** `docs/stav-projektu.md` drží jen aktuální stav a další postup. Uzavřené kolo zapiš na konec `docs/stav/denik-<rok>-<měsíc>.md`. `TODO.md` drží jen otevřené úkoly, hotové řádky při vydání přesuň do `docs/stav/hotovo.md`.
- **Commity:** jen vyjmenované soubory (nikdy `git add -A`, `git add .`, `git commit -a`), před commitem zkontroluj `git diff --cached --stat`.
- **Texty:** každý nový text přidej do obou jazyků, změnu v `README.md` promítni i do `README.en.md`.
- **Verze:** jen v `extension/manifest.json`. Při vydání zvyš poslední číslo, commitni a označ anotovaným tagem `vX.Y.Z`. Prostřední a první číslo mění jen uživatel.
- **Remoty:** `origin` je Gitea (`iaho/youtube-natural-volume`, privátní), `github` je `iahoeu/youtube-natural-volume` (veřejné, licence MIT). Pushuj na oba.
