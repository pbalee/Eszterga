# Eszterga CNC Editor

CNC program szerkesztő és **esztergálási szerszámpálya-szimulátor** két revolveres (bal + jobb) gépekhez – Fanuc jellegű G kódokkal és M5xx szinkronkódokkal.
Egy kódbázis, három platform: **Android (APK)**, **Windows (hordozható .exe)**, **Arch Linux (pacman csomag / AppImage)**.

![ikon](docs/icon.png)

## Letöltés, telepítés, futtatás

Minden fájl a **[Legújabb fordítás](https://github.com/pbalee/Eszterga/releases/tag/legujabb)** kiadásban van, állandó linkkel. Minden feltöltés után a GitHub automatikusan újrafordítja és lecseréli őket, a link nem változik.

| Platform | Közvetlen letöltés |
|---|---|
| Windows 10/11 | [Eszterga-CNC-Editor-Windows.exe](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.exe) (egy fájl) vagy [Eszterga-CNC-Editor-Windows.zip](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.zip) (mappa) |
| Arch Linux | [Eszterga-CNC-Editor-Arch.pacman](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Arch.pacman) |
| Más Linux | [Eszterga-CNC-Editor-Linux.AppImage](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Linux.AppImage) |
| Android | [Eszterga-CNC-Editor-Android.apk](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Android.apk) |

### Windows

Két hordozható változat van, egyiket sem kell telepíteni. **Minden adat a program mellé kerül**: a `CNC-Editor` mappa (beállítások, programok gépenként) az `.exe` mappájában jön létre, a program belső adatai a `CNC-Editor\.rendszer` mappába – így pendrive-ról is teljesen hordozható. (Ha az `.exe` mappája nem írható, a `Dokumentumok` mappát használja.)

**A) Egy fájl – [Eszterga-CNC-Editor-Windows.exe](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.exe)**

1. Tedd egy saját mappába (pl. `D:\Eszterga\` vagy pendrive), és indítsd dupla kattintással.
2. Ha a Windows kék ablakot mutat („A Windows megvédte a számítógépet”): **További információ** → **Futtatás mindenképp** (a program nincs digitálisan aláírva).
3. Megjegyzés: az egyfájlos `.exe` indításkor a Windows ideiglenes (TEMP) mappájába csomagolja ki magát – ezt nem lehet áthelyezni. Ha ez zavar, használd a zip változatot.

**B) Zip – [Eszterga-CNC-Editor-Windows.zip](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.zip)** (ajánlott, gyorsabban indul)

1. Csomagold ki egy mappába (jobb klikk → Összes kibontása), pl. `D:\Eszterga\`.
2. Indítsd az `Eszterga CNC Editor.exe`-t. Semmit nem ír a TEMP-be, minden a mappában marad.

Frissítés: cseréld le az `.exe`-t (zipnél a mappa tartalmát, a `CNC-Editor` mappát hagyd meg) – a beállítások és programok megmaradnak.
Eltávolítás: töröld a mappát.

### Arch Linux

Telepítés csomagként (menübe is bekerül):

```bash
curl -LO https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Arch.pacman
sudo pacman -U Eszterga-CNC-Editor-Arch.pacman
```

Indítás: a menüből (**Eszterga CNC Editor**), vagy terminálból: `eszterga-cnc-editor`

Frissítés: ugyanez a két parancs újra. Eltávolítás: `sudo pacman -R eszterga-cnc-editor`

**Telepítés nélkül (AppImage, bármely Linuxon):**

```bash
curl -LO https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Linux.AppImage
chmod +x Eszterga-CNC-Editor-Linux.AppImage
./Eszterga-CNC-Editor-Linux.AppImage
```

Ha az AppImage nem indul, Archon kell hozzá a `fuse2` csomag: `sudo pacman -S fuse2`

### Android

1. A telefon böngészőjében nyisd meg: [Eszterga-CNC-Editor-Android.apk](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Android.apk)
   (vagy: [apk/Eszterga-CNC-Editor.apk](https://github.com/pbalee/Eszterga/raw/main/apk/Eszterga-CNC-Editor.apk) a repóból)
2. A letöltött fájlra koppintva telepítsd. Ha a telefon kéri, engedélyezd a böngészőnek / fájlkezelőnek az **ismeretlen forrásból származó alkalmazások telepítését**.
3. Indítás: **Eszterga CNC** ikon.
4. Első használatkor: **Beállítások ⚙ → Adatmappa → Mappa kiválasztása…** – válaszd a memóriakártyát (vagy belső tárat). Itt jön létre a `CNC-Editor` mappa.

Frissítés: töltsd le és telepítsd újra az APK-t (felülírja, a beállítások megmaradnak).
Pendrive (USB OTG): a 📂 megnyitásnál a fájlválasztóban a pendrive is megjelenik.

### Első futtatás (minden platformon)

- Programot a 📂 **Bal** / 📂 **Jobb** gombbal nyithatsz meg, vagy a ☰ menüből betöltheted a példát.
- Az első futtatáskor a program kéri a bal és jobb **referenciapontot** (G28) – gépenként egyszer kell megadni.
- Adatmappa: `CNC-Editor/settings.json` és programok gépenként: `CNC-Editor/<gép>/bal`, `CNC-Editor/<gép>/jobb`. Asztali gépen alapból a `Dokumentumok` mappában.

## Tudás (0.1)

**Szerkesztő**
- Notepad++-szerű kódszerkesztő sorszámokkal, kereséssel (Ctrl+F), visszavonással
- Színezés: G0 / G1 / G2-G3 / G28-G53 / egyéb G, M, M5xx szinkron, T, S, F, koordináták, `#` makróváltozók, megjegyzések
- Kétféle színezés: **teljes sor** (az egész sor a mozgás színe) vagy **kódonkénti** (Notepad++)
- **29 téma** (🎨 gomb, színmintákkal, csoportosítva):
  - Világos: Alap (kék), Notepad++, Solarized világos, Catppuccin Latte, GitHub világos, Papír, Nagy kontraszt (műhely)
  - Sötét: Obsidian, VS Code, One Dark, Monokai, Dracula, Nord, Tokyo Night, Catppuccin Mocha, Solarized sötét, Gruvbox
  - Gépvezérlő hangulat: Fanuc, Mazatrol, Siemens Sinumerik, Heidenhain, Okuma OSP, Haas, EdgeCAM klasszikus
  - Különleges: Cyberpunk (neon), Kék tervrajz, Retro CRT zöld, Retro CRT borostyán, Éjszakai (vörös)
  - minden szín egyenként is állítható
- Megnyitás tallózással (pendrive, memóriakártya is), mentés az eredeti fájlba (felülírás) vagy másként
- **Fülek**: oldalanként több program is nyitva lehet (＋ fül, ✕ bezárás); a szimuláció mindig az aktív fület futtatja
- **Összehasonlítás (⇄)**: két nyitott program soronkénti összevetése (pl. ugyanaz a nevű program két gépről) – egymás mellett, az eltérő karakterek kiemelve, ▲▼ ugrás az eltérésekre, sorszámra kattintva ugrás a kódba. Kapcsolható: szóközök, N számok, megjegyzések, üres sorok figyelmen kívül hagyása
- **Munkamenet megjegyzése**: bezárás után (telefonon visszalépés után is) ugyanott folytatódik – nyitott fülek, nem mentett módosítások, szimuláció helye

**Szimuláció**
- G0 / G1 / G2 / G3 (R és I/K), U/W növekményes, G28 (U0 W0) és G53, G96/G97, G50 S, G98/G99, G4, M98/M99 alprogram (ha a fájl ugyanabban a mappában van), G65, makrók: `#` változók, `IF…GOTO`, `WHILE…DO…END`, függvények
- Bal revolver a bal oldalon (X+ balra, tükrözve), jobb a jobb oldalon, Z+ felfelé, G54 nullponttal
- **Két program párhuzamos futtatása időarányosan**, az M500–M599 szinkronkódoknál a gyorsabb oldal megvárja a másikat
- Egy programnál a szinkronkódok átugorva, a kódban sávozott figyelmeztetéssel
- Lejátszás, mondatonkénti léptetés (F10), csúszka, sebesség ¼×–100×
- **M0/M1 stop** pipa (alapból kikapcsolva): bekapcsolva a lejátszás megáll M00 / M01-nél
- **Alprogramok** (M98 P…, G65): ugyanabból a fájlból (O-blokk), ugyanabból a mappából (O0004, O0004.NC …), vagy kézzel betöltve (O+ gomb). Alprogram futása közben a hívó M98 sor világít, a dobozban „O0004 sor …” látszik. M99 a főprogramban: vége
- **Makró táblázat** oldalanként (# gomb): kezdőértékek gépenként mentve, „Aktuális” oszlop a szimuláció pillanatnyi helyén, mellette a képlet, ami utoljára beállította
- **Nullpont-ellenőrzés**: ha a bal és jobb program G54…G59 eltolása (#5221/#5222, G10 L2) vagy a használt koordináta-rendszer eltér, figyelmeztet, a sorokat pirossal jelöli, a szimuláción piros sáv
- Ugrás: dupla kattintás a kód egy sorára (vagy ⤓ gomb)
- Zoom (görgő, csípés, +/−), mozgatás (húzás), illesztés (dupla koppintás)
- Szerszám mellett szövegdoboz: sor, N, szerszám, X Ø / Z, fordulat, **vágósebesség az aktuális átmérőn**, előtolás mm/ford és mm/perc
- Kattintás a kódban: a sor pályaszakasza kiemelve, technológiai adatokkal
- Pálya érintése (ℹ mód): technológia az adott pontban, a kódban a sor kijelölve
- Mérés (📏): két pont távolsága, ΔX Ø, ΔZ, szög – végpontokra és a munkadarab nullpontjára (G54 X0 Z0) ugrik; **Esc** kilép a mérésből (vissza kijelölésre)
- A munkadarab nullpontja mindig látszik (jel + Z0 szintvonal), és megfogható mérési pontként
- Nullpont mérés (⌖): X Ø / Z a G54-hez képest
- Osztott (bal | jobb) vagy közös nézet, kód vagy szimuláció elrejthető

**Marógépek (5 tengely, A/C) – új a 0.3-ban**
- **Gép a programhoz**: az eszköztár Gép mezőjébe beírhatod, melyik gépé a program (vagy ▾ listából választasz). Új név = új gép a mostani beállításokkal. A fülön és a fejlécben látszik a gép neve, fülváltáskor a gép is átvált – így az azonos nevű programok is megkülönböztethetők
- **Üzemmód gomb** az eszköztáron: **Eszterga | Marás** – a gépválasztó csak az adott üzemmód gépeit mutatja, a megnyitott programok üzemmódonként külön megmaradnak
- Gépválasztó: eszterga vagy marógép. Alapból: **Maró Fanuc** (Fanuc, pl. 31i) és **Maró Mazak** (Mazak EIA)
- Maró értelmező: X Y Z A C, G0–G3 (I/J/K, R, teljes kör, csavarvonal), G17/G18/G19, G90/G91, G94/G95, G43 H, G41/G42 (a programozott pálya látszik), G54–G59, G54.1 P, G10 L2 / L20 (nullpont-feltöltés), G28, G30 P2, G53, G4, M6 (Mazak „T4T11M6”), M98/M99, G65, makrók
- `#3000` riasztás: a szimuláció megáll, piros sávban a hibaüzenet (pl. ROSSZ_SZERSZAMHOSSZ)
- Rendszerváltozók: `#4001…` modális adatok, `#5001…` / `#5021…` pozíciók, Mazak `#3020` aktuális szerszám, szerszámhossz/-átmérő `#60000+T` / `#61000+T` (állítható)
- 3D nézet: **felül / elöl / oldal / 3D**, forgatás (↻ gomb, vagy jobb egérgomb / Shift+húzás), zoom, mérés 3D-ben (ΔX ΔY ΔZ), nullponthoz mérés (sugár, szög)
- Koordináta-rendszer a rajzon: **munkadarab** (A/C visszaforgatva – az osztókör furatai a helyükön), **program** (G54…), **gép**
- A munkadarab nézethez a beállításokban megadható az A tengely forgáspontja és a forgásirányok

**Makró táblázat (Excel-szerű) – esztergán és marón is**
- Rács: szám · név · kezdőérték · aktuális érték (a szimuláció helyén) · utolsó értékadás képlettel
- A nevek a program megjegyzéseiből jönnek (pl. `#510=#510+1(T5 FURO DARABSZAM)`, `(#120 ANYAGVASTAGSAG)`), átírhatók
- **fx – sor kiértékelése** (fx gomb vagy F9): a kurzor sorát a szimuláció mostani helyén számolja ki – a sorban szereplő változók értéke, minden képlet és részeredmény (pl. `COS[…]`, `#[60000+#3020]`), a végeredmény (X/Y/Z…, értékadás), IF/WHILE feltételnél IGAZ/HAMIS és hova ugrik; ciklusban a hányadik végrehajtásnál tart
- **Következő darab (▶|)**: a program végén kialakult számlálók (pl. `#561=#561+1`) lesznek az új kezdőértékek mindkét oldalon – így kipróbálható, mit csinál a program, amikor egy darabszám eléri a határt (↶ visszavonás)
- **Hiányzó értékek**: pirossal jelöli, ha a program érték nélkül olvas egy változót, és megmutatja hol
- **Javasolt értékek** a megjegyzésekből (pl. `(#130=150.0 …)`) egy gombnyomással
- Szűrés, csoportok (használt / hiányzó / helyi / közös / tartós / rendszer), rendezés, Enter/↑↓ léptetés
- **Beillesztés Excelből** (szám · érték · név cellák), mentés/betöltés **CSV**-be, **profilok** (pl. alkatrészenként)
- Marógépnél **szerszámtábla** fül (T · név · hossz · átmérő · csúcs alak · R/szög · kinyúlás); a programban használt szerszámokat magától felveszi
- **Arányos szerszám** a szimuláción: a tábla szerinti átmérővel és kinyúlással, A/C döntésnél a dőlésnek megfelelően; csúcs alak: lapos, gömb, sarokrádiuszos, fúrócsúcs (118°), letörő (90°)
- Technológia dobozban: **körinterpolációnál a kész furat / csap átmérője** (pálya Ø ± szerszám Ø), csúcsos szerszámnál **a csúcs és a teljes átmérő mélysége**

**Gépek, beállítások**
- Gépenként: egy- vagy kétrevolveres, referenciapontok (első futtatáskor kéri), gyorsjárat, szerszámcsere ideje, szinkron tartomány, ívirány
- Adatmappa (pl. memóriakártyán): `CNC-Editor/settings.json` és programok gépenként:
  `CNC-Editor/<gép>/bal`, `CNC-Editor/<gép>/jobb`, marógépnél `CNC-Editor/<gép>/programok`

## Billentyűk

F5 indítás/megállítás · F10 következő mondat · Shift+F10 előző · Ctrl+S mentés · Esc mérés törlése · F12 fejlesztői eszközök (asztali)

## Fejlesztés

```bash
npm install
npm test           # értelmező önellenőrzés
npm run build      # src -> www
npm start          # asztali változat (Electron)
npm run dist:win   # Windows hordozható exe
npm run dist:linux # AppImage + pacman
npx cap sync android && cd android && ./gradlew assembleDebug   # APK (JDK 21, Android SDK)
```

Böngészőben is kipróbálható: `www/index.html#demo` (példaprogrammal).

Felépítés:

```
src/cnc/        értelmező (interp.js), makró kifejezések (expr.js), szinkron idővonal (timeline.js), színezés
src/ui/         szerkesztő (CodeMirror 6), szimulációs vászon, témák
src/platform/   fájlkezelés: böngésző / Electron / Android (SAF)
electron/       asztali ablak
android/        Capacitor Android projekt + CncFsPlugin.java (memóriakártya, pendrive)
samples/        kitalált példaprogramok (bal/jobb revolver)
```

## Tervek

- Fúróciklusok (G81–G89) és döntött sík / TCP (G68.2, G43.4) szimulációja

- Maró szerszámpálya, makrók bővítése
- G70–G76 ciklusok szimulációja
- Régi EdgeCAM ISO szerkesztő pontosabb megjelenése (képernyőkép alapján)
- Munkadarab-kontúr (rajz) betöltése a pálya mögé
