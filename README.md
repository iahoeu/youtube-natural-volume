# Přirozená hlasitost pro YouTube

*[English](README.en.md)*

## Co to dělá

Rozšíření pro Brave a další prohlížeče na Chromiu (111+). Posuvník hlasitosti na YouTube je lineární, takže nahoře skoro nic nedělá a většina změny je až dole. Rozšíření ho převede na mocninnou křivku, která lépe odpovídá sluchu. Platí i pro ovládání šipkami.

| Posuvník | Původně (exponent 1) | Exponent 2 | Exponent 3 (výchozí) |
|---|---|---|---|
| 75 % | −2,5 dB | −5 dB | −7,5 dB |
| 50 % | −6 dB | −12 dB | −18 dB |
| 25 % | −12 dB | −24 dB | −36 dB |

Exponent 3 odpovídá hlasitosti systému v PipeWire a PulseAudio.

## Instalace

1. Otevři `brave://extensions` a zapni **Režim pro vývojáře**.
2. Klikni na **Načíst rozbalené** a vyber složku `extension/`.
3. Obnov otevřené karty s YouTube.

## Použití

Klikni na ikonu rozšíření. Přepínačem ho vypneš nebo zapneš, posuvníkem pod ním nastavíš exponent od 1 do 4. Změna platí hned, bez obnovení stránky. Jazyk (čeština, angličtina) se řídí jazykem prohlížeče.

## Když se hlasitost pořád skoro nemění

Zkontroluj efekty zvukovky. Sound Blaster Z má v Linuxu funkci Smart Volume, která ztlumení zase dorovná:

```bash
amixer -c Creative sset 'FX: Smart Volume' off
sudo alsactl store
```

## Licence

[MIT](LICENSE). Rozšíření můžeš volně používat, upravovat i šířit, když zachováš uvedení autora a text licence.
