# Eszterga CNC Editor

CNC program szerkesztő és szerszámpálya-szimulátor **esztergákhoz** (egy vagy két revolver, M5xx szinkron), **5 tengelyes marógépekhez** (A/C asztal, Fanuc és Mazak EIA) és **esztergamaró központokhoz** (X Y Z, B fej, C orsó; vízszintes és függőleges kivitel, EIA/ISO). Fanuc jellegű G-kódok, makrók, alprogramok, Excel-szerű makró táblázat.

> **Van újabb:** a program újragondolt felületű utódja a **[LemonNC](https://github.com/pbalee/chipline)** (korábban ChipLine). Az Eszterga CNC Editor is használható marad, a számoló rész javításait ez is megkapja.

> ⚠ **FIGYELMEZTETÉS – A szimuláció kizárólag tájékoztató jellegű.** Nem garantálja a CNC-program tényleges gépi végrehajtásának helyességét vagy biztonságosságát. Nem helyettesíti a gépgyártói dokumentációt, a vezérlő tényleges viselkedésének ellenőrzését, az ütközésvizsgálatot és a megfelelő biztonsági eljárásokat; anyagleválasztást csak esztergán, egyszerűsítve mutat, ütközést csak a gyorsjárat és a nyersdarab között vizsgál, egyes funkciókat nem vagy csak egyszerűsítve szimulál (lásd [Korlátok](#korlátok)). A programot a gépen kizárólag megfelelő szakmai ellenőrzés után futtasd.

> Hogyan működik belül (értelmező, makrók, ciklusok, rajzolás)? → **[HOGYAN-MUKODIK.md](HOGYAN-MUKODIK.md)**

> **[Használati útmutató képekkel](docs/UTMUTATO.md)** ([PDF](docs/Eszterga-utmutato.pdf)). A programban is megvan: Súgó → *Használati útmutató*.

Egy kódbázis, három platform: **Android (APK)**, **Windows (hordozható, telepítés nélkül)**, **Arch Linux (pacman csomag / AppImage)**.

![ikon](docs/icon.png)

Jelenlegi verzió: **0.52.2** · Készítő: **pbalee**

---

## Tartalom

- [Letöltés](#letöltés)
- [Telepítés és futtatás](#telepítés-és-futtatás) – [Windows](#windows) · [Arch Linux](#arch-linux) · [Android](#android)
- [Első lépések](#első-lépések)
- [A felület](#a-felület)
- [Funkciók](#funkciók) – [Szerkesztő](#szerkesztő) · [Program fényképről](#program-fényképről) · [Szétválogatás](#programok-szétválogatása) · [Sinumerik](#siemens-sinumerik-programok) · [Szerszámlista, beállítólap](#szerszámlista-ciklusidő-beállítólap) · [Mondatszámok](#mondatszámok-n) · [Alprogramok](#alprogramok) · [Esztergaszimuláció](#esztergaszimuláció) · [Marószimuláció](#marószimuláció) · [Esztergamarás](#esztergamarás) · [Makró táblázat](#makró-táblázat) · [Szerszámtábla](#szerszámtábla-marógép-esztergamaró) · [fx kiértékelés](#fx--sor-kiértékelése) · [Mérés](#mérés) · [Összehasonlítás](#összehasonlítás) · [Témák](#témák)
- [Gépek és beállítások](#gépek-és-beállítások)
- [Adatmappa](#adatmappa)
- [Billentyűk és mozdulatok](#billentyűk-és-mozdulatok)
- [Korlátok](#korlátok)
- [Fejlesztés](#fejlesztés)
- [Licencek](#licencek)
- [Hogyan működik? (külön leírás)](HOGYAN-MUKODIK.md)
- [Változások verziónként](VALTOZASOK.md)

---

## Letöltés

Minden fájl a **[Legújabb fordítás](https://github.com/pbalee/Eszterga/releases/tag/legujabb)** kiadásban van, állandó linkkel. Minden feltöltés után a GitHub automatikusan újrafordítja és lecseréli őket – a link nem változik, mindig a legfrissebbet adja.

| Platform | Közvetlen letöltés |
|---|---|
| Windows 10/11 – egy fájl (ajánlott, ~24 MB) | [Eszterga-CNC-Editor-Windows.exe](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.exe) |
| Windows 10/11 – zip (ugyanez + licencek, leírás) | [Eszterga-CNC-Editor-Windows.zip](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.zip) |
| Windows – **kompatibilis** (WebView2 nélküli gépekre, ~180 MB) | [Eszterga-CNC-Editor-Windows-kompatibilis.zip](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows-kompatibilis.zip) |
| Arch Linux | [Eszterga-CNC-Editor-Arch.pacman](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Arch.pacman) |
| Más Linux | [Eszterga-CNC-Editor-Linux.AppImage](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Linux.AppImage) |
| Android | [Eszterga-CNC-Editor-Android.apk](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Android.apk) |
| **Böngészőben, telepítés nélkül: az utód, a LemonNC** | **[pbalee.github.io/Eszterga](https://pbalee.github.io/Eszterga/)** |

A **webes változat** címén 2026. december 28. óta a program utódja, a [LemonNC](https://github.com/pbalee/chipline) fut, és naponta magától frissül. A régi webes változatban megadott gépeket és beállításokat átveszi, az ott nyitva hagyott programokat nem. Minden a saját gépeden / telefonodon fut – a programjaid és a beolvasott fényképek nem kerülnek fel sehová, a beállítások és a könyvtár a böngészőben maradnak. Chrome-ban és Edge-ben a megnyitott fájlt a helyére menti, és egy egész mappát is megnyithatsz könyvtárnak; más böngészőben (Firefox, Safari) a mentés letöltésként érkezik. A fényképes beolvasás része (~30 MB) csak az első használatkor töltődik le.

A programban a verziót a Súgó → **Névjegy** mutatja.

---

## Telepítés és futtatás

### Windows

A Windows-változat **egyetlen, kb. 24 MB-os `.exe` (ebből ~20 MB a fényképes beolvasás két szövegfelismerője)**, telepíteni nem kell, és pillanatok alatt indul. A Windows beépített böngészőmotorját (Microsoft Edge **WebView2**, a Windows 10/11 része) használja, ezért nem kell magával vinnie egy egész böngészőt.

1. Töltsd le: [Eszterga-CNC-Editor-Windows.exe](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows.exe)
2. Tedd egy saját mappába (pl. `D:\Eszterga\` vagy pendrive), és indítsd dupla kattintással.

A **zip** ugyanezt az `.exe`-t tartalmazza egy rendezett mappában, a licencfájlokkal és egy rövid leírással együtt:

```
Eszterga CNC Editor/
  Eszterga CNC Editor.exe
  OLVASS-EL.txt
  LICENSE.txt
  THIRD-PARTY-NOTICES.md
  THIRD-PARTY-WINDOWS.md
```

**Ha a gépen nincs WebView2** (pl. céges vagy régebbi, letiltott frissítésű gépen), a kis `.exe` nem tud elindulni. Ilyenkor magyarul kiírja, mi a gond, és felajánlja a letöltési oldalt. Három megoldás van:

1. **Kompatibilis változat** (legegyszerűbb): [Eszterga-CNC-Editor-Windows-kompatibilis.zip](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Windows-kompatibilis.zip). Ez a saját böngészőmotorját viszi magával, ezért nagyobb (~180 MB, kicsomagolva ~400 MB) és lassabban indul, de minden Windows 10/11 gépen fut, telepítés nélkül. Kicsomagolva egy rendezett mappa: `Eszterga CNC Editor (kompatibilis)\Eszterga CNC Editor.exe`. Ugyanazt a `CNC-Editor` adatmappát használja, mint a kis változat.
2. **Hordozható WebView2 a program mellett**: ha a kis `.exe` mellett van egy `WebView2` nevű mappa a WebView2 motorral (a Microsoft „Fixed Version” csomagja kibontva, vagy egy másik gépről átmásolt `msedgewebview2.exe`-t tartalmazó mappa), a program azt használja, semmit nem kell telepíteni.
3. Ha szabad telepíteni: a WebView2 a Microsofttól (developer.microsoft.com/microsoft-edge/webview2) – utána a kis `.exe` is megy. A korábbi, nagy méretű (Electron-alapú) Windows-változat programjai és beállításai ugyanott maradnak, az új változat megtalálja őket; csak a megnyitott fülek listája (munkamenet) kezdődik üresen.

Ha a Windows kék ablakot mutat („A Windows megvédte a számítógépet”): **További információ** → **Futtatás mindenképp** (a program nincs digitálisan aláírva).

**Minden adat a program mellé kerül** (lásd [Adatmappa](#adatmappa)), így a mappa pendrive-ról vagy másik gépre másolva is mindent visz magával.

- Frissítés: cseréld le az `.exe`-t – a mellette lévő `CNC-Editor` mappát hagyd meg, abban vannak a beállítások és programok.
- Eltávolítás: töröld a mappát.

### Arch Linux

Csomagként (a menübe is bekerül):

```bash
curl -LO https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Arch.pacman
sudo pacman -U Eszterga-CNC-Editor-Arch.pacman
```

- Indítás: a menüből (**Eszterga CNC Editor**), vagy terminálból: `eszterga-cnc-editor`
- Frissítés: ugyanez a két parancs újra.
- Eltávolítás: `sudo pacman -R eszterga-cnc-editor`

Telepítés nélkül (AppImage, bármely Linuxon):

```bash
curl -LO https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Linux.AppImage
chmod +x Eszterga-CNC-Editor-Linux.AppImage
./Eszterga-CNC-Editor-Linux.AppImage
```

Ha az AppImage nem indul, Archon kell hozzá a `fuse2` csomag: `sudo pacman -S fuse2`

### Android

1. A telefon böngészőjében nyisd meg: [Eszterga-CNC-Editor-Android.apk](https://github.com/pbalee/Eszterga/releases/download/legujabb/Eszterga-CNC-Editor-Android.apk)
   (ugyanez a repóból: [apk/Eszterga-CNC-Editor.apk](https://github.com/pbalee/Eszterga/raw/main/apk/Eszterga-CNC-Editor.apk))
2. A letöltött fájlra koppintva telepítsd. Ha a telefon kéri, engedélyezd a böngészőnek / fájlkezelőnek az **ismeretlen forrásból származó alkalmazások telepítését**.
3. Indítás: **Eszterga CNC** ikon.
4. Első használatkor: **⚙ Beállítások → Adatmappa → Mappa kiválasztása…** – válaszd a memóriakártyát vagy a belső tárat. Itt jön létre a `CNC-Editor` mappa.

- Frissítés: töltsd le és telepítsd az új APK-t – felülírja a régit, a beállítások megmaradnak. **Egyszer, utoljára:** ha a telefonon a 2026. december 18. előtti (régi kulccsal aláírt) változat van, azt előbb törölni kell, utána az adatmappát és a mappaengedélyt újra meg kell adni (a programfájlok a mappában megmaradnak).
- **Megnyitás és mentés másként**: a program saját tallózója nyílik. Egyszer add meg a mappát, amelyikben a programjaid vannak (*Mappa hozzáadása*), utána oldalanként ott folytatod, ahol legutóbb jártál. A *Mégse* vagy a telefon Vissza gombja azonnal bezárja, *A telefon tallózója* gomb a rendszerét nyitja.
- Pendrive (USB OTG): mappaként hozzáadva, vagy a telefon tallózójában is megjelenik, és a program az eredeti fájlba is vissza tud menteni.
- Ha a programot tallózással nyitod meg, az Android csak azt az egy fájlt engedi elérni. Ha a program alprogramot hív, a program rákérdez egy **mappa-engedélyre** – válassz egyszer egy felsőbb mappát (pl. ahol a gépek könyvtárai vannak), és onnantól a főprogram saját mappájában keresi az alprogramokat (lásd [Alprogramok](#alprogramok)).

---

## Első lépések

1. **Üzemmód**: az eszköztár bal szélén válassz: **Eszterga | Marás | Eszt.-marás**. A megnyitott programok közösek: ha másik gépet választasz, a program, amin dolgozol, megy vele (a nem mentett módosítás is). Minden fül megjegyzi a saját gépét, a fülre kattintva a program magától arra vált. Ha egy programot rossz üzemmódban nyitsz meg (pl. maróprogramot Esztergában), a program felismeri (G43, M6, Y tengely – illetve G96, G50 S, T0101, U/W), és felajánlja az átvitelt; később is: Program → **Program átvitele másik üzemmódba…** (a fájl és a nem mentett módosítás megmarad).
2. **Gép**: a Gép mezőbe írd be a gép nevét (vagy válassz a ▾ listából). Új név = új gép a mostani beállításokkal. A **nézetet** a szimuláció jobb alsó sarkában lévő, kinyitható **„Nézet: …”** panelen választod: esztergán a nevezetes irányok (*Sima eszterga*, *Függőleges eszterga*, *Felülnézet*, *Izometrikus*) és a ±90° forgatás; marón a nézet iránya; esztergamarón a kivitel és a nézet iránya. Esztergán a **revolvereket** (egy revolver / két revolver / két revolverből csak a bal vagy a jobb) a Nézet menüben választod.
3. **Program megnyitása**: 📂 **Bal** / 📂 **Jobb** (esztergán), 📂 **Megnyitás** (marón és esztergamarón), 🗂 **Könyvtár**, vagy asztali gépen egyszerűen **húzd be a fájlt** az ablakba (új fülön nyílik). Példa: Fájl → **Példa betöltése** (kitalált program – esztergán kétrevolveres, esztergamarón B/C tengelyes).
4. **Esztergán első futtatáskor** a program kéri a bal és jobb **referenciapontot** (G28) – gépenként egyszer kell megadni. Esztergamarón a **kivitelt** (vízszintes / függőleges) a nézet lenyílóban, a **nyersdarabot** (Ø × hossz) a ⚙ Beállításokban add meg (a kivitel a szimuláció Nézet panelján); esztergán a nyersdarab nem kötelező (⚙ → Gép → *Nyersdarab használata*).
5. **Lejátszás**: ▶ (F5), léptetés ◀▏ ▕▶ (F10), csúszka, sebesség.
6. **Makrók**: a **#** gombbal nyílik a makró táblázat – a futás előtt itt add meg a programnak szükséges értékeket (a piros sorok hiányoznak).

---

## A felület

```
┌────────────────────────────────────────────────────────────────────────────────┐
│ Fájl  Szerkesztés  Program  Nézet  Eszközök  Súgó                              │
│ [Eszterga|Marás|Eszt.-marás] Gép [név ▾] 📂 🗂             Kód Szim 🧮 🎨 ⚙   │
├ Bal kód ─────────────────┬ Szimuláció ──────────────────────┬ Jobb kód ──────────┤
│ név [gép] 📄📂💾↶↷⤓fx#N#⟳O+⇄✕│ pálya, szerszám, doboz     ℹ 📏 ⌖ │ (ugyanaz)          │
│ fülek: O1000 | O1000 ＋   │                            ⤢ ＋ － │                    │
│ kód…                     │ ⏮ ◀▏ ▶ ▕▶ ⏭ ──●── 12.3 s M0/M1 5× │                    │
├──────────────────────────┴──────────────────────────────────┴────────────────────┤
│ Állapotsor: kurzor koordináta · mérés / technológia · ⚠ figyelmeztetések         │
└──────────────────────────────────────────────────────────────────────────────────┘
```

**Menü**: gépen menüsor az ablak tetején, telefonon a ☰ gomb nyitja, ott a csoportok egymás alatt nyílnak ki.

| Menü | Mi van benne |
|---|---|
| Fájl | új program, megnyitás, legutóbbi fájlok (névvel és mappával, csak ezen a gépen tárolva), könyvtár, beolvasás fényképről, egy fájlba kimentett programok szétválogatása, példa, mentés, bezárás, kilépés |
| Szerkesztés | visszavonás, kontúr eltolása, kontúr offsetje, mondatszámok, összehasonlítás, betűméret |
| Program | makrók, alprogramok, szerszámtábla, szerszámlista és ciklusidő, megállás-próba, átvitel másik üzemmódba, referenciapontok |
| Nézet | revolverek, kész kontúr, korrekciós pálya, segédrács, illesztés, kód és szimuláció elrejtése |
| Eszközök | forgácsolási számoló, téma, beállítások |
| Súgó | használati útmutató, névjegy |

A fejléc alatt apró betűvel látszik, **melyik mappában van** a szerkesztőben látható program (pl. `📁 Belső tár/CNC/PELDA/BAL/O0001`; hosszú útvonalnál az eleje rövidül). Androidon a tárhely neve olvasható alakban jelenik meg (*Belső tár*, *SD / USB*, *Letöltések*). **Dupla kattintás** rajta: a mappa útvonala kijelölve a vágólapra kerül. Windowson és Linuxon mellette a **mappa ikon** a fájlkezelőben nyitja meg a helyét.

Kódpanel fejléc gombjai:

| Gomb | Jelentés |
|---|---|
| 📂 | megnyitás (új fülön) |
| 📄 | **új program** vagy alprogram új fülön: eszterga, maró vagy esztergamaró, gép, programszám (pl. `12` → `O0012`), megjegyzés, főprogram (M30) vagy alprogram (M99) – az első 💾 mentéskor kérdezi a helyét és a nevét (Fájl menüben is: *Új bal / jobb program*) |
| 💾 | mentés az eredeti fájlba (Ctrl+Shift+S) |
| ↶ ↷ | visszavonás / újra (Ctrl+Z / Ctrl+Y vagy Ctrl+Shift+Z) – fülenként külön előzmény |
| ⤓ | szimuláció ugrása a kurzor sorához (dupla kattintás a sorra ugyanezt teszi) |
| fx | a kurzor sorának kiértékelése (F9) |
| # | makró táblázat |
| ⟳ | **frissítés**: a program és az alprogramok újraolvasása a lemezről (a kézzel betöltötteké is), a makrók és a szimuláció újraszámolása – ha valami nem frissült magától (a makró táblázatban is van ⟳ Frissítés gomb) |
| O+ | alprogramok panel (hívott alprogramok, keresési mappák, betöltés) |
| N# | mondatszámok (N) újraszámozása vagy törlése – lásd [Mondatszámok](#mondatszámok-n) |
| ⇄ | összehasonlítás egy másik nyitott programmal |
| ✕ | a fül bezárása |

Marón és esztergamarón egy kódpanel van (a felső fej és az alsó revolver programja egy fájlban, G109 L1 / L2), a szimuláció 3D nézet. Jobb alul a **Nézet** panel gyorsgombjai: **Eszterga** (esztergarajz: Z vízszintesen jobbra, X felfelé – bármelyik gépen), **Felül, Alul, Elöl, Hátul, Bal, Jobb**, négy **izometrikus** nézet (↗ ↖ ↘ ↙), és **⟲ / ⟳**: a nézet elforgatása 90°-kal a képernyő síkjában. Vízszintes esztergamarón a Jobb / Bal gomb **Homlok** / **Tokmány** felirattal. A „Nézet ▾” gombbal a panel összecsukható. A lejátszó mellett a **Munkadarab / Program / Gép** koordináta-választó.

Telefonon a kódpanel fejlécében csak a gyakori gombok (megnyitás, mentés, visszavonás, újra, bezárás) látszanak, a többi a **⋯** gomb menüjében van. Telefonon a szimuláció felül, a kód alul van; kétrevolveres gépnél a **BAL / JOBB** gombbal váltasz a két program között. Fekvő tájolásban egymás mellé kerülnek. A **Kód** / **Szim** gombbal bármelyik elrejthető. A számmezőkbe képletet is írhatsz: `5-2`, `8*2,2`, `(120-35)/2`. Érintőképernyőn a számmezőkhöz saját számbillentyűzet jön fel, ami nem takarja ki az ablakot; a *Telefoné* gomb előhozza a rendszerét.

---

## Funkciók

### Szerkesztő

- Notepad++-szerű szerkesztő: sorszámok, keresés/csere (Ctrl+F), **visszavonás / újra** gombbal (↶ ↷) és billentyűvel (Ctrl+Z / Ctrl+Y, Ctrl+Shift+Z) – a billentyű akkor is a legutóbb használt szerkesztőre hat, ha közben a szimulációra vagy egy gombra kattintottál. Fülenként külön előzmény.
- Színezés: G0 / G1 / G2-G3 / G28-G53 / egyéb G, M, M5xx szinkron, T, S, F, koordináták, `#` változók, makró kulcsszavak, megjegyzések. Kétféle mód: **teljes sor** a mozgás színével, vagy **kódonként**.
- **Fülek**: oldalanként több program is nyitva lehet; a szimuláció mindig az aktív fület futtatja. Minden fülnek saját visszavonás-előzménye van.
- **Gép a programhoz**: minden programhoz megjegyzi, melyik gépé – a fülön és a fejlécben látszik, fülváltáskor a gép is átvált.
- **Munkamenet**: bezárás után (telefonon visszalépés után is) ugyanott folytatódik – nyitott fülek a saját gépükkel, nem mentett módosítások, szimuláció helye.
- **Fájl behúzása egérrel** (asztali gépen): a kódpanelre húzott program(ok) mindig **új fülön** nyílnak meg azon az oldalon – a megnyitott programba nem kerül bele semmi. Máshová (pl. a szimulációra) húzva kétrevolveres gépnél a képernyő bal / jobb fele dönti el az oldalt. Több fájl egyszerre is behúzható. Ha ugyanaz a fájl már nyitva van, újratölti (módosított fülnél előbb rákérdez). Mappát nem lehet behúzni, és nyitott párbeszédablak mellett sem; az állapotsor mindig kiírja, mi történt.
- Megnyitás tallózással (pendrive, memóriakártya is), mentés az eredeti fájlba, mentés másként, mentés a gép könyvtárába. A fájlokat bájthűen kezeli (az ékezetes megjegyzések sem sérülnek).

### Esztergaszimuláció

- G0 / G1 / G2 / G3 (R és I/K), U/W növekményes, G28 (U0 W0), G53, G96/G97, G50 S, G98/G99, G4, G10 L2, M98/M99, G65, makrók (`#`, `IF…GOTO`, `IF…THEN`, `WHILE…DO…END`, függvények).
- **Esztergaciklusok** (Fanuc): **G71** hossz- és **G72** homloknagyolás (kétmondatos alak, zsebekkel is), **G73** alakmásoló, **G70** simítás, **G74** homlok-csipegetés / fúrás, **G75** beszúrás csipegetve, **G76** többfogásos menetvágás (fogásonként csökkenő mélység, simító fogások), valamint az egyszerű, modális **G90** (hossz), **G94** (homlok) és **G92** (menet) ciklus. A P/Q a G74–G76-ban tizedespont nélkül mikronban (pl. `Q2000` = 2 mm), mint a vezérlőn.
- **Forgatás**: a szimuláció melletti **⟲ / ⟳** gombokkal 90°-onként, számítógépen a **jobb egérgombbal húzva szabadon, térben (3D)** is: a pálya síkja tetszőlegesen billenthető, a nyersdarab (ha meg van adva) forgástestként, drótvázzal látszik, a sarokban X / Y / Z tengelykereszt. **Shift + jobb gombos húzás**: forgatás a képernyő síkjában. **Jobb klikk** húzás nélkül: a térbeli nézetből vissza a síkba (síkban 90°-ot fordít). A forgatást gépenként megjegyzi.
- **Szélesség**: asztali gépen a szerkesztő és a szimuláció közti elválasztó csík húzható, a szélességet elrendezésenként (egy szerkesztő / két revolver) megjegyzi; dupla kattintás a csíkon visszaállítja.
- **Segédrács**: a szimuláció ▦ gombjával kapcsolható be. Halvány, a kép közepén a legerősebb, a szélek felé elhalványul; minden ötödik vonal vastagabb. Az osztást a **Nézet** panel *Segédrács* sorában állítod: *Auto* (a nagyításhoz igazodik), 1, 5, 10, 25, 50 vagy 100 mm – ha a választott osztás a nagyításhoz túl sűrű lenne, tízszereset rajzol. A bal alsó sarokban kiírja a lépést. Esztergán a megmunkálás síkjában van, valódi méretben (X sugár szerint, így a négyzetek egyformák), térbeli nézetben is; marón a G54 nullpont XY síkjában, esztergamarón a munkadarab Z–X síkjában.
- **Minden visszaállítása** (Beállítások, Adatmappa fül): tiszta lap, mint az első indításkor. A programfájlok megmaradnak, az előző állapot egy gombbal visszatölthető.
- **Projektfájl** (Fájl menü): egy teljesen beállított megmunkálás egyetlen `.cncproj` fájlban, programokkal, alprogramokkal, makrókkal, szerszámokkal, nyersdarabbal. A Ctrl+S mindig a projektet menti, ugyanabba a fájlba (csak a programot a Ctrl+Shift+S), bezáráskor a géplistából is eltűnik. A *Főprogram behívása* egy külön beállított alprogram fölé teszi a főprogramot, a beállításokkal együtt; a *Termékek a projektben* alatt több termék is lehet, mindegyik saját nyersdarabbal és szerszámozással, a kiválasztó makró váltja őket.
- **A megnyitott fájl figyelése**: ha a lemezen vagy a pendrive-on megváltozik, szól, megmutatja az eltérést, és egy gombbal frissít.
- **Megállás-próba** (Program menü, csak esztergán): végigpróbálja a makró számlálókhoz (például lapkacsere) kötött `#3000` riasztásokat, és megmutatja, hogy ha az egyik oldal kiáll, a másik vár vagy tovább dolgozik. A makrótáblázat nem változik. A `#3000` a szimulációt is megállítja.
- **Szerszámtábla esztergán** (Program menü): szerszámonként megadható a rajzolt lapka alakja, mérete, csúcssugara, állásszöge és a szár. A programozott pont az elméleti csúcs. A beszúró dönthető is. Ha van nyersdarab, az anyagleválasztás is a megadott lapkát követi. A szár ütközését a program nem figyeli.
- **Szerszámok a program megjegyzéséből**: a szerszámhívás sorában lévő zárójeles szöveg lesz a szerszám neve, és ebből jön marón az átmérő és a csúcs alakja, esztergán a lapka alakja (például `T0101 (CNMG 120408)`). Amit beírsz, az az erősebb.
- **Szerszámnév átírása a programban is**: a táblázatban átírt név a szerszámhívás zárójeles szövegét is cseréli.
- **Külön korrekciók esztergán**: a T0404 és a T0405 külön alakot és helyzetet kaphat, például egy beszúró két bemért sarkához.
- **Beállítólap**: bármelyik szerszám levehető a lapról, a program nem változik.
- **Szerszámozás programonként**: a szerszámtábla a programhoz és a géphez tartozik, magától megjegyzi. Átvehető másik programból, névvel menthető, és megadható a gép alapja, amiből az új programok indulnak.
- **G41/G42 sugárkorrekció**: a programozott kontúr mellett látszik a szerszám tényleges, sugárral eltolt útja, marón és esztergán is, és a szerszám ezen halad. A sugár a szerszámtáblából jön (marón a programban lévő D szám szerinti sor átmérőjének fele vagy a D sugár, D nélkül a szerszám saját sora, esztergán a lapka csúcssugara). Szól, ha a szerszám nem fér el egy belső sarokban vagy ívben.
- **Kontúr másolása**: az eltolás ablakában a *Másolás* jelölővel az eredeti is megmarad, és egy vagy több eltolt példány kerül elé vagy utána, köztük kiállással.
- **Beírható sorszám a kontúr eltolásánál**: a kontúr eleje és vége sorszámmal vagy N számmal is megadható, − / + gombbal léptethető. Esztergán az X eltolás átmérőben (Ø) vagy sugárban (R) is megadható.
- **Pálya szerkesztése a rajzon** (Ctrl+E): vonalak és sarkok kijelölése kattintással vagy AutoCAD-szerű kerettel, húzás, eltolás számmal több tengelyen egyszerre, forgatás, méretezés, törlés, lekerekítés, letörés. A kód követi a rajzot, és csak akkor íródik át, ha az ellenőrzés szerint pontosan a kívánt pálya jön ki. **Offset** ugyanitt: kijelölt szakasz vagy zárt kontúr nagyítása, kicsinyítése adott távolsággal, az eredeti átírásával vagy megtartásával, több fogásban is.
- **Kontúr eltolás (ráhagyás)**: Szerkesztés → *Kontúr eltolás* vagy a szimuláció ⇲ gombja. Jelöld ki a kontúr első és utolsó elemét a szimuláción (◎ gomb, majd érintsd meg a pályát) vagy a sorokat a szerkesztőben, válaszd az irányt (X− / X+, Z− / Z+, marón Y− / Y+ is) és írd be az értéket (esztergán X átmérőben). Az ablak soronként mutatja a változást, a szimuláción narancs a kijelölés, szaggatott az eltolt helyzet; *Alkalmaz* után Ctrl+Z visszavonja. A kijelölt elemek egészükben eltolódnak (az ívek érvényesek maradnak), az előttük lévő bemenő és az utánuk jövő kimenő mozgás igazodik; ha egy mondat nem írta az adott tengelyt, a program beírja (ismert abszolút értékkel, különben esztergán U / W-vel). Képletes értékeknél X[…+0.5] alakot ír. Figyelmeztet, ha a kijelölés ívvel kezdődik vagy ugrást, alprogram-hívást tartalmaz. G71 / G72 ciklusnál a kontúrsorokat (P…Q) a szerkesztőben jelöld ki.
- **Két nézet**: egyrevolveres gépen alapból **vízszintes**, mint egy esztergarajzon (Z+ jobbra, X+ felfelé); két revolvernél **függőleges**: bal revolver a bal oldalon (X+ balra, tükrözve), jobb a jobb oldalon, Z+ felfelé. A G54 nullpont jelölve. Gépenként átállítható (⚙ → Gép → Nézet). A revolverek a Nézet menüben (és a ⚙ → Gép fülön): **Egy revolver (sima eszterga)**, **Két revolver**, **Két revolverből csak a bal / csak a jobb** – a kép iránya közben megmarad. Sima esztergán nincs bal / jobb: a szerkesztő fejléce *PROGRAM*, a szimuláción nincs oldalfelirat, az állapotsor „Program sor …”-t ír. A **nézetválasztó** minden üzemmódban a szimuláció jobb alsó sarkában van, a felirata mutatja az aktuális nézetet; rákattintva kinyílik / becsukódik (telefonon alapból becsukva). Esztergán a nevezetes nézetek: *Sima eszterga* (Z jobbra, X fel), *Függőleges eszterga* (Z fel, X oldalra), *Felülnézet* (mint marásnál), *Izometrikus (3D)*, valamint ⟲ −90° / ⟳ +90°. Bármilyen szabad forgatás után egy kattintással visszaáll a nevezetes nézet. Marón a nevezetes nézetek rácsa (felül, elöl, oldalt, hátul, alul, ferde nézetek, esztergarajz), esztergamarón ugyanez és a kivitel (vízszintes / függőleges). A választást gépenként megjegyzi, üzemmódváltás után is.
- **Nyersdarab – nem kötelező** (alapból kikapcsolva, alakos előgyártmánynál nem kell): ⚙ → Gép → *Nyersdarab használata*, Ø × hossz, furat Ø, homlok Z. Bekapcsolva a nézetben **látszik a még meglévő anyag**: lejátszás közben fogy, ahogy a szerszám leválasztja – így ránézésre kiderül, ha valahol anyag maradt. Ha egy **gyorsjárat (G0) a még le nem esztergált anyagba** menne, a sort pirossal jelöli, a mozgást vastag piros vonallal rajzolja, és a ⚠ listába teszi. Ha a szerszám lapkája meg van adva a Szerszámtáblában, a leválasztás annak az alakját követi. Ha nincs, a program becsül: minden forgácsoló mozgásnál megnézi, a pálya melyik oldalán van kevesebb anyag (onnan jön a szerszám), és arrafelé egy 10 mm-es sávot választ le; két revolvernél időrendben mindkettőét. A gyorsjárat csak akkor hiba, ha legalább 1 mm-re az anyagban halad – a felület menti mozgás nem.
- **Figyelmeztet**, ha a G96 állandó vágósebességhez nincs fordulatkorlát (G50 S) és kis átmérőn elszállna a fordulat, ha az előtolás gyanús (fordulatonként F25 – talán F0.25? –, percenként F0.2 – hiányzik a G99?), vagy ha a szerszám a G28 referenciaponton túlra menne.
- **Két program párhuzamosan, időarányosan**: az M500–M599 szinkronkódoknál a gyorsabb oldal megvárja a másikat; a szinkronpontok a pályán is látszanak.
- Egy programnál a szinkronkódok átugorva, a kódban sávozott figyelmeztetéssel.
- **M0/M1 stop** pipa (alapból kikapcsolva): bekapcsolva a lejátszás megáll M00 / M01-nél.
- **Alprogramok** (M98 P…, G65 P…, az alprogramokból hívottak is): lásd [Alprogramok](#alprogramok). Alprogram közben a hívó M98 sor világít. M99 a főprogramban: vége.
- **Nullpont-ellenőrzés**: ha a bal és jobb program nullpontja (#5221/#5222, G10 L2) vagy koordináta-rendszere eltér, a sorokat pirossal jelöli és a ⚠ listába teszi; felugró ablak nincs (pl. típusváltásnál, amíg a másik oldalt is átírod), pár másodperc múlva csak az állapotsor jelez.
- Szerszám mellett szövegdoboz: sor, N, szerszám, X Ø / Z, fordulat, **vágósebesség az aktuális átmérőn**, előtolás mm/ford és mm/perc.
- Osztott (bal | jobb) vagy közös nézet, illetve **egy oldalra tükrözve**: a két revolver pályája ugyanazon a félen, külön színnel.

### Marószimuláció

- Gépek: **Fanuc** (pl. 31i) és **Mazak EIA** vezérlés, 5 tengely (X Y Z A C).
- **Fúróciklusok**: G73, G74, G76, G81–G89 (G98 / G99 visszatérés, R, Z, Q csipegetés, P várakozás, K ismétlés, K0 = csak megjegyzi), G80. **G52** helyi eltolás, **G68 / G69** forgatás a munkasíkban.
- G0–G3 (I/J/K, R, teljes kör, csavarvonal), G17/G18/G19, G90/G91, G94/G95, G43 H, G41/G42 (az eltolt pálya is látszik), G54–G59, G54.1 P, G10 L2 / L20, G28, G30 P2, G53, G4, M6 (Mazak „T4T11M6” is), M98/M99, G65, makrók, M0/M1.
- **`#3000` riasztás**: a szimuláció megáll, piros sávban a hibaüzenet.
- Rendszerváltozók: `#4001…` modális adatok, `#5001…` / `#5021…` pozíciók, aktuális szerszám (Mazak `#3020`), szerszámhossz / -átmérő a szerszámtáblából (alap: Fanuc `#11000+T` / `#13000+T`, Mazak `#60000+T` / `#61000+T`, állítható).
- **3D nézet**: gyorsgombok jobb alul (eszterga, felül, alul, elöl, hátul, bal, jobb, 4 izometrikus, ⟲ / ⟳ 90°-os elforgatás), szabad forgatás (↻ gomb, vagy jobb egérgomb, vagy Shift+húzás), zoom, mozgatás.
- **Nyersdarab – nem kötelező**: ⚙ → Gép → *Nyersdarab*: **téglatest** (X-tól–X-ig, Y-tól–Y-ig) vagy **függőleges henger** (Ø, középpont), felső Z és magasság, **furattal** (Ø, középpont – üresen a darab közepén). A G54-hez képest; a nézetben halványan, szaggatott körvonallal látszik (gépi nézetben a G54 eltolással). Marón anyagleválasztást még nem számol.
- **Osztófej az A tengelyen** (3 tengelyes gép, C nélkül): ugyanez a géptípus jó hozzá, a rúd közepén lévő nullponttal az A forgáspont Y és Z értéke 0. Ha a forgástengely a Z0 fölött van, a Z értéke annyi, amennyivel feljebb.
- Koordináta-rendszer a rajzon: **munkadarab** (A/C visszaforgatva – pl. a C-vel osztott osztókör furatai a helyükön), **program** (G54…), **gép**.
- **Arányos szerszám** a szerszámtábla szerinti átmérővel, kinyúlással és csúcs alakkal; A/C döntésnél a dőlésnek megfelelően.
- Technológia dobozban: vágósebesség (ha ismert az átmérő), előtolás, **körinterpolációnál a kész furat / csap átmérője**, csúcsos szerszámnál **a csúcs és a teljes átmérő mélysége**.

### Esztergamarás

**Eszt.-marás** üzemmód esztergamaró központokhoz – B tengelyes marófejjel, C tengelyes fő- és ellenorsóval, alsó revolverrel (vízszintes kivitel), illetve függőleges kivitelben forgóasztallal (a gyári gépek neve *Esztergamaró* és *Függőleges esztergamaró*, átnevezhetők). EIA/ISO G-kódos programokhoz – a Mazatrol párbeszédes programokat nem értelmezi.

- Tengelyek: **X**, **Y**, **Z**, **B** (marófej döntése: B0 = vízszintes, a főorsó felé; B90 = függőleges; B180 = az ellenorsó felé), **C** (orsó). U / V növekményes, **W** = ellenorsó tengely (beállítható).
- **X átmérőben vagy sugárban**: alapból átmérő, a programban **G10.9 X1 / X0** váltja (marásnál gyakran sugár).
- **Két csatorna**: a **G109 L1** (felső fej) és a **G109 L2** (alsó revolver) rész egy fájlban – egyszerre, időarányosan fut, az **M950–M999** szinkronkódoknál a gyorsabb megvárja a másikat (a tartomány állítható). Az alsó revolver pályája a forgástengely alatt látszik.
- **Esztergálás** (M202 / ellenorsón M302):
  - G96 állandó vágósebesség a pillanatnyi átmérőn, fordulatkorlát **G92 S… R…** (vagy G50 S), G97, G94/G95 és G98/G99 előtolás, G2/G3, **G33** menetvágás.
  - **G71 / G271 nagyoló ciklus** (kétmondatos alak: U fogás, R visszahúzás; P Q U W F): a fogások a kontúrig, ráhagyással, majd a kontúr mentén. **G72 / G272 homlok nagyoló ciklus** (W fogás, R visszahúzás) ugyanígy, Z irányú fogásokkal. **G70 / G270** simítás: a P–Q kontúr. G73 / G273: csak a kontúr látszik.
  - A technológia dobozban: Vc, fordulat az adott átmérőn (G92/G50 korláttal), előtolás mm/perc.
- **Marás** (M200 / ellenorsón M300): G17/G18/G19, C osztás, B döntés, M6 szerszámcsere, **G68 X Y Z I J K R** koordináta-forgatás (pl. B90-es palástmarás, B180-as ellenorsós homlokmarás), **G12.1 / G13.1 polárinterpoláció**.
- **Fő- és ellenorsó**: **M901 / M902** választja ki (állítható), illetve a beállításokban megadott koordinátarendszer(ek) (pl. G55). Az ellenorsós műveletek a munkadarab nézetben a darab másik végén (tükrözve, a kész darab hosszával eltolva) látszanak. A darab hosszát a főorsón végzett leszúrásból (esztergálás a tengelyig) magától kiszámolja; ha nincs leszúrás, a beállításokban adható meg.
- **Szerszámhívás**: `T001.01 T021 M6` (szerszám + következő), `T0101`, `T002000` – M6 nélkül is vált.
- **Mazak programnév** (`<O0071.G>`), egymásba ágyazott megjegyzés (`(KES ( R0.8))`).
- **Névvel hívott alprogram**: `M98<O77>`, `M98 <ALPROG>` – a fájlt a neve vagy a fejléce (`<O77>`) alapján keresi, ugyanúgy, mint a számmal hívottat.
- **Előjeles zárójeles kifejezés** a címek után: `Z-[#110+2]`, `J-[10-#3]`.
- **Számlálók** (`#801=#801+1`): az üres kezdőérték itt 0-nak számít, ezért nem jelzi hiányzó adatként.
- Ha egy alprogramszámot változóból hív (`M98 P#100`), és az üres, a figyelmeztetés megmondja, honnan kapta az értékét, és melyik változót kell kitölteni.
- **Érték nélküli tengely** referencia- és gépkoordinátás mozgásnál (Mazak): `G91 G28 X Y`, `G53 G90 A C` (= 0).
- **Nézet**: vízszintes kivitelnél a Z vízszintes (jobbra), az X felfelé, mint egy esztergarajzon (*Eszterga* = Z–X elölről, *Felül* = Z–Y, *Homlok* = X–Y a homlok felől, *Tokmány* = a tokmány felől, *Hátul*, *Alul* és 4 izometrikus). **Függőleges kivitelnél** (Z felfelé, X jobbra, Y befelé – forgóasztalos esztergálás-marás, ellenorsó és alsó revolver nélkül) a megszokott maró nézetek. A **munkadarab** nézet a C elforgatást visszaforgatja. Nyersdarab-henger megadható (Ø × hossz).
- **Kivitel** a gép beállításaiban: *Vízszintes* vagy *Függőleges* – a programozás ugyanaz, csak a nézet és a gép felépítése más.
- **G53 nullpont**: ha a program nem adja meg a nullpont-eltolást, a G53 X0 Y0 Z0 (szerszámcsere-hely) helye a G54-hez képest állítható (felső fej és alsó revolver külön) – csak a rajzot befolyásolja.
- Állítható még: marómód / esztergamód M-kódjai, B és C forgásirány, G2/G3 csere, fordulatkorlát.
- Példa: Fájl → **Példa betöltése** (kitalált O2000: esztergálás, polár hatlap, radiális és homlok furatok).

Az esztergaciklusok közül a G70–G76 (G270–G276) mind szimulált. Még nem szimulált: a homlok- és palástfúróciklusok (G83–G89), hengerpalást-interpoláció (G7.1), TCP, a darabátadás (az ellenorsó mozgása csak időt ad).

### Program fényképről

Fájl → **📷 Program fényképről…**: a programot nem kell begépelni, elég lefotózni (képernyőről vagy papírról).
- **Több kép** is mehet egyszerre (🖼 Képek… / 📷 Fotó): a készítés ideje szerint sorba rendezi, a ▲ ▼ gombokkal átrendezhető, ⟳ elforgatja, ✕ kiveszi.
- A felismerés **a készüléken fut, internet nélkül**, a képek nem kerülnek sehová:
  - egy **neurális háló** (PaddleOCR, ONNX Runtime-mal) olvas, ferde, rosszul megvilágított, csíkos képernyőfotón is; a bizonytalan sort többször is elolvassa, és az eltérő olvasatot megmutatja;
  - a **két hasábos** gépképernyőt magától felismeri, a keretét (fejléc, riasztás, gombok) és a sorvégi `;` jeleket elhagyja, a megtört mondatokat összefűzi;
  - több képnél az egymást átfedő sorok csak egyszer kerülnek be.
  - Az első indításkor pár másodperc a betöltés; egy sűrű, két hasábos képernyőfotó felismerése gépen nagyjából fél perc, kevesebb szövegnél rövidebb, telefonon több. Ha a neurális felismerő nem indul el (nagyon régi böngészőmotor), a Tesseract dolgozik helyette.
- A sor elején álló **sorszámokat** (a szerkesztő margóját) levágja, a szóközök nélkül olvasott sort szavakra bontja (GOZ5OM8 → G0 Z50 M8), és **javítja a jellegzetes tévesztéseket**: GO → G0, Gl → G1, G1220 → G1 Z20, G54TRABS → G54 TRABS, X1OO → X100, vessző → pont, $2200 → S2200, „52000” → S2000 (cím nélküli szám), ívnél „16.25” → I6.25. Sorszámnak csak a sorban következő számot veszi (1, 2, 3 …), így a betűjét vesztett „2200 M3” nem tűnik el. **Sinumerik** programnál a `DEF`-ben megadott változóneveket a program többi részében is felismeri, és az elírásaikat (DEP_2Z, DEP_2, RAD _P) a pontos névre javítja – egy elírt név a szimulációban végtelen ciklust okozhatna.
- **Ellenőrző ablak**: a kép és a felismert sorok egymás mellett; a **sárga** sorok bizonytalanok (vagy a javítás tippelt) – ezeket mindenképp nézd át. Utána: **Megnyitás új programként** vagy **Beszúrás a kurzorhoz**.
- Tipp: ha a program képernyőn van, **képernyőképet** olvass be, ne a monitort fotózd. Egyébként egyenesen, élesen, árnyék és tükröződés nélkül fotózz; képernyőnél kicsit oldalról, hogy ne legyen csíkos (moaré). Egy rosszul felismert tizedesjegy veszélyes lehet – a gépen mindig ellenőrizd!

### Programok szétválogatása

Fájl → **Programok szétválogatása egy fájlból…**: ha a gép az összes programot egyetlen fájlba mentette (pl. `ALL-PROG.TXT`), O-számonként külön, kiterjesztés nélküli fájl lesz belőlük az eredeti mellett.
- Új program ott kezdődik, ahol a sor elején O-szám, `:szám` vagy `<NÉV>` áll; a kimentett fájlok `%` jellel kezdődnek és végződnek, így a vezérlőre visszatölthetők.
- Mentés előtt listát mutat: szám, megnevezés, sorok száma, és hogy van-e már ilyen a mappában. Ami nem kell, kivehető.
- Az azonos fájlt nem írja újra, az eltérőt csak külön kérésre írja felül, az eredetihez soha nem nyúl. A kétszer szereplő szám `_2` végződést kap.
- Szól, ha a fájl végéről hiányzik a `%` (a kimentés félbeszakadhatott), és ha egy sor egyik programhoz sem tartozik.

### Siemens Sinumerik programok

A program a Sinumerik nyelvet **magától felismeri** (TRANS, CYCLE83, R-paraméterek, GOTOF …), és ugyanabban a szimulációban futtatja – marón és esztergán is:
- **; megjegyzés**, MSG("…"), **címkék** (`VEGE:`) és **GOTOF / GOTOB / GOTO**, **IF … GOTOF**, **IF … ELSE … ENDIF**, **WHILE … ENDWHILE**, **FOR R1=1 TO 10 … ENDFOR**, **REPEAT … UNTIL**, **LOOP … ENDLOOP**;
- **R-paraméterek** (`R1=5`, `X=R1+10`) – a makró táblázatban `R1 (Sinumerik)` néven, #20001-ként; **DEF REAL / INT** változók; függvények (SIN, COS, TAN, ATAN2, SQRT, ABS, ROUND, TRUNC, POT …);
- **cím = kifejezés** (`X=R1*10`), **CR=** (ív sugara), **AC( ) / IC( )** egy tengelyen;
- **TRANS / ATRANS** (eltolás), **ROT / AROT RPL=** (forgatás a munkasíkban), **G500**, **SUPA**; a **TRABS**-t (egyes oktató szimulátorokban) a TRANS-szal azonos, abszolút eltolásnak veszi;
- **fúróciklusok**: **CYCLE81, 82, 83, 84 / 840, 85, 86, 89**, **MCALL** (modális hívás: a következő pozíciókon fúr);
- **alprogram**: `L10`, `L10 P3`, névvel (`KONTUR1`), visszatérés **M17 / RET**; G4 F (másodperc), LIMS=; esztergán G94 / G95 és G90 / G91.

A nem szimulált részeket (SCALE, MIRROR, POCKET- és egyéb ciklusok) figyelmeztetés jelzi a sornál.

### Szerszámlista, ciklusidő, beállítólap

Program → **Szerszámlista, ciklusidő, beállítólap…** (vagy kattints az idő kijelzésére a lejátszó mellett):
- csatornánként (bal / jobb revolver, felső fej / alsó revolver) **minden szerszám**: első sor, kezdés ideje, **ideje**, ebből a forgácsolás, fordulat (S vagy Vc), előtolás, esztergán a megmunkált tartomány (Ø és Z);
- a sorra kattintva a szimuláció a szerszám első mondatára ugrik;
- **méretezett skicc**: a kész darab metszete a nyersdarabon, te rakod fel az átmérő-, vízszintes, függőleges és rádiuszméreteket meg a feliratokat, húzással helyezed el, és kézzel át is írhatod őket; nagy darabnál elég a fele vagy félnézet, a nyersdarab elrejthető, a vonalak vastagsága, színe és a betűméret állítható;
- **lapkák**: a programban használt lapkák beállított állása a programozott ponttal és a program megjegyzésével, két revolvernél bal és jobb oldalon;
- **🖨 Beállítólap nyomtatása**: A4-es lap (fekvő vagy álló) a skiccel, a lapkákkal, a gép, a dátum, a ciklusidő, a nyersdarab és a nullpontok adataival, a megjegyzéseddel és alul a szerszámlistával. **Beállítólap mentése (HTML)**: ugyanez fájlba. Telefonon a nyomtatás az Android nyomtatóablakát nyitja meg, onnan PDF-be is menthető.

Az idők a szimuláció becslései (gyorsjárat, előtolás és szerszámcsere ideje a gép beállításai szerint).

### Mondatszámok (N)

Szerkesztés → **Mondatszámok újraszámozása / törlése…** (vagy a szerkesztő fejlécében az **N#** gomb): újraszámozás minden mondatra vagy csak a meglévő N-ekre (kezdő szám, lépés), illetve az N-ek törlése. A hivatkozások (GOTO, G70–G73 P/Q, M99 P) együtt változnak, törlésnél a hivatkozott N-ek megmaradnak. Ctrl+Z-vel visszavonható.

### Alprogramok

A kódpanel **O+** gombja (vagy Program → *Alprogramok*) megnyitja az **Alprogramok** panelt:

- **Lista**: minden hívott alprogram (az alprogramokból hívottak is, és a változóval hívottak is, pl. `M98 P#501` – ezeket a szimuláció közben derít ki, és újra megkeresi), és hogy honnan jött: ✓ *ugyanebben a fájlban*, ✓ *a főprogram mappája*, ✓ *a gép könyvtára*, ✓ *alprogram-mappa*, ✓ *kézzel* – vagy ✗ *hiányzik* (kihagyva).
- **Megnyitás**: az alprogram új fülön, szerkeszthetően (mappából / kézzel betöltöttnél az eredeti fájlba menthető). Amíg nyitva van, a főprogram szimulációja a fül – akár még nem mentett – szövegével számol.
- **Betöltés… / Csere…**: fájl kiválasztása egy adott számhoz. **Több fájl betöltése…** vagy **behúzás a panelre**: több alprogram egyszerre – a fájlban lévő O-szám (`O2000`, `<O2000…>`), ennek híján a fájlnév szerint kerülnek a helyükre.
- **Keresési sorrend**: 1) ugyanebben a fájlban, 2) a főprogram mappája, 3) a gép könyvtára (`CNC-Editor/<gép>/…`), 4) a gép **alprogram-mappái** – ezeket a panelen adhatod hozzá (＋ Alprogram-mappa hozzáadása…), gépenként megjegyzi. Egy mappán belül így keres: 1) pontos név (`O2000`, `O2000.NC`, `2000.EIA`, `.MIN`, `.TXT`, `.ISO`, `.PRG` …), 2) a fájlnév eleje bármilyen kiterjesztéssel (`O2000.CNC`, `O2000_BAL.NC`, `2000 alprogram.txt`), 3) a fájlok **tartalma**: bármilyen nevű fájl, amelynek az elején `O2000` (vagy `<O2000…>`) áll. Ha valami mégis hiányzik, a panel kiírja, melyik mappákban és hány fájl között keresett.
- **🧮 Forgácsolási számoló** (fejléc, illetve Eszközök menü): vágósebesség, fordulat, átmérő, fogszám, fogankénti, fordulatonkénti és percenkénti előtolás – bármelyiket átírva a többi kiszámolódik (V<sub>c</sub> = π·D·n/1000, f = z·f<sub>z</sub>, v<sub>f</sub> = n·f). Az átmérő és a fogszám mindig marad, amennyit beírtál (fordulat ↔ vágósebesség egymásból számolódik). Esztergálás / marás kapcsoló – marásnál fogszám és fogankénti előtolás (f<sub>z</sub>) is; kész kód (pl. `G97 S1146 M3 F0.2` vagy `S3183 M3 F637`) másolható vagy a kurzorhoz beszúrható. Az utolsó értékeket megjegyzi.
- **Futó alprogram**: amíg a szimuláció egy másik fájlban lévő alprogramban jár, a kódpanel alján megjelenik az alprogram szövege, a futó sor kiemelve (fejlécben: O-szám, sor, a hívó sor a főprogramban, beágyazott hívásnál a szint, alatta apró betűvel az alprogram fájljának helye). A főprogramban közben a hívó sor (M98 / G65) világít. Gombok: ✎ megnyitás szerkesztésre új fülön (mentés után a főprogram szimulációja és a sáv is azonnal az új szöveget használja – szerkesztés közben is a még nem mentett szöveggel számol), ⇕ nagyobb / kisebb, ✕ elrejtés (a következő alprogram-hívásnál újra megjelenik). Az ugyanabban a fájlban lévő alprogramnál nincs külön sáv: ott a főprogram szerkesztőjében világít a futó sor.
- **Megjegyzi**: a kézzel betöltött alprogramokat főprogramonként elmenti – legközelebb a főprogram megnyitásakor magától újra betölti őket (ha a fájl még megvan).
- **Androidon** a tallózással (📂) megnyitott fájl mappáját a rendszer csak külön engedéllyel adja ki. Ha a program alprogramot hív, a program rákérdez: válassz **egyszer egy felsőbb mappát** (pl. ahol a gépek könyvtárai vannak, vagy akár a belső tárhely gyökerét) – utána minden onnan megnyitott főprogram a **saját mappájában** keresi az alprogramjait (a BAL-ból megnyitott a BAL-ban, a JOBB-ból megnyitott a JOBB-ban). Az engedélyek az O+ panelen láthatók és törölhetők. A kézzel megadott alprogram-mappa kétrevolveres gépen oldalanként (bal / jobb) külön van, hogy az azonos nevű alprogramok ne keveredjenek. Böngészőben mappa nem adható meg, ott a több fájl betöltése használható.

### Makró táblázat

**#** gomb a kódpanel fejlécében. Esztergán a bal és a jobb oldalnak külön táblázata van, gépenként mentve.

- Excel-szerű rács: **szám · név · kezdőérték · aktuális érték · utolsó értékadás** (képlettel).
- A **kezdőérték** a gép makró táblázata: a program indulásakor ezek élnek. Átírás után a szimuláció azonnal ezekkel számol – pl. egy darabszám-feltétel (`IF[#550EQ19]…`) így kipróbálható.
- Az **aktuális** érték a szimuláció pillanatnyi helyén érvényes.
- A nevek a program megjegyzéseiből jönnek (pl. `#510=#510+1(T5 FURO DARABSZAM)`, `(#120 ANYAGVASTAGSAG)`), átírhatók.
- **Hiányzó értékek**: piros sor, ha a program érték nélkül olvas egy változót – megmutatja, hol.
- **Javasolt értékek**: a megjegyzésekben talált értékek (pl. `(#130=150.0 …)`) egy gombnyomással.
- **▶| Következő darab**: a futás végén kialakult számlálók (pl. `#561=#561+1`) lesznek az új kezdőértékek mindkét oldalon, a szimuláció az elejéről indul – darabról darabra kipróbálható, mi történik egy határnál. **↶** visszavonja.
- Keresés, csoportok (használt / hiányzó / helyi / közös / tartós / rendszer), rendezés, Enter / ↑↓ léptetés.
- **Beillesztés Excelből** (szám · érték · név cellák), mentés / betöltés **CSV**-be, **profilok** (pl. alkatrészenként).

### Szerszámtábla (marógép, esztergamaró)

A makró táblázat **Szerszámtábla** fülén: **T · név · hossz · átmérő · csúcs alak · R / szög · kinyúlás**. A programban használt szerszámokat magától felveszi.

| Csúcs alak | R / szög |
|---|---|
| Lapos | – |
| Gömb | (sugár = Ø/2) |
| Sarok R | sarokrádiusz, mm |
| Fúró csúcs | csúcsszög, alap 118° |
| Letörő | szög, alap 90° |

A **Kinyúlás** a rajzon látható szerszámhossz (üresen: a Hossz, ha az sincs: 3×Ø).

### fx – sor kiértékelése

Kattints egy sorra, majd **fx** gomb (vagy **F9**). A szimuláció mostani helyén:
- a sorban szereplő változók értéke,
- minden képlet és részeredmény belülről kifelé (pl. `60000+#3020 = 60004`, `COS[…]`),
- a végeredmény (X / Y / Z / F …, értékadás),
- IF / WHILE feltételnél **IGAZ / HAMIS** és hova ugrik,
- ciklusban: hányadik végrehajtás (pl. „3. / 10”).

Nem frissül folyamatosan: más sorra kattintva magától, lépés után a ⟳ gombbal (F9). Az ablak arrébb húzható.

### Mérés

A szimuláció jobb oldali gombjai:
- **ℹ Info**: pályaszakasz érintése → technológia az adott pontban, a kódban a sor kijelölve.
- **📏 Mérés**: két pont távolsága, ΔX Ø / ΔZ (marón ΔX ΔY ΔZ, esztergamarón az átmérőkkel is), szög. A végpontokra és a **munkadarab nullpontjára** ugrik.
- **⌖ Nullponthoz**: egy pont koordinátája a G54 nullponthoz képest (marón sugár és szög, esztergamarón az átmérő is).
- **Ablakok**: gépen minden ablak a fejlécénél fogva odébb húzható, a fejlécre dupla kattintás visszateszi a helyére. Telefonon a rendszer Vissza gombja előbb a nyitott menüt vagy ablakot zárja be.
- **Adatdobozok a rajzon**: a futó és a rákattintott mondat adatai a szerszám mellett vagy rögzítve, a rajz szélén jelennek meg. A rögzített doboz odébb húzható, dupla kattintásra visszakerül a helyére. Kikapcsolt buboréknál a rákattintott mondat adatai is rögzítve látszanak.
- **Kész kontúr** esztergán (Nézet menü): mutatja, milyen kontúrt ad a programozott út a beállított lapka alakjával. Nem anyagleválasztás: minden fogás a sajátját mutatja. Alapból ki van kapcsolva; ahhoz a szerszámhoz látszik, amelyiknek a lapkája meg van adva a Szerszámtáblában.
- **Betűméret** a szerkesztőben: Ctrl + görgő.
- **Mérés célkereszttel**: egérrel vékony szálkereszt jelenik meg a kéz helyett, és kattintás előtt látszik, melyik pontra ugrik (végpont, nullpont, ívközép vagy a pálya egy pontja), a koordinátájával és az első ponttól mért távolsággal. Shifttel nem ugrik pontra, görgővel nagyítható, Esc: vége. Ugyanez a célkereszt jelenik meg a kontúr eltolásánál is, ott a kijelölendő elem emelkedik ki a sorával együtt. Sima nézetben az egér alatti pályaszakasz halványan kiemelkedik.
- **Esc** kilép a mérésből, vissza info módba.

### Összehasonlítás

**⇄** gomb: két nyitott program összevetése (pl. ugyanaz a nevű program két gépről, vagy két változat). Ha csak egy másik program van nyitva, rögtön azzal hasonlít; ha több, választhatsz.

- **Egymás mellett, teljes ablakban**: bal oldalon az **A**, jobb oldalon a **B** program, színezve, sorhoz igazítva – ahol az egyikben plusz sorok vannak, a másikban csíkozott üres sáv tartja a helyet, így az összetartozó sorok mindig egy magasságban vannak.
- Színek: **sárga** = módosított sor (a soron belül az eltérő rész narancs kiemeléssel), **piros** = csak az A-ban van, **zöld** = csak a B-ben van.
- **Együtt görgetés** (kikapcsolható), középen **eltéréstérkép**: kattintásra odaugrik.
- **▲ Előző / ▼ Következő** (F7 / Shift+F7) eltérés, „3. / 7 eltérés” számláló.
- **Mindkét oldal szerkeszthető**: a változás azonnal a fülre kerül (mentés a szokásos 💾-vel), az eltérések élőben frissülnek.
- Kapcsolható: szóközök / kis-nagybetű, N számok, megjegyzések, üres sorok figyelmen kívül hagyása.
- **☰ Táblázat**: a régi, tömör nézet (csak az eltérések ± 3 sor). Telefonon (keskeny képernyőn) ez nyílik meg.
- **Esc** vagy **✕ Bezár**: vissza a szerkesztőhöz.

### Témák

**42 téma** a 🎨 gombbal, színmintákkal:

- **Világos**: Alap (kék), Notepad++, Solarized világos, Catppuccin Latte, GitHub világos, Papír, Homok, Jég, Sakura (rózsaszín), Nagy kontraszt (műhely, erős fény)
- **Sötét**: Obsidian, VS Code, One Dark, Monokai, Dracula, Nord, Tokyo Night, Catppuccin Mocha, Solarized sötét, Gruvbox, Erdő, Óceán, Grafit (középszürke), Nagy kontraszt sötét (fekete-sárga)
- **Gépvezérlő hangulat**: Fanuc, Mazatrol, Siemens Sinumerik, Heidenhain, Okuma OSP, Haas, EdgeCAM klasszikus
- **Retró**: Windows 3.1 (szürke, domború gombok, sötétkék címsorok, türkiz „asztal” a szimulációban), Windows XP (Luna: kék, átmenetes címsorok, piros bezáró gomb, kék-zöld „domboldal” a szimulációban), Amiga Workbench 1.3, Commodore 64, DOS / Norton Commander, Retro CRT zöld, Retro CRT borostyán
- **Különleges**: Cyberpunk (neon), Synthwave naplemente, Kék tervrajz, Éjszakai (vörös, nem vakít)

A szerkesztő feletti gombok (új, megnyitás, mentés, visszavonás…) saját, egyszínű rajzolt ikonok: mindig a téma betűszínét veszik fel, így sötét témán is jól látszanak, és minden gépen (Windows, Linux, Android) ugyanúgy néznek ki.

Minden szín egyenként is állítható: ⚙ Beállítások → **Színek** (kód háttér, szimuláció háttér, vonalak, betűk).

Méretek: ⚙ Beállítások → **Betűméret a szerkesztőben** (vagy gyorsan: Szerkesztés → A− / A+, Ctrl + / −, csippentés) és **Felület mérete (%)** – telefonon érdemes kisebbre venni. Androidon a rendszer betűnagyítása nem fújja fel a felületet; a méretet itt lehet állítani.

---

## Gépek és beállítások

⚙ Beállítások → **Gép**:

| | Eszterga | Marógép | Esztergamaró |
|---|---|---|---|
| Típus | egy vagy két revolver (bal / jobb), nézet (vízszintes / függőleges) | Fanuc vagy Mazak EIA vezérlés | vízszintes vagy függőleges kivitel; Mazak EIA vagy Fanuc |
| Referenciapont | bal / jobb G28 (munkadarab-koordinátában, X átmérőben) | G28 és G30 P2 (gépkoordinátában) | G28 és G30 P2; G53 nullpont (szerszámcsere-hely) a G54-hez képest – felső fej és alsó revolver |
| Kódok | szinkron M-kód tartomány | – | marómód / esztergamód M-kódjai (alap: M200, M300 / M202, M302), fő- / ellenorsó (M901 / M902), szinkron (M950–M999), W = ellenorsó tengely |
| Tengelyek | G2/G3 irány oldalanként | A tengely forgáspontja, A/C forgásirány | X átmérő / sugár, B0 iránya, B és C forgásirány, G2/G3 csere |
| Darab | nyersdarab (nem kötelező: Ø × hossz, furat Ø, homlok Z) – gyorsjárat-ellenőrzés | nyersdarab (nem kötelező: téglatest vagy henger, felső Z, magasság, furat) | nyersdarab (Ø × hossz, furat Ø, homlok Z), ellenorsó koordinátarendszerei, kész darab hossza (0 = a leszúrásból) |
| Szimuláció | gyorsjárat, szerszámcsere ideje | gyorsjárat, forgó tengely gyorsjárat, szerszámcsere ideje, szerszámtábla változói | ugyanaz, mint a marógépnél, + fordulatkorlát |

Gyári gépek: *Vízszintes eszterga* (egy revolver, ez az alapértelmezett), *Két revolveres eszterga*, *Maró Fanuc*, *Maró EIA*, *Esztergamaró*, *Függőleges esztergamaró* – mind átnevezhető, a beállításaik szabadon módosíthatók. Korábbi telepítésnél a *Vízszintes eszterga* a lista elejére kerül, a kiválasztott gép nem változik.

Új gép: a Gép mezőbe írt új névvel (átveszi a mostani gép beállításait), vagy a Beállításokban az **Új** gombbal. Törlés: Beállítások → **Töröl** (a programfájlok megmaradnak).

---

## Adatmappa

```
CNC-Editor/
  settings.json            beállítások: gépek, referenciapontok, makró táblázatok, szerszámtábla, profilok, színek
  .rendszer/               (asztali gépen, rejtett) ablak, munkamenet, gyorsítótár
  <eszterga gép>/bal/      programok
  <eszterga gép>/jobb/
  <marógép vagy esztergamaró>/programok/
```

A gépenkénti mappák csak akkor jönnek létre, amikor először mentesz beléjük.

- **Windows**: a program (`.exe`) mappájában jön létre; ha az nem írható, a `Dokumentumok` mappában.
- **Linux**: a `Dokumentumok` (vagy saját) mappában.
- **Android**: az első használatkor kiválasztott mappában (pl. memóriakártya).
- ⚙ Beállítások → **Adatmappa**: bármikor átállítható (pendrive, hálózati meghajtó). Ha ott már van `settings.json`, azt tölti be.

---

## Billentyűk és mozdulatok

| Billentyű / mozdulat | Funkció |
|---|---|
| F5 vagy szóköz | lejátszás / megállítás (a szóköz akkor, ha nem a kódban áll a kurzor) |
| Shift+F5 | vissza a program legelejére, két revolvernél mindkét oldalon |
| F10 / Shift+F10 | következő / előző mondat |
| F9 | a kurzor sorának kiértékelése (fx) |
| F7 / Shift+F7 | összehasonlításban: következő / előző eltérés |
| Ctrl+S | a projekt mentése |
| Ctrl+Shift+S | csak a program mentése |
| Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z) | visszavonás / újra |
| Ctrl+N | új program (📄) |
| Ctrl+O | megnyitás (📂) |
| Ctrl+Tab / Ctrl+Shift+Tab | következő / előző fül (azon az oldalon, ahol a kurzor van) |
| Ctrl+W | a szerkesztőben lévő program bezárása |
| Ctrl+E | a pálya szerkesztése a rajzon |
| Ctrl+Q | minden nyitott program bezárása (nem mentettnél egyszer kérdez) |
| Ctrl+F | keresés a kódban |
| Esc | mérés vége, kijelölés törlése, listák bezárása |
| Dupla kattintás a kódban | a szimuláció odaugrik |
| Görgő / két ujj csípés | zoom |
| Húzás | mozgatás (marón ↻ módban: forgatás) |
| Jobb gomb vagy Shift+húzás | forgatás (3D – marás, esztergamarás) |
| Jobb gombbal húzás (eszterga) | szabad forgatás térben |
| Shift + jobb gombbal húzás (eszterga) | forgatás a kép síkjában (a derékszög közelében bepattan) |
| Jobb klikk (eszterga) | 90°-os forgatás (Shift+jobb klikk: visszafelé) |
| Dupla koppintás a pályán | illesztés |
| Fájl behúzása az ablakba | megnyitás új fülön (asztali) |
| Ctrl + / Ctrl − / Ctrl 0 | a szerkesztő betűmérete nagyobb / kisebb / alap (Szerkesztés → A− / A+ is) |
| Két ujjas csippentés a kódban | a szerkesztő betűmérete (telefon, tablet) |
| F12 | fejlesztői eszközök (asztali) |

> A Ctrl+N / W / Q / Tab a telepített programban (Windows, Linux, Android billentyűzettel) működik; böngészőben ezeket a böngésző a saját céljaira foglalja le.

---

## Korlátok

Nem teljes CAM-szimulátor: az anyagleválasztás csak esztergán és egyszerűsítve látszik, ütközést csak a gyorsjárat és a nyersdarab között vizsgál.

Még nem szimulált (a kódban figyelmeztetéssel jelölve):
- marón a döntött sík / TCP (G68.2, G43.4), a G87 / G88 ciklus pontos útja (egyszerűsítve), a fúróciklus csak G17 síkban; Sinumerikből a SCALE / MIRROR, a CYCLE81–89-en kívüli ciklusok (POCKET, CYCLE71 …) és a tengely körüli ROT X/Y,
- esztergamarón a G83–G89 fúróciklusok, G7.1 hengerpalást-interpoláció, TCP; a G71/G72 (G271/G272) nagyolás egyszerűsítve, fogásonként; a darabátadás (az ellenorsó W mozgása) csak időt ad,

Esztergamarón a G53 mozgások (szerszámcsere-hely) helye a beállításokban megadott G53 nullponttól függ – ha a program nem adja meg a nullpont-eltolást, ezek a szürke pontozott vonalak csak tájékoztató jellegűek; a megmunkálás helye ettől független.

A marógép munkadarab nézete az A tengely forgáspontját a beállításokból veszi – ha nincs megadva, a döntött (A≠0) műveletek helye csak közelítő; a **Program (G54…)** nézet ilyenkor is hű. A forgáspont a nullponthoz képest vagy gépkoordinátában is megadható; az utóbbi minden G54-nél jó. Hogy melyik gépparaméterből vehető, az az [útmutatóban](docs/UTMUTATO.md) van.

---

## Fejlesztés

```bash
npm install
npm test           # értelmező önellenőrzés
npm run build      # src -> www
npm start          # asztali változat (Electron – Linux)
npm run dist:win   # Windows-változat (Tauri; Rust és Windowson WebView2 kell) → src-tauri/target/release/eszterga.exe
npm run dist:linux # AppImage + pacman
npx cap sync android && cd android && ./gradlew assembleDebug   # APK (JDK 21, Android SDK)
```

Böngészőben is kipróbálható: `www/index.html#demo` (példaprogrammal).

A GitHub Actions minden feltöltésnél lefordítja mind a három platformot, és frissíti a [Legújabb fordítás](https://github.com/pbalee/Eszterga/releases/tag/legujabb) kiadást és az `apk/` mappát.

Felépítés:

```
src/cnc/interp.js     eszterga értelmező
src/cnc/mill.js       maró és esztergamaró értelmező (Fanuc / Mazak, A/C és B/C kinematika, G68, G12.1, G71)
src/cnc/lathecycles.js esztergaciklusok (G70–G76, G90/G92/G94)
src/cnc/stock.js      nyersdarab: anyagleválasztás, gyorsjárat az anyagba
src/cnc/checks.js     határérték-figyelmeztetések
src/cnc/renumber.js   N mondatszámok újraszámozása / törlése
src/cnc/sinumerik.js  Siemens Sinumerik → saját belső alak (soronként)
src/cnc/splitprog.js  az egy fájlba kimentett programok szétválogatása
src/ui/splitfile.js   ennek ablaka és a fájlok mentése
src/ui/diskwatch.js   a megnyitott fájlok figyelése, újratöltés
src/cnc/ocrfix.js     fényképről felismert G-kód javítása
src/cnc/ocrmerge.js   a felismert sorokból program: hasábok, képernyőkeret, átfedő képek
src/cnc/paddle.js     PaddleOCR (szövegdetektálás + sorfelismerés, ONNX)
src/cnc/guessmode.js  melyik üzemmód programja (rossz üzemmódban megnyitva)
src/cnc/expr.js       makró kifejezések (Custom Macro B)
src/cnc/timeline.js   két revolver közös idővonala, szinkron
src/cnc/macroinfo.js  makró nevek és javasolt értékek a megjegyzésekből
src/ui/editor.js      kódszerkesztő (CodeMirror 6)
src/ui/simview.js     eszterga pályarajz
src/ui/millview.js    maró 3D nézet, arányos szerszám
src/ui/macrogrid.js   makró táblázat, szerszámtábla
src/ui/diff.js        összehasonlítás
src/ui/project.js     projektfájl (.cncproj)
src/ui/tooling.js     szerszámozás programonként
src/ui/toollist.js    szerszámlista, ciklusidő, beállítólap
src/cnc/pathedit.js   a pálya szerkesztése a rajzon (felülete: src/ui/pathedit.js)
src/cnc/offset.js     a kontúr offsetje (párhuzamos kontúr)
src/ui/sketch.js      a beállítólap méretezett skicce
src/cnc/surface.js    a megmaradt darab pontos körvonala (blank.js: sarkok, lekerekítések)
src/ui/ocr.js         program fényképről (PaddleOCR + Tesseract, a készüléken)
src/ocrpaddle.js      a PaddleOCR külön csomagja (www/ocr-paddle.js)
src/ui/themes.js      témák
src/platform/         fájlkezelés: böngésző / Electron / Tauri (Windows) / Android (SAF)
electron/             Linux asztali ablak (Electron)
src-tauri/            Windows asztali ablak (Tauri, Rust): fájlműveletek, mappaengedélyek, hordozható adatmappa
android/              Capacitor Android projekt + CncFsPlugin.java (memóriakártya, pendrive)
samples/pelda/        kitalált példaprogramok (bal / jobb revolver, esztergamaró)
test/run.mjs          önellenőrzés
```

---

## Licencek

A program saját kódja MIT-licenc alatt áll (Copyright (c) 2026 pbalee), lásd a [LICENSE](LICENSE) fájlt. A program „ahogy van” (AS IS) kerül átadásra, mindennemű garancia nélkül.

**Külső komponensek:** a teljes, automatikusan generált licencjegyzék – minden ténylegesen a programba kerülő csomag neve, verziója, licence és teljes licencszövege – a **[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)** fájlban van. Minden fordításkor újragenerálódik (`scripts/notices.mjs`), és benne van minden kiadásban: Linuxon a program mappájában (`THIRD-PARTY-NOTICES.md`, `LICENSE.txt`, valamint az Electron saját `LICENSE.electron.txt` és `LICENSES.chromium.html` fájlja), Windowson a zip-ben, Androidon és asztali gépen a programban is: Súgó → Névjegy → *teljes licencjegyzék*.

**Windows:** a programba ténylegesen befordított összes Rust-csomag (a Cargo feloldott függőségi gráfjából, Windows célplatformra) a csomagok saját licencfájljainak teljes szövegével a **[THIRD-PARTY-WINDOWS.md](THIRD-PARTY-WINDOWS.md)** fájlban van; minden Windows-fordításkor újra elkészül (`scripts/rust-notices.mjs`), és a programban is olvasható. A WebView2 a Windows része, a program nem tartalmazza.

**Android:** az APK-ba ténylegesen bekerülő összes Gradle-függőség (a tranzitív függőségekkel és a feloldott verziókkal együtt, a licenc a csomagok Maven POM-jából) a **[THIRD-PARTY-ANDROID.md](THIRD-PARTY-ANDROID.md)** fájlban van, az Apache License 2.0 teljes szövegével. Minden Android-fordításkor automatikusan újra elkészül (`scripts/android-notices.mjs`); a generátor a csomagfájlokban (.aar / .jar) lévő NOTICE állományokat is megkeresi és szó szerint átveszi, és bekerül az APK-ba is (Névjegy → licencjegyzék). Az Apache-2.0 szöveg a repóban is megvan: `licenses/Apache-2.0.txt`.

Röviden:

| Komponens | Mire | Licenc |
|---|---|---|
| [CodeMirror 6](https://codemirror.net) és függőségei (@lezer, style-mod, w3c-keyname, crelt …) | kódszerkesztő | MIT |
| [Electron](https://www.electronjs.org) (Chromium, Node.js) | Linux keret | MIT (Chromium: BSD és mások – LICENSES.chromium.html) |
| [Tauri](https://tauri.app) és függőségei (Rust) | Windows keret | MIT / Apache 2.0 (néhány: MPL-2.0, Unicode-3.0, BSD, Zlib – THIRD-PARTY-WINDOWS.md) |
| [Capacitor](https://capacitorjs.com) | Android keret | MIT |
| [Tesseract](https://github.com/tesseract-ocr/tesseract) (tesseract.js, tesseract.js-core, angol tessdata) | program fényképről | Apache 2.0 / MIT (a motorba fordított Leptonica, libpng, libjpeg-turbo, libwebp, giflib, libtiff, zlib: saját licencük – THIRD-PARTY-NOTICES.md) |
| [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) modellek (en_PP-OCRv3 detektáló, PP-OCRv6 small sorfelismerő a [RapidOCR](https://github.com/RapidAI/RapidOCR) kiadásából, latin betűkre szűkítve, ONNX formában) és jelkészlet | program fényképről (neurális felismerő) | Apache 2.0 |
| [ONNX Runtime Web](https://onnxruntime.ai) | a neurális felismerő futtatása (WebAssembly) | MIT (a beépített összetevők közleményei: THIRD-PARTY-NOTICES.md) |
| Emscripten, musl, libc++ | a WebAssembly-részek futtatókönyvtárai | MIT, Apache 2.0 az LLVM kivétellel |
| AndroidX (appcompat, core, webkit, documentfile …), Apache Cordova framework | Android könyvtárak | Apache 2.0 |
| esbuild, electron-builder, Tauri CLI, Gradle | csak a fordításhoz | MIT / Apache 2.0 |

### A témák eredete

A témák **csak színértékeket** tartalmaznak (háttér, betű, kiemelés), saját kódként újra megadva – más projektből forráskód nem került át. A szabad palettákon alapuló témák eredete:

| Téma | Eredeti paletta | Licenc |
|---|---|---|
| Dracula | draculatheme.com (Zeno Rocha) | MIT |
| Nord | nordtheme.com (Arctic Ice Studio / Sven Greb) | MIT |
| Solarized világos / sötét | ethanschoonover.com/solarized (Ethan Schoonover) | MIT |
| Gruvbox | github.com/morhetz/gruvbox (Pavel Pertsev) | MIT/X11 |
| Catppuccin Latte / Mocha | catppuccin.com | MIT |
| Tokyo Night | github.com/enkia/tokyo-night-vscode-theme | MIT |
| One Dark | az Atom szerkesztő One Dark témája (GitHub) | MIT |
| Monokai | Wimer Hazenberg színsémája | színséma – csak a színek |
| VS Code | a Visual Studio Code „Dark+” témája (Microsoft) | MIT (a VS Code nyílt forrású része) |
| Notepad++ | a Notepad++ alapértelmezett színezése | csak a színek |

A vezérlők és programok nevét viselő témák (pl. Fanuc, Mazatrol, Siemens Sinumerik, Heidenhain, Okuma OSP, Haas, EdgeCAM, Notepad++, VS Code) **csak hangulatukban** idézik az adott kezelőfelületet: logót, képernyőképet, gyári grafikát nem tartalmaznak.

### Függetlenségi és védjegynyilatkozat

Ez a szoftver független fejlesztésű termék. Nem áll kapcsolatban, nem áll partnerségben és nem áll jóváhagyási kapcsolatban a benne megnevezett CNC-vezérlő- és gépgyártókkal. A gyártónevek és védjegyek (pl. Fanuc, Mazak, Mazatrol, Siemens, Sinumerik, Heidenhain, Okuma, Haas, EdgeCAM, Visual Studio Code, Notepad++) az adott jogtulajdonosok tulajdonát képezik; a programban és a leírásban csak azt jelzik, milyen programformátumhoz vagy kezelőfelülethez igazodik a szimuláció, illetve egy téma színvilága. A repó nem tartalmaz gyártói logót, képernyőképet, kézikönyvet vagy gyári programot; a mellékelt példaprogramok kitaláltak.

### Grafikai elemek

A program ikonja (esztergált kontúr, szerszám, nullpont jel – `build-res/icon.png`, Android ikonok) és az Android indítóképe saját készítésű, ehhez a projekthez rajzolt grafika; ugyanez a licenc (MIT) vonatkozik rájuk. Gyártói logót, képernyőképet vagy más forrásból átvett képet a program nem tartalmaz. A felület ikonjai saját, egyszínű rajzok és Unicode-karakterek (a rendszer betűkészletéből).

### Asztali változat – biztonság

**Windows (Tauri):** a felület csak a program saját parancsain át ér el fájlt; ugyanazok a mappaszabályok érvényesek, mint lent (saját CNC-Editor mappa + az általad kiválasztott mappák, rendszermappa és gyökér nem engedélyezhető, szimbolikus linkek feloldva), és a program külső weboldalt nem tölthet be.

**Linux (Electron):** az Electron-ablak elszigetelt módban fut (`contextIsolation`, `sandbox` bekapcsolva, `nodeIntegration` kikapcsolva), a felület nem fér hozzá közvetlenül a Node.js-hez. A fájlműveleteket a fő folyamat végzi, és **csak a program saját `CNC-Editor` mappájában, valamint az általad kiválasztott mappákban** engedi (megnyitás / mentés ablak, alprogram-mappa választás, behúzott fájl). Új mappát csak a fő folyamat hagyhat jóvá, mindig a te választásod alapján – ha pl. egy korábbi munkamenetből visszatöltött programot olyan helyre mentenél, amelyhez még nincs engedély, a program megkérdezi, és egy mappaválasztó ablakban engedélyezheted. A meghajtó gyökere, a teljes saját (home) mappa és a rendszermappák nem engedélyezhetők; a szimbolikus linkeket a program feloldja, így engedélyezett mappából sem lehet kiszökni. A jóváhagyott mappák listája (`approved-folders.json`) a program belső mappájában van, amelyhez a felület nem fér hozzá. A program nem tölt be külső weboldalt, új ablakot nem nyit, és a behúzott fájl sem cserélheti le a felületet.

### Adatkezelés

A program **nem küld adatot sehová**: nincs benne statisztika, telemetria, reklám vagy fiók. A programok, beállítások és a munkamenet csak a saját gépeden / telefonodon vannak (`CNC-Editor` mappa, illetve a program belső tárhelye). Androidon a program csak a te kiválasztott fájljaidat és mappáidat éri el (Storage Access Framework), általános tárhely-engedélyt nem kér; az Android-felhős mentés (allowBackup) ki van kapcsolva, így a munkamenet és a beállítások nem kerülnek a Google-fiók mentésébe. Az INTERNET engedélyt a Capacitor keret alapból tartalmazza; a program nem használja.

### Kiadások

Az Android APK-t a GitHub egy **állandó, saját aláíró kulccsal** írja alá (a kulcs a repó titkai között van: `ANDROID_SIGNING`, nyilvánosan nem látható), így minden új APK frissítésként települ a régire – nem kell előtte törölni. Ha a titok nincs beállítva (pl. helyi fordításnál), az Android alapértelmezett debug kulcsa kerül rá. A kiadott APK release típusú, tehát nem hibakereshető (kódtömörítés nélkül). Az APK verziója a package.json-ból jön (`versionName` = pl. 0.6.0, `versionCode` = 600; a verzió második és harmadik része legfeljebb 99 lehet – ezt a fordítás és a teszt is ellenőrzi), így minden kiadásnál nő, és a telefon frissítésként telepíti.
