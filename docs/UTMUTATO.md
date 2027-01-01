# Eszterga CNC Editor útmutató

Rövid bemutató arról, mit hogyan lehet megcsinálni a programban. A képeken kitalált programok és darabok vannak.

> A szimuláció tájékoztató jellegű. Nem helyettesíti a gépen végzett ellenőrzést, a száraz futást és az ütközésvizsgálatot.

## 1. Az első öt perc

1. Fent válaszd ki az üzemmódot: **Eszterga**, **Marás** vagy **Eszt.-marás**. Mellette a **Gép** mezőben a gépet.
2. Nyiss meg egy programot a **📂** gombbal, vagy húzd a fájlt az ablakba. Ha csak nézelődnél: **Fájl → Példa betöltése**. Amit egyszer már megnyitottál, a **Fájl → Legutóbbi fájlok** alatt névvel és mappával megtalálod.
3. Esztergán az első alkalommal a program megkérdezi a **referenciapontot** (hova megy a G28). Gépenként egyszer kell megadni.
4. Nyomd meg a **▶** gombot (F5 vagy szóköz).

![A program felülete](utmutato/felulet.webp)

Legfelül a menüsor: **Fájl**, **Szerkesztés**, **Program**, **Nézet**, **Eszközök**, **Súgó**. Telefonon ugyanezt a **☰** gomb nyitja, ott a csoport nevére koppintva jönnek elő a műveletei.

Balra a program, jobbra a rajz, alatta a lejátszás. A rajz jobb szélén vannak a gombok, lent a **Nézet** panel, ahol a rajz irányát és a segédrácsot állítod. Bármelyik gomb fölött megállva az egérrel kiírja, mire való.

## 2. Mozgás a rajzon

| Mit szeretnél? | Hogyan? |
|---|---|
| Odébb húzni | húzás |
| Nagyítani | görgő, telefonon két ujj széthúzása |
| Térben forgatni | jobb gombbal húzás; a *Beállítások → Egér a rajzokon* pontban lenyomott görgőre állítható, ekkor a jobb gomb mozgat |
| Mi körül forog | a kurzor alatti pont körül, kis pötty jelzi |
| Illesztés | dupla kattintás a görgővel is |
| Mindent látni | dupla kattintás, vagy a **⤢** gomb |
| 90°-kal elforgatni | **⟲** és **⟳** |
| Egy sorhoz ugrani | dupla kattintás a kódban |

A pálya színei: a gyorsjárat piros szaggatott, az előtolás folytonos. A **vastag piros** vonal azt jelenti, hogy a gyorsjárat a még meglévő anyagba menne.

**Mérés:** a **📏** gombbal két pont távolsága, a **⌖** gombbal egy pont nullponttól mért helye. Az **ℹ** gombbal térsz vissza. A célkereszt magától a végpontokra és ívközepekre ugrik.

## 3. A program szerkesztése

- **💾** vagy Ctrl+Shift+S: a program mentése az eredeti fájlba. Módosított program bezárásakor menteni is lehet, az Enter mentés nélkül zár be. **↶ ↷**: visszavonás és újra.
- **N#**: a mondatszámok újraszámozása vagy törlése. A GOTO és a P/Q hivatkozásokat is átírja.
- **fx** vagy F9: kiszámolja a kurzor sorának képleteit.
- **⇄**: összehasonlítás egy másik nyitott programmal.
- **Szerkesztés → A+ / A−**: nagyobb vagy kisebb betű.
- **A kód fölötti útvonal** mutatja, melyik mappából, melyik gépről való a program. Ha nem fér ki, az eleje rövidül. **Dupla kattintás** rajta: a mappa útvonala kijelölve a vágólapra kerül. Windowson és Linuxon mellette a **mappa ikon** a fájlkezelőben nyitja meg a helyét.

**Ha a megnyitott fájl közben megváltozik** (például pendrive-ról rámásoltad a vezérlőről hozott újabb változatot), a kód fölött egy sáv szól:

- **Eltérések**: megmutatja, miben más a lemezen lévő.
- **Frissítés**: betölti az új változatot. A Visszavonással a korábbi visszahozható.
- **Marad a mostani**: nem nyúl hozzá, és ugyanemiatt többet nem szól.

![A megnyitott fájl megváltozott](utmutato/megvaltozott.webp)

Alprogramnál is szól. Ha mentenél, de a lemezen újabb változat van, előbb rákérdez, így azt véletlenül sem írod felül. Kézzel bármikor újratöltheted a **⟳** gombbal vagy a **Fájl → Újratöltés a lemezről** ponttal. A figyelés a Beállítások Megjelenés lapján kapcsolható ki.

**Egy fájlba kimentett programok szétválogatása.** Ha a gép az összes programot egyetlen fájlba mentette (például `ALL-PROG.TXT`), a program O-számonként külön fájlba teszi őket.

1. *Fájl → Programok szétválogatása egy fájlból*, majd válaszd ki a fájlt. A telefonod vagy a böngésző ilyenkor a célmappát is kérheti.
2. A listában látod a talált programokat: a számuk, a nevük, hány sorosak, és van-e már ilyen a mappában. Amelyik nem kell, annál vedd ki a pipát.
3. **Szétválogatás**. A fájlok kiterjesztés nélkül, az eredeti mellé kerülnek, és `%` jellel kezdődnek és végződnek, így a gépre visszatölthetők.

![Programok szétválogatása](utmutato/szetvalogatas.webp)

- Az eredeti fájl mindig megmarad.
- Ami már megvan, és **azonos**, azt nem írja újra. Ami megvan, de **eltér**, azt csak akkor írja felül, ha *A már meglévő, eltérő fájlok felülírása* be van pipálva. Ezzel egy javított programot is lecserélhetsz a régire, ezért előbb nézd meg, melyik a jó.
- Ha egy szám kétszer szerepel, a második `_2` végződést kap.
- Ha a fájl végéről hiányzik a `%`, a program figyelmeztet: a kimentés félbeszakadhatott, és az utolsó program hiányos lehet.

**Program fényképről.** *Fájl → Program fényképről*: papírról vagy a gép képernyőjéről olvas be programot, internet nélkül.

1. Válassz egy vagy több képet. A két hasábos képernyőt nem kell szétvágni, és ami két képen átfed, az csak egyszer kerül be.
2. Várj, amíg dolgozik. Egy sűrű, két hasábos képernyőfotó számítógépen nagyjából fél perc, telefonon több.
3. Nézd át a sorokat a kép mellett. A **sárga** sor bizonytalan, de a többit is olvasd át: egy rossz tizedesjegy a gépen veszélyes.
4. **Megnyitás új programként** vagy **Beszúrás a kurzorhoz**.

![Fényképről felismert program a kép mellett](utmutato/fenykep.webp)

## 4. A pálya szerkesztése a rajzon

Kapcsold be a **✎** gombbal, vagy **Ctrl+E**. Amit a rajzon elmozdítasz vagy törölsz, az a programban is átíródik.

![Egy vonal húzása: kékkel az új pálya](utmutato/palyaszerkesztes.webp)

**Kijelölés**

- **Kijelölés kapcsoló** (gépen a **K** billentyű is): bekapcsolva minden kattintás vagy koppintás **hozzávesz** egy elemet, a már kijelöltet pedig **leveszi**. Ha mellényomsz, az eddigi kijelölés megmarad. Ha kész vagy, kapcsold ki: a kijelölés rögzül, a rajzot szabadon mozgathatod, nagyíthatod.
- Vonalakat vagy sarkokat jelölhetsz ki, egyszerre csak az egyik fajtát.
- **Az összes megszüntetése:** a sávban a darabszám melletti **✕** (például **3 sor ✕**), gépen az **Esc** is.
- Forgatás, méretezés, offset és szám beírása közben a kijelölés magától rögzül, utána visszaáll.
- Húzz keretet üres helyről. **Balról jobbra** (kék) azt jelöli ki, ami teljesen benne van, **jobbról balra** (zöld, szaggatott) azt is, amit csak érint.
- **Telefonon** szerkesztés közben a rajzé az egész hely, a kód a **Kész** után jön vissza. Az ujjal húzás a rajzot mozgatja; a kijelölt részt akkor húzhatod arrébb, ha a **Kijelölés** már ki van kapcsolva.
- A gyorsjárat alapból kimarad a keretből, a sávban lévő pipával bekapcsolható.

**Mozgatás**

- **Húzással:** a kék vonal előre mutatja az eredményt. Más pontok közelében rájuk ugrik (zöld kör), Shift mellett csak egy tengelyen mozdul.
- **Számmal:** nyomd meg az **X**, **Y** vagy **Z** billentyűt, és írd be, mennyivel kerüljön arrébb. Több tengelyt is megadhatsz egymás után, akár húzás közben. Az **Enter** hajtja végre. Esztergán az X átmérőben értendő.

**További műveletek**

- **Delete:** törli a kijelölt sorokat. Ha a sorban más is van (például S vagy M kód), az megmarad.
- **Lekerekítés, Letörés:** kattints egy sarokra, és add meg a méretet. Több sarok egyszerre is mehet: jelöld ki a vonalakat, amelyek közé kell.
- **Dupla kattintás** egy vonalon: az egész összefüggő kontúr kijelölése.
- **Offset:** nagyobb vagy kisebb kontúr, lásd lent.
- **Forgatás, Méretezés:** a megadott középpont körül. A méretezés arányosan nagyít; ha minden oldalon ugyanannyi ráhagyás kell, az offsetet használd.
- **Ctrl+Z:** visszavonás. **Esc:** mégse, majd kilépés.

A kijelölt rész szomszédai a helyükön maradnak, és a mozgatott véghez igazodnak. A ráállás és a kiállás együtt megy a kontúrral. A program minden lépés után újraszámolja a pályát, és ha nem pontosan a kívánt mozgás jönne ki, **nem nyúl a kódhoz**, hanem kiírja, miért.

Nem húzható a ciklusok pályája (G71, G81 és társai), a külön fájlban lévő alprogram és a G68-cal elforgatott rész. Ezeket a kódban kell átírni. Ha egy sor ciklusban többször lefut, a módosítás minden futására érvényes.

**Offset: nagyobb vagy kisebb kontúr**

Az offset minden elemet a rá merőleges irányban, ugyanannyival tol el. Az ívek sugara is változik, a sarkok élesek maradnak.

1. Nyomd meg az **Offset** gombot (vagy az **O** billentyűt), és kattints a kontúr **első**, majd **utolsó** elemére. **Dupla kattintással** az egész összefüggő kontúr kijelölődik.
2. Írd be a távolságot. A rajzon mindkét irány látszik.
3. Ha az eredeti is kell, kapcsold be a **Másolat** jelölőt: megadhatod, hány fogás legyen, és hogy az eredeti elé vagy után kerüljenek. A fogások közé kiállás és ráállás is kerül. Bekapcsolás nélkül a program az eredetit írja át.
4. Válassz irányt a **+** vagy a **−** gombbal: a **+** nagyobb kontúr, esztergán az anyagtól el; a **−** kisebb, esztergán az anyag felé. A rajzon a megfelelő vonalra is kattinthatsz. Enterre a beírt szám előjele dönt.

![Offset, mindkét irány előnézete](utmutato/offset.webp)

Jó tudni:

- **Esztergán** a távolság a felületre merőleges: 0,5 mm offset átmérőben 1 mm.
- Ha egy rövid elem vagy kis belső ív már nem fér el, kimarad, a szomszédai érnek össze. Ha az egész nem fér el, a program kiírja a legnagyobb lehetséges értéket.
- Zárt kontúrnál a rá- és a kiállás változatlan alakkal megy a kontúrral.
- **G41 / G42** alatt a vezérlő is eltol, a kettő összeadódik. Erre figyelmeztet, és ott csak az átírás működik.
- Hurokban vagy alprogramban többször lefutó kontúrnál is csak az átírás működik.
- A másolatok lejátszása után ellenőrizd a kiállást, főleg ha szorító vagy váll van a közelben.

## 5. Szerszámok

**Esztergán** *Program → Szerszámtábla*: szerszámonként a lapka alakja, élhossza, csúcssugara és állása. A rajz mutatja, hol van a programozott pont.

![Szerszámtábla esztergán](utmutato/szerszamtabla.webp)

**Marón** a **#** gomb, majd a *Szerszámtábla* fül: hossz, átmérő és a csúcs alakja.

**A program a szerszámhívás zárójeles szövegéből magától kitölti**, amit tud. Marón a nevet, az átmérőt és a csúcs alakját (`T1 M6 (MARO D16)`, `T2 M6 (FURO 8.5)`), esztergán a nevet és a lapka alakját (`T0101 (CNMG 120408)`, `T0202 (35 ROMBUSZ R0.4)`), így ott már csak a helyzetét kell megnézned. A kitalált adat marón dőlt betűs. Amit te írsz be, az az erősebb.

**A név átírása a programot is átírja.** Ha a táblázatban más nevet adsz meg, a szerszámhívás sorában a zárójeles szöveg cserélődik, minden olyan sorban, ahol ugyanez a név állt. Ha a hívás mellett nem volt megjegyzés, odakerül. A vezérlő miatt a név ékezet nélküli nagybetűs lesz. A kódban Ctrl+Z-vel visszavonható. Ha a szerszámot egy alprogram hívja, a név csak a táblában változik.

**Esztergán** a *Táblázat* nézetben egyszerre látod és írod minden szerszám nevét, alakját, méretét és helyzetét. Az *Egyenként* nézetben a szár, a döntés és a bemérési pont is állítható, nagy rajzzal.

**Külön korrekció, például T0405.** A 4-es szerszám az 5-ös korrekcióval. Ha a program egy szerszámot több korrekcióval hív, mindegyik külön sort kap. Eleinte ugyanaz az alakjuk, amit átírsz, csak arra a hívásra vonatkozik. Így adható meg például egy beszúró, amelyiknek a bal és a jobb sarka is be van mérve: a T0404 helyzete *a tokmány felé dolgozik*, a T0405-é *a tokmánytól el*.

**Középen álló késnél** (rombusz, háromszög, négyzet) a *Bemérési pont Z-ben* mezővel választod ki, mihez van bemérve: a csúcssugár közepéhez (ez az alap), vagy az elméleti csúcshoz a tokmány felől vagy a szabad oldalról. A rajzon a kereszt mutatja.

**A szerszámozás a programhoz tartozik.** Amit beállítasz, azt a program megjegyzi, gépenként külön, így ugyanazon a T számon másik programnál más szerszám lehet. Új program a *gép alapjából* indul, az első módosítástól lesz sajátja. A táblázat fölött látod, melyik érvényes. Az **Átvétel, mentés…** gombbal:

- átveheted egy másik program szerszámozását,
- névvel elmentheted a mostanit, hogy máskor is betölthesd,
- a mostanit megteheted a gép alapjának, vagy üres táblával kezdhetsz.

Ezekből számol a G41/G42 pálya, esztergán az anyagleválasztás és a *Nézet → Kész kontúr a lapka szerint* is.

## 6. Nyersdarab

*⚙ Beállítások → Gép → Nyersdarab*. Nem kötelező.

- **Esztergán** pipáld be a *Nyersdarab használata* jelölőt, és add meg az átmérőt, a hosszt, a furatot és a homlok Z helyét. Lejátszás közben látszik, hogyan fogy az anyag, és a program szól, ha gyorsjárat menne bele.
- **Marón** tégla vagy henger adható meg, furattal is. Itt a darab csak körvonalként látszik, az anyag nem fogy.

A nyersdarabot a program elejére is beírhatod megjegyzésben: `(NYERS D60 X 105)`.

Alakos előgyártmányt, térbeli metszetet és marós anyagleválasztást a program utódja, a [LemonNC](https://github.com/pbalee/chipline) tud.

## 7. Két revolver

![Két revolver, két oldalon](utmutato/ket-revolver.webp)

- A két program egyszerre fut, és a szinkronkódoknál bevárják egymást.
- A **◫** gomb lépked a három rajz között: külön rajzon, egy rajzon két oldalon, **egy oldalra tükrözve**.
- *Program → Megállás-próba* megmutatja, mi történik, ha az egyik oldal lapkacsere miatt kiáll.
- Ha a gépen csak az egyik revolver dolgozik: *Nézet → Két revolverből csak a bal* vagy *csak a jobb*.

![Egy oldalra tükrözve](utmutato/tukrozve.webp)

Tükrözve a bal és a jobb pálya külön színű. A képen a vastag piros vonal egy hibát mutat: a gyorsjárat itt az anyagon megy át.

## 8. Kontúr eltolása, nagyolás simítóból

A rajz melletti **⇲** gomb, vagy *Szerkesztés → Kontúr eltolás*.

1. Add meg a kontúr **elejét** és **végét** sorszámmal vagy N számmal, vagy jelöld ki a rajzon.
2. Írd be az eltolást, például X **2** mm. Átmérőben (Ø) vagy sugárban (R) is megadhatod.
3. A lista soronként mutatja, mi változik. A rajzon narancs a kijelölés, szaggatott az új hely.
4. **Alkalmaz a programon**. Ctrl+Z visszavonja.

![Kontúr eltolása](utmutato/kontur.webp)

Ha a **Másolás** jelölőt is bepipálod, az eredeti kontúr megmarad. Az **Elé (nagyolás)** gombbal a simító kontúrból így nagyoló fogásokat készíthetsz.

## 9. Makrók

A **#** gomb nyitja a makrótáblázatot.

- A **Kezdőérték** oszlopba írod be, amit a gépen is be kell állítani. A szimuláció azonnal ezzel számol.
- Az **Aktuális** oszlop a lejátszás pillanatnyi helyén érvényes érték.
- **Piros sor:** a program olyan változót olvas, aminek nincs értéke.
- **Következő darab:** a számlálók léptetése, így kipróbálhatod, mi történik például a 20. darabnál.

![Makrótáblázat](utmutato/makro.webp)

## 10. Alprogramok

Az **O+** gomb felsorolja, milyen alprogramokat hív a program, és melyik hiányzik. Betöltheted őket egyenként, vagy megadhatsz egy mappát, ahol keresse. Lejátszás közben a kód alatt megjelenik a futó alprogram szövege.

## 11. Marás és esztergamarás

1. Válaszd a **Marás** vagy **Eszt.-marás** üzemmódot, és nyisd meg a programot.
2. Töltsd ki a szerszámtáblát, hogy a szerszám valódi méretben látsszon.
3. A Nézet panelen választasz irányt. A **↻** gombbal a húzás forgat.
4. Az idő melletti listában állítod, hogy a koordináták a munkadarabhoz, a programhoz (G54…) vagy a géphez tartozzanak.

![Marás térbeli nézetben](utmutato/maras.webp)

**Döntött asztal:** hogy a G55, G56… nullponttal, döntve készült furatok a helyükre kerüljenek, meg kell adni az A tengely forgáspontját.

**Honnan vedd a forgáspontot?** A gép vezérlőjéből, gépkoordinátában. Csak nézd meg, ne írd át:

| Vezérlő | Paraméter | Mi ez? | Hova írd? |
|---|---|---|---|
| Fanuc (30i, 31i, 32i) | 19701 | a forgóasztal helye Y-ban | *A forgáspont Y* |
| Fanuc | 19702 | a forgóasztal helye Z-ben | *Z* |
| Fanuc | 19700 | a forgóasztal helye X-ben | nem kell beírni, a G54 X értékéhez kell közel lennie |
| Fanuc | 19703, 19704, 19705 | a két forgótengely eltérése egymáshoz képest | nem kell beírni; a 19704 legyen 0 közelében |
| Mazak | S12, Y és Z | az asztal döntési tengelye | *A forgáspont Y* és *Z* |
| Mazak | S5, X és Y | a C tengely közepe | nem kell beírni, ellenőrzésre jó |

1. *Beállítások → Gép*, a **Munkadarab nézet** résznél. **Nem a G28 sorba**, az a referenciapont.
2. *A forgáspont megadása*: **Gépkoordinátában**.
3. Írd be az Y és a Z értéket, általában mindkettő mínuszos.
4. Ha a furatok a darab másik oldalán vagy a levegőben vannak, kapcsold át *A forgásirány megfordítása* beállítást.

A Mazak régebbi vezérlőin ezek a számok 0,0001 mm-ben állnak: 3150000 = 315 mm. A paraméterek neve vezérlőnként eltérhet, ha nem találod, a gépkönyv segít.

## 12. Telefonon

![Telefonon: felület, menü, számbillentyűzet](utmutato/telefon.webp)

- A **☰** gomb nyitja a menüt, a csoportok egyenként nyílnak ki.
- Fent a rajz, alatta a kód. Két revolvernél a **BAL / JOBB** gombbal váltasz.
- A **Kód** és a **Szim** gombbal bármelyiket elrejtheted.
- **Megnyitás:** a program saját tallózója nyílik. Egyszer add meg a mappát, amelyikben a programjaid vannak, utána mindig ott folytatod, ahol legutóbb jártál (a bal és a jobb oldal külön jegyzi meg). A *Mégse* vagy a telefon Vissza gombja azonnal bezárja. Ha máshonnan nyitnál meg valamit, ott a *A telefon tallózója* gomb.
- Számmezőknél a saját **számbillentyűzet** jön fel. A nyilak a következő mezőre visznek, a *Telefoné* gomb előhozza a telefon billentyűzetét.
- Első használatkor válassz mappát: *⚙ → Adatmappa*. Itt lesznek a programjaid és a beállításaid.

## 13. Beállítólap méretezett skiccel

**Program → Szerszámlista, ciklusidő, beállítólap…**, vagy kattints az idő kijelzésére. Felül a darab skicce van, mellette a programban használt lapkák beállított állása a programozott ponttal (a piros vagy fehér kereszt), a szerszám számával és a program zárójeles megjegyzésével. Alul a szerszámlista. Két revolvernél a bal revolver lapkái és táblázata bal oldalon, a jobbé jobb oldalon vannak.

**Szerszám levétele a lapról:** a lapka kártyáján vagy a lista sorában lévő **×** gombbal. Csak a lapról tűnik el, a program nem változik. A **Vissza mindet** gomb visszateszi őket.

![Beállítólap méretezett skiccel](utmutato/beallitolap.webp)

A skicc a kész darab metszete. A szaggatott barna vonal a nyersdarab, a halvány narancs az, amit a program leválaszt. Vastag vonal jelöli a megmunkált felületet. Nyersdarab nélkül csak a kész kontúr látszik.

1. **Fő méretek**: egy kattintás, és rákerül a legnagyobb átmérő, a teljes hossz, és ha eltér, a nyers méret is.
2. **Átmérő**: kattints egy vonalra vagy sarokra.
3. **Vízszintes**: kattints két pontra, és csak a köztük lévő vízszintes távolság kerül ki, akkor is, ha nem egy magasságban vannak.
4. **Függőleges**: ugyanez függőlegesen. Így mérhető a hossz, a falvastagság vagy a ráhagyás is.
5. **Rádiusz** egy lekerekítésre, **Felirat** bárhova, nyíllal.

A méret magától a legközelebbi sarokra vagy élre ugrik. Egérrel a méret a mutatót követi, a következő kattintással teszed le, az Esc elveti. Később is húzható. Ha rákattintasz, alatta **átírhatod**: a kézzel írt szöveg kerül a lapra (például `Ø44 h6`), üresen hagyva újra a mért érték. A Delete billentyű törli, a Ctrl+Z visszavonja. Görgővel vagy két ujjal nagyíthatsz.

A mért érték az, amit a megadott lapka a programozott úttal ténylegesen otthagy. Sugárkorrekció nélkül ezért egy R3-as ív belső saroknál R3.4 is lehet. Ha egy szerszámnak nincs lapkája a szerszámtáblában, a rajz pontatlanabb, erre a program figyelmeztet.

Az **Alapanyag neve** mezőbe beírhatod az anyagot, például `42CrMo4`. Nem kötelező. A fajtát és a méretet a program a nyersdarab beállításából teszi mellé: `42CrMo4, hasáb, 100 × 60 × 30 mm`, rúdnál az átmérő és a hossz, rajzolt alaknál `alakos előgyártmány` és a legnagyobb mérete. A mező alatt látszik, mi kerül a lapra. A korábban beírt anyagokat felajánlja, a név a programmal együtt megmarad.

A **Megjegyzés a lapra** mezőbe írt szöveg bekeretezve kerül a lapra. Ha üres, kézzel írható sorok maradnak. Választható a skicc nagysága, a fekvő vagy álló lap, és a szerszámpálya képe is rátehető.

**Nagy darabnál** az *Ábrázolás* listában válaszd a *csak a fél darab, nagyobban* pontot: a tengely egyik oldala kétszer akkorában látszik, az átmérők vonala ilyenkor túlnyúlik a tengelyen, de a teljes átmérőt írja. A *félnézet, félmetszet* az egyik oldalon kívülről mutatja a darabot. A **Nyersdarab** kapcsolóval a nyers alak és a barna méretei elrejthetők. A **Vonalak és betűk** gomb alatt a vonalak vastagsága, színe és a betűméret állítható; a következő új lap is ezekkel indul.

Telefonon a *Beállítólap nyomtatása* az Android nyomtatóablakát nyitja meg. Ott választhatsz nyomtatót, vagy a *Mentés PDF-ként* ponttal fájlt készíthetsz belőle. A *Beállítólap mentése (HTML)* gépen is megnyitható fájlt ad.

A méretek a programhoz tartoznak: újraindítás után is megvannak, és a projektfájlba is bekerülnek. Ha a programban módosítod a kontúrt, nézd át őket, mert ott maradnak, ahova tetted. Marásnál skicc helyett a szerszámpálya képe van a lapon.

## 14. Teljes beállítás átadása egy fájlban

*Fájl → Projekt mentése*: egyetlen `.cncproj` fájlba kerül a program (két revolvernél mindkettő), az alprogramok, a makrók, a szerszámozás, a nyersdarab és a gép beállítása a referenciaponttal együtt. Mentés előtt látod, mi kerül bele, és szól, ha hiányzik egy alprogram.

A kolléga *Fájl → Projekt megnyitása* menüponttal nyitja meg, vagy behúzza az ablakba. A LemonNC-ben készült projektet is megnyitja.

- A nyitott projekt a saját fülén van, és a gépnév listájában, 📦 jellel is látszik. A géplistát nem növeli: **bezáráskor eltűnik onnan**, mert minden benne van a fájljában. A saját gépeid, makróid és szerszámaid nem változnak.
- **Mentés:** a **Ctrl+S mindig a projektet menti**, vagyis a programot a szerszámokkal, makrókkal és nyersdarabbal együtt; az első mentésnél kér nevet és helyet, utána ugyanazt a fájlt frissíti. Csak a G-kódot a **Ctrl+Shift+S** menti. Ha a programot magad nyitottad meg, csak az első *Projekt mentése* kérdez nevet és helyet, a következők ugyanazt a fájlt frissítik. Másik néven vagy helyre: *Projekt mentése másként*. Ha csak a G-kód kell, a program *Mentés másként* pontja külön fájlba írja ki. Az alprogramok a projektben maradnak, ott szerkeszthetők és menthetők.
- **Főprogram egy kész beállítás fölé:** ha az alprogramot külön állítottad be (szerszámok, nyersdarab), nyisd meg, és válaszd a *Főprogram behívása* pontot. A kiválasztott főprogram új projektként nyílik, az alprogrammal, a szerszámokkal és a nyersdarabbal együtt; az eredeti változatlan marad. Ha a főprogram makróból tudja, mit hívjon (`M98 P#120`), megkérdezi a makró értékét, ami később a *Makrók* fülön átírható. Ezután Ctrl+S-sel mentsd.
- **Több termék egy főprogram alatt:** *Fájl → Termékek a projektben*. Minden termékhez (alprogramhoz) saját nyersdarab és szerszámozás tartozik. A *Termék hozzáadása* gombbal a külön beállított projektfájlokat veheted be egymás után. Ha a kiválasztó makrót átírod (például `#120=21`), a főprogram a másik terméket hívja, és az a saját nyersdarabjával és szerszámaival jelenik meg; a lista *Behívás* gombja ugyanezt teszi. Amit közben a nyersdarabon vagy a szerszámokon módosítasz, a látható termékhez kerül. A makrók és a gép beállításai közösek.
- **Bezáráskor** szól, ha bármi változott benne, a makró vagy a szerszám is. A két oldal programja és az alprogramok együtt záródnak.
- **Sok gép, sok munka:** a felajánlott név a gép és a program neve, például *Eszterga 1 O1000*. Érdemes gépenként egy mappát tartani. A tallózó abból a mappából indul, ahol a nyitott program vagy projekt van, ha ilyen nincs, a legutóbb használtból.
- Régebbi változatból a listában maradt projekt a *Beállítások → Gép* fülön törölhető.

A fájlban a teljes program benne van, és az eredeti mappájának utolsó négy neve is, hogy később látszódjon, melyik gépé volt. Ezért csak annak küldd el, akire tartozik.

A korábban mentett projektekben a mappa még nincs benne: nyisd meg a programokat fájlból, és mentsd újra a projektet.

## 15. Beállítások átvitele másik gépre

Minden a **CNC-Editor** mappában van. A `settings.json` fájlban vannak a gépek, a szerszámtáblák, a makrók és a színek.

1. A másik gépen zárd be a programot, és másold át az egész mappát.
2. Indítsd el, és a *⚙ → Adatmappa* alatt azt a mappát válaszd, **amelyikben a CNC-Editor van**.

## 16. Kinézet, színek

A **🎨** gombbal 42 kész téma közül választhatsz, világosak, sötétek, gépvezérlők hangulatát idézők és retrók is vannak. Minden szín egyenként is átírható: *⚙ → Színek*. A kód betűmérete a *Szerkesztés → A+ / A−*, a felületé a *⚙ → Megjelenés* alatt állítható.

## 17. Tiszta lap: minden visszaállítása

*⚙ → Adatmappa → Minden visszaállítása*: a program olyan lesz, mint az első indításkor. Alaphelyzetbe kerülnek a gépek, a referenciapontok, a makrók, a szerszámtáblák, a nyersdarabok, a színek és az elrendezés, és bezárulnak a megnyitott programok.

- **A programfájljaid megmaradnak**, és az adatmappa helye sem változik. A még el nem mentett programokat a kérdésnél név szerint kiírja.
- **Visszacsinálható:** előtte mentés készül a mostani állapotról (`eszterga-visszaallitas-elott.json`). Ugyanott az *Előző állapot visszatöltése* gombbal hozod vissza, a megnyitott programokkal együtt.

A gépenkénti könyvtár a *CNC-Editor* mappában csak akkor jön létre, amikor először mentesz bele. A korábbi változatokból maradt üres mappákat nyugodtan törölheted.

## 18. Ha valami nem jó

| Mit látsz? | Mit tegyél? |
|---|---|
| A pálya rossz helyre megy, vagy hiányzik | Kattints lent a **figyelmeztetésekre**: ott van, mit nem értett vagy mi hiányzik. |
| Hiányzó alprogram | **O+** gomb: töltsd be, vagy add meg a mappáját. |
| Rossz üzemmódban nyílt meg | *Program → Program átvitele másik üzemmódba, oldalra*. |
| Valami nem frissült | **⟳** gomb a kód fölött. |
| Nem fogy az anyag | Esztergán kapcsold be a nyersdarabot, és add meg a méretét. |

**Tizedes:** a számmezőkbe ponttal és vesszővel is írhatsz, a program ponttá alakítja. A programszövegben csak a pont jó, ahogy a gépen is.

**Számolás a mezőkben:** bármelyik számmezőbe képletet is írhatsz, például `5-2`, `8*2,2` vagy `(120-35)/2`. A mező mellett rögtön látszik az eredmény, és Enterre, Tabra vagy a mezőt elhagyva az kerül be. Jó a `sqrt(2)` és a `sin(30)` is (fokban). Hibás képletnél a mező pirosan felvillan, és marad az előző érték. Telefonon a műveleti jelek a számbillentyűzet felső sorában vannak; a ± az előjelet váltja.

## Fontosabb billentyűk

| Billentyű | Mit csinál |
|---|---|
| F5 vagy szóköz | lejátszás, megállítás (szóköz: ha nem a kódba írsz) |
| Shift+F5 | vissza a program elejére |
| F10, Shift+F10 | következő, előző mondat |
| F9 | a sor kiértékelése |
| Ctrl+E | a pálya szerkesztése a rajzon |
| Ctrl+S | a projekt mentése |
| Ctrl+Shift+S | csak a program mentése |
| Ctrl+O, Ctrl+N | megnyitás, új program |
| Ctrl+Z, Ctrl+Y | visszavonás, újra |
| Ctrl+Tab, Ctrl+W, Ctrl+Q | következő fül, a program bezárása, minden program bezárása |
| Ctrl+F | keresés a kódban |
| Ctrl + / Ctrl − | betűméret a kódban |
