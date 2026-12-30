# youtube-natural-volume: stav projektu a čím pokračovat

Drží jen to, co platí teď. Otevřené úkoly jsou v [TODO.md](../TODO.md), popis kódu v [AGENTS.md](../AGENTS.md), historie v deníku `stav/denik-<rok>-<měsíc>.md`.

## Kde projekt je (30. 12. 2026)

- **Verze:** 1.0.1 (licence MIT), instaluje se jako rozbalené rozšíření.
- **Křivka, šipky, vypínač, exponent, cs a en:** ověřené automatickým testem v Brave na skutečném YouTube.

## Známá omezení

- Závisí na interní metodě přehrávače `getVolume()` a třídě `html5-video-player`. Když je YouTube změní, křivka se počítá z hodnoty videa a normalizovaná videa budou tišší.

## Čím pokračovat

1. Ověřit YouTube Music a Shorts.
