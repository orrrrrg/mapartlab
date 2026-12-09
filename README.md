# MapartLab (lokal)

Früher «Mapart Split». Öffentliche Version für GitHub: Ordner `MapartLab/` (englisches README, GPL-3.0, Credits).

Die Oberfläche der Seite ist englisch.

Eigenständige Mapart-Seite auf Basis von DaMapArts (GPL-3.0, https://github.com/iiroak/DaMapArts).
Öffnen: `index.html` doppelklicken (Ordner `assets/` daneben lassen). Kein Server, keine Installation, kein Internet nötig.
Zum Laden eine Datei auf die Vorschau ziehen oder die leere Fläche anklicken. Die Dateiauswahl lässt
sich auch per Tastatur öffnen. Zum Ersetzen eine neue Datei auf die Vorschau ziehen.
Mit − und + (ganz rechts über der Vorschau) zoomst du in feinen Stufen von je etwa 15 %, bis das Bild noch etwa 160 Punkte gross ist.
Mit + geht es zusätzlich vier Stufen über die eingepasste Grösse hinaus (je etwa 25 %, scharf); die Vorschau lässt sich dann scrollen.
Die Vorschaubox bleibt dabei immer gleich hoch, auch bei Querformat-Bildern.
Ein neues Bild startet zwei Zoomstufen unter der grössten passenden Vorschaugrösse. Der Zoom wirkt nur auf die Anzeige.
«Smart» neben «Map-Grösse» passt die andere Seite ans Bildformat an, sobald du Breite oder Höhe änderst.
Die zuletzt eingegebene Seite bleibt fest. Die zweite Seite wird auf ganze Maps zwischen 1 und 16 angepasst.
Die Split-Auswahl zeigt «All» (ganze Karte) oder einen einzelnen Split «X.Z» (wie Exportname `X_Z`).
Ein Split zeigt in Mapart, Original und Material-Isolation nur seine 128×128 Pixel. Die Materialliste zählt dann
nur diesen Split inklusive seiner Noobline. Das ZIP umfasst alle Splits. Ein neues Bild startet in der Ansicht «All».
Der Export-Knopf steht oben rechts an der Vorschau.

Fest eingestellt: Minecraft Java 1.21.4 (DataVersion 4189).

Auswahllisten: Überfahren zeigt nur die Vorschau der Mapart; Einstellungen, Blockliste und Material ändern sich erst
beim Anklicken (kein unruhiges Flimmern). Ohne Klick bleibt alles wie vorher.

Neu (Dez. 2026, Vergleich mit MapartCraft Local Studio):
- Dithering: zusätzlich Sierra, Sierra Two-row, Stucki, Burkes, Fan, Shiau–Fan 1/2, Bayer 2×2 und 8×8, Cluster Dot 4×4,
  Halftone 8×8; Stärke bis 200 %; «Rotation» 0–90° dreht Muster-Verfahren (Bayer, Cluster, Halftone, Blue Noise).
- Image: Gamma und Auto levels (Kanäle strecken). Auto palette: k-means in Lab mit 8/16/32 Farben, je Gruppe die
  nächste verfügbare Kartenfarbe (deckt das Bild ab statt nur der häufigsten Farben wie «Colours»).
- Cleanup: Noise filter Median / Bilateral / Guided mit Stärke; Islands: Flächen eines Blocks unter N Pixeln bekommen
  den häufigsten Nachbarblock (weniger Einzelblöcke; für Pixel Art/Illustration, nicht für Fotos mit Dithering).
- Wiederherstellen: Bild, Einstellungen und Korrekturen werden laufend im Browser (IndexedDB) gesichert und beim
  nächsten Öffnen automatisch geladen. Ein neues Bild ersetzt den gesicherten Stand.

- Surface «none» (erste Option, Standard): keine Plattform-Lücken, jedes Pixel ist ein Block. Darunter liegt Mud, darum stehen
  alle Blöcke zur Wahl, die auf Mud gehen; die Mud-Farbe gibt es als Full Block «mud» (normaler Ton, kein Abdunkeln
  und kein Aufhellen des Nachbarn). Unter dem Zahnrad bei BLOCKS kann man stattdessen cyan_terracotta wählen.
- Noobline: erste Option «none», neu Standard (vorher mirror top row).
- Staircase-Standard: Type Classic, Under «No blocks» (Support none), Noobline none.

- Size bis 65 × 65 Maps (8320 × 8320 Blöcke). Über 16 × 16 Maps rechnet die Seite im Hintergrund Map-Reihe für Map-Reihe
  (processLarge in core.js, OffscreenCanvas im Worker): erst ein Plan auf einer verkleinerten Kopie (Blockauswahl, Smart,
  Colours, Auto palette, Auto levels), dann jede Reihe mit dieser Auswahl. Keine Leinwand fürs ganze Bild (Safari-Grenze
  16 Mio. Pixel): die Vorschau wird direkt in Bildschirmgrösse gemittelt, die Mapart-PNG ohne Leinwand erzeugt.
  Richtwerte (Chrome): 20 × 20 ≈ 5 s, 40 × 40 ≈ 14 s, 65 × 65 ≈ 35 s Rechnen; Export 65 × 65 ≈ 4–5 Min., ZIP ≈ 235 MB.
  Bis 16 × 16 bleibt alles wie bisher (gleiche Ergebnisse). Einzelne Blöcke sieht man bei grossen Maparts über Split.

Preset (oberster Kasten links, über Tech): eigene Voreinstellungen auswählen; erste Option «none» (kein Preset).
Beim Öffnen steht das zuletzt gewählte Preset da, sonst none (auch wenn es keine Presets gibt). Wird danach etwas an den
Teilen des Presets verstellt, wird das Feld leer (Preset nicht mehr aktiv). Überfahren zeigt nur die Vorschau,
ein Klick übernimmt; × rechts im Listeneintrag löscht das Preset nach Rückfrage im Eintrag («Delete? Yes / No»). Zahnrad: «Settings» mit Tech, Image, Size, Blocks auf
einer Linie (welche Teile das Preset übernimmt, alle oder einzelne), darunter ein Feld wie beim ZIP-Download: Namen
eingeben und mit + (oder Enter) speichern. ↓ daneben lädt alle Presets als Datei «mapart-presets.json» herunter;
die Datei auf die Seite ziehen lädt sie wieder (gleicher Name wird ersetzt). Gleicher Name überschreibt. Ein Preset mit nur einzelnen Teilen lässt die
übrigen Einstellungen unverändert. Bei einem neuen Bild wird das gewählte Preset wieder angewendet. Gespeichert im
Browser auf diesem Computer (localStorage «mapart-presets»), nichts geht online. Neben dem Namen stehen die Teile,
wenn das Preset nicht alle vier enthält. Blocks umfasst Version, Block je Farbe, die Kästchen Carpet/Piston/Full und
die Blockauswahl.

Size steht rechts über Material (Smart-Häkchen im Titel, darunter Breite/Höhe und die Blockzahl).

Tech (Kasten unter Preset, aufgebaut wie Image: Mode rechts im Titel, daneben ein Zahnrad, das Platform und Noobline darunter aufklappt;
bleibt bei neuem Bild erhalten, steht auch in der Projektdatei):
- Mode (Kopf): nur Flat oder Staircase. Bei Staircase erscheint unten «Type» (die Einstellungen klappen dann auf):
  Classic (Standard; Stufen genau ±1), Valley (nach jedem Abstieg so tief wie möglich, deutlich niedriger),
  Upwards (nur normal/hell), Downwards (nur dunkel/normal), Full Light, Full Dark. Die zuletzt gewählte Art bleibt gemerkt.
  Staircase nutzt pro Block die drei Kartentöne: hell = höher als der Block nördlich, normal = gleich, dunkel = tiefer.
- Surface (früher Platform): was unter der Mapart liegt, angezeigt wie in der Blockliste (Würfel, Farbe, «· name_platform»).
  Zur Wahl: void (End), ocean, mud (Standard), snow, sand, moss, netherrack, grass, dirt, cobblestone.
  Flat: Lücken zeigen die Plattform (Zeile «…_platform» in Blocks). Void: kein Untergrund, Lücken wären durchsichtig,
  darum keine Lücken als Farbe, jeder Pixel ist ein Block.
  Void und Ocean (Flat): Teppiche, Druckplatten usw. bekommen im Export einen Cobblestone als Stütze darunter (NBT 2 hoch).
  Ocean: tiefes Wasser, Lücken immer dunkel.
  Unterlage der Piston-Clear-Blöcke (bestimmt, welche Blöcke unten bei Blocks zur Wahl stehen):
  Flat: die Surface. Void und Ocean: Häkchen «Glass platform». Ohne Glas nur Full Blocks; mit Glas (keine Kartenfarbe,
  Lücken zeigen weiter Void bzw. Wasser) auch Carpets, Platten usw., aber keine Pflanzen.
  Staircase: Surface ist ausgeblendet (keine Lücken). Stattdessen, wie bei MapartCraft/DaMapArts:
  - Under («Add blocks under»): No blocks, Important blocks (Standard, nur unter Teppichen, Platten usw.),
    All blocks (optimized), All double (optimized). Die beiden «optimized» folgen den Regeln von MapartCraft/DaMapArts:
    Stützen nur dort, wo der Treppenverlauf (Töne der Nachbarblöcke) und stützpflichtige Blöcke sie brauchen; «double» setzt
    an Abwärtsstufen eine zweite darunter, damit die Treppe durchgehend begehbar und baubar ist. Bei «No blocks» stehen nur Full Blocks und cobweb zur Wahl; Support zeigt dann «none» und ist gesperrt
    (der gewählte Stützblock bleibt gemerkt).
  - Support («Block to add»): netherrack (Standard), cobblestone, stone, smooth_stone, dirt, grass, mud, moss,
    oak_planks, glass. Daraus bestehen die Stützen; die Noobline-Kopie nimmt ihn, wo nötig, ebenfalls.
  Regeln: Teppiche, Druckplatten, Kerze, Resin Clump, Pointed Dripstone, Decorated Pot und Glow Lichen gehen auf jeder
  festen Unterlage. crimson_roots, closed_eyeblossom und pink_petals nur auf Erde-artigem: mud, moss, grass, dirt.
  Staircase: statt white_candle gibt es cobweb (gleiche Farbe, hängt frei in der Luft, braucht keine Stütze); es geht
  auch bei «No blocks». Flat: white_candle wie bisher.
  Blöcke sind entweder platzierbar und angewählt oder erscheinen gar nicht: was durch einen Wechsel neu platzierbar wird,
  wird automatisch angewählt. Nicht passende Blöcke verschwinden aus der Liste, Kästchen ohne passende Blöcke werden gesperrt, und für die
  fehlenden Farben springen die Full-Block-Ersätze ein (z. B. netherrack, green_terracotta, azalea_leaves).
  Die gewünschte Kombination der Kästchen bleibt gemerkt. Die Plattform-Zeile (Lücke) gehört zu keiner Gruppe.
  Ist die Plattform nicht Mud, fehlt die Mud-Farbe; dafür kommt cyan_terracotta (Full Block) automatisch dazu,
  sofern Full Block an ist. Der Zähler bei Blocks zählt Kartenfarben der aktuell verfügbaren Blöcke.
  Staircase: die Plattform wird als echter Block gesetzt, bildet die Noobline und liegt als Stütze unter Teppichen,
  Druckplatten usw. Bei Void und Ocean nimmt der Export dafür Cobblestone. Die NBT ist so hoch wie die Treppe.
- Noobline (Auswahlliste): Zusatzreihe nördlich jeder Map (Z=0) als Bezug für die erste Bildreihe.
  «mirror top row» (Standard): die oberste Bildreihe wird kopiert (wie bisher). «none»: keine Zusatzreihe, die NBT ist
  128 statt 129 Blöcke lang, nördlich liegt nur die Plattform (Flat: erste Reihe wie nach einer Lücke; Staircase: erste Reihe hell).
  Oder ein Block für die ganze Reihe (Farbe egal, die Reihe liegt ausserhalb der Map): cobblestone, netherrack, dirt,
  white_carpet, black_carpet, white_wool, black_wool, angezeigt wie in der Blockliste.
  Flat mit festem Block: die erste Reihe wird wie nach einem Block schattiert (Lücken dort dunkel).
  Staircase: die Noobline steht in passender Höhe, Carpets bekommen darunter eine Stütze.
- Stift und Radierer wählen bei Staircase den Ton, der dem Originalbild an der Stelle am nächsten ist.
- Die Material-Liste zählt nur Bildblöcke (Noobline und Stützen nicht).

Optionen (Zahnrad rechts im Titel «Image» klappt sie auf):
- Auswahllisten (Voreinstellung, Verfahren, Farbabstand): Überfahren eines Eintrags zeigt ihn sofort in der
  Vorschau, erst ein Klick übernimmt ihn. Schliessen ohne Auswahl (Esc, Klick daneben) stellt den bisherigen Stand wieder her.
- Voreinstellung (IMAGE): Standard (wie bisher), Photo, Illustration (Comic, Anime, Logos, Vektorgrafik: ruhiges Muster statt Rauschen,
  Konturen scharf), Grayscale (Sättigung 0: Bild in Graustufen, nimmt fast nur graue Blöcke), Pixel Art (kein Dithering:
  saubere Flächen, harte Kanten, Scaling Pixel mit Auto scale, wie «Clean Pixel» bei MapartCraft), Pop Art (höchstens 16 Kartenfarben, Bayer 3×3,
  kräftigere Farben und mehr Kontrast, angelehnt an «Low-Block» bei MapartCraft).
- Bild-Regler (Zahnrad bei IMAGE): Brightness, Contrast, Saturation, neu Red / Green / Blue (Anteil der Farbe, 100 % = unverändert)
  und Colours (nur so viele Kartenfarben verwenden, die das Bild am meisten braucht; All = keine Grenze). Neu auch Bayer 3×3.
  Weichen die Regler von allen Voreinstellungen ab, ist keine markiert. Die Einstellungen bleiben beim nächsten Öffnen erhalten.
- Block-Icons: neu aus den Minecraft-1.21.4-Modellen gerendert, wie im Inventar (Seiten- und Oberseiten richtig, Falltüren,
  Druckplatten, Grindstone usw. in 3D, flache Items wie im Spiel). Erzeugt mit test/build_icons.py → assets/block-icons.png;
  Blöcke aus neueren Versionen ohne Modell behalten das bisherige Bild.
- Standard-Blöcke ohne Preset (auch bei jedem neuen Bild): je Farbe der in Survival (z. B. 2b2t) am einfachsten zu
  bekommende Block – Oak Leaves (Foliage), Dirt, Cobblestone, Cobbled Deepslate (Grass Block, Quartz Block und Diamond
  Block bleiben); die übrigen Farben behalten Wolle/Teppich, Planken, Terrakotta usw.
- «?» ganz links in der Werkzeugleiste: Guide mit Reitern UPLOAD, PRESET, TECH, IMAGE, BLOCKS, SIZE, MATERIALS, PREVIEW,
  TOOLS, EXPORT (anklicken, ← → oder «Back/Next»). Jede Seite zeigt Bilder der Bedienelemente mit nummerierten Markierungen
  und kurzen Erklärungen, Beispiele mit dem 2b2t-Logo (z. B. Magic Wand wählt das «b», Material anklicken zeigt nur das rote
  «2b»). Bilder neu erzeugen: python3 test/build_help.py <bild> (Playwright). «Map grid» heisst nur noch «Grid».
- IMAGE-Einstellungen in Abschnitten zum Auf- und Zuklappen (Titel mit Linie und mehr Abstand nach oben): offen sind
  Scaling, Dithering und Image (Helligkeit, Kontrast, Sättigung); zugeklappt Colour balance (Rot/Grün/Blau, Gamma,
  Auto levels), Palette (Colours, Auto palette), Crop, Colour matching und Cleanup. Auf/zu wird gemerkt; ein zugeklappter
  Abschnitt mit veränderten Werten zeigt ein kleines Quadrat.
- Titel «MapartLab». Im Guide (?) neuer Reiter ABOUT mit Credits (MapartCraft, MapartCraft Local Studio, DaMapArts),
  Lizenz (GPL-3.0, Texturen © Mojang) und Disclaimer; der Disclaimer steht auch klein unten in jedem Guide-Fenster.
- Bild-Knopf (Bild-Symbol mit «+», eckiger Rahmen) als erster Knopf in der Werkzeugleiste direkt vor Layer; «?» steht ganz links: Bild öffnen per Dateiauswahl, auch wenn schon ein Bild
  offen ist (sonst wie Hineinziehen). Einen eigenen Entfernen-Knopf gibt es nicht mehr – gelöscht wird pro Ebene (siehe Layer).
- Preset «none» setzt alles auf Standard (wie ein neues Bild): Tech Flat, Surface none, Noobline none, Image Standard,
  Standard-Blöcke, dazu Layer 1, Stift redstone_block (rot), Pinsel 1, Zoom 4 Stufen unter der grössten Stufe, Grösse 1 × 1
  mit Smart an. Diese Standards gelten auch bei jedem neuen Bild; ohne gewählte Blöcke zeigt Palette accuracy 0 %.
- Durchsichtige Bilder (PNG/WebP mit Transparenz): beim Laden kommt die Frage nach der Hintergrundfarbe (alle gewählten
  Blockfarben als Felder) oder «No background». Mit Farbe liegt sie auf Layer 1 («Fill · Block», radierbar/übermalbar), das
  Bild auf Layer 2 (heisst wie das Bild, Ränder werden mit der Farbe gemischt); ohne Hintergrund bleiben durchsichtige
  Stellen ohne Block (vorher wurden sie weiss). Gilt auch für Projektdatei und Wiederherstellen.
- Palette accuracy (fest im IMAGE-Kasten unter dem Titel, immer sichtbar, eine Zeile): wie nah die Mapart dem Bild kommt = 100 % minus mittlerer
  Farbabstand ΔE (Lab) je Pixel; 100 % = jedes Pixel genau getroffen.
- Neu aus MapartCraft: Dithering «Improved pattern (pairs)» (zwei nächste Kartenfarben, Bayer-8×8-Schwelle, ruhiges Muster)
  und Farbabstand «Lab D50 (like MapartCraft)» sowie «RGB (Euclidean)».
- Scaling (Zahnrad bei IMAGE, wie bei MapartCraft Local Studio): Method Smooth (Flächenmittel, Standard), Pixel (nearest:
  harte Kanten, keine Mischfarben) oder High quality (Lanczos-3, etwas schärfer). Bei Pixel «Auto scale»: erkennt
  hochskalierte Pixel Art (jedes Art-Pixel 2–8 × gleich gross, zeigt «detected ×N») und nimmt das echte Raster, sonst
  «1:1 pixels». «Pixel grid»: feine Linien zwischen den Blöcken in der Vorschau, sobald ein Block mindestens 4 Bildschirmpixel
  gross ist (nur Anzeige).
- Dithering: Keins, Floyd–Steinberg, Atkinson, Sierra Lite, Jarvis-Judice-Ninke, Bayer 4×4, Blue Noise,
  Dizzy (zufällige, feste Reihenfolge; nach gist.github.com/liamappelbe/c2c76ad1ba655aa1caae5da40bcadc7e);
  Stärke 0–100 %, Zickzack-Durchlauf, «Kanten scharf halten» (an Kanten kein Dithering) mit Schwelle.
- Farbabgleich: Lab, Oklab oder CIEDE2000; «Helligkeit gewichten» bevorzugt passende Helligkeit vor Farbton.
- Bild: Helligkeit, Kontrast, Sättigung, Rauschfilter (Bilateral), Zuschnitt mit Zoom und Versatz.
  Transparente Stellen werden weiss.
Das Bild wird exakt flächengemittelt verkleinert. Die Berechnung läuft im Hintergrund (Web Worker),
ohne Worker-Unterstützung direkt auf der Seite.

Kartenschattierung (Flat): Alles liegt auf Y=0 über der Mud-Plattform. Ein Block direkt südlich einer Mud-Lücke
erscheint deshalb hell, eine Mud-Lücke südlich eines Blocks dunkel. Wasser (Waterlogged Leaves) ist immer hell.
Vorschau und Dithering rechnen mit diesen echten Kartenfarben.
Farbfelder (BLOCKS und MATERIAL): bei Staircase quadratisch in Streifen mit allen Abstufungen der Bauweise (dunkel → hell, wie MapartCraft),
bei Flat eine Farbe; Wasser immer nur hell.
Blocks: Neben dem Zähler stehen drei Kästchen: Carpet (nur Teppiche), Kolben (übrige Piston-Clear-Blöcke inkl. Mud) und Block (Full Blocks).
Ein Kästchen steht für die ganze Gruppe: ausschalten wählt alle Blöcke der Gruppe ab, einschalten wählt wieder alle an.
Umgekehrt ist ein Kästchen an, sobald ein Block seiner Gruppe gewählt ist (z. B. alle aus, dann emerald_block anwählen → Full an).
Alle aus ist möglich: dann ist nichts gewählt und man wählt einzelne Blöcke in der Liste an (z. B. nur einer = einfarbige Fläche).
Ohne gewählte Blöcke springt die Vorschau auf Original und mit Blöcken wieder auf Mapart.
Ist Full Block an, kommen für die Farben, deren Piston-Clear-Gruppe abgewählt ist, passende Full Blocks dazu
(gleiche Kartenfarbe: Wolle statt Teppich, Bretter/Stein/Eisen-/Goldblock statt Druckplatten, Terracotta, Netherrack,
Verdant Froglight, Mushroom Stem, Azalea Leaves usw.), als 3D-Würfel wie die übrigen Full Blocks
(assets/block-cubes.png, Würfel mit test/build_cubes.py aus textures.png gerendert).
ZIP-Inhalt: Zahnrad neben dem Download klappt nach oben auf. Wählbar: NBT files, Mapart image, Original image,
Project file (Standard: alle vier) und neu Material list (.txt, ganzes Bild mit Items/Stacks/Dubs). Ohne Auswahl kein Download. Gesperrt ist das Feld gedämpft lila (wie nicht gewählte Blöcke), bereit grün.
Neu wie bei MapartCraft (Standard aus):
- Litematica (.litematic): pro Split `Name_X_Z.litematic` (Litematica-Format Version 6), gleicher Bau wie die NBT
  inkl. Noobline, Stufen und Support; DataVersion der gewählten MC-Version. Direkt im Litematica-Mod ladbar.
- Map files (map_N.dat): pro Split eine fertige Kartendatei (locked, Massstab 1:1) mit den Farben der Vorschau.
  In `world/data/` kopieren, im Spiel mit `/give @p filled_map[map_id=N]` holen (1.20.5+). Die Nummerierung beginnt bei 0
  und geht zeilenweise durch die Splits – vorhandene Karten mit gleicher Nummer werden überschrieben, also vorher sichern.
Nicht übernommen: der 3D-Viewer «View online» von MapartCraft.

Zahnrad bei BLOCKS (schliesst die anderen Zahnräder; Filter und Liste sind solange ausgeblendet):
- Version: Minecraft 1.12.2 bis 26.3 (1.21.11, 26.2, 26.3 neu; Standard 1.21.4). Daten und Bilder der neuen Blöcke
  (Sulfur, Cinnabar, Poplar, Shelves, Wool/Concrete Stairs und Slabs, Copper Lanterns …) aus MapartCraft Local Studio
  (GPL-3.0, test/build_colours.py mit coloursJSON.json + supportedVersions.json). Bestimmt Blocknamen (z. B. 1.12.2: carpet mit Farbe),
  welche Blöcke es gibt (z. B. pale_oak, resin, eyeblossom erst ab 1.21.4, mud ab 1.19) und die DataVersion der NBT.
  Surface, Support und Noobline zeigen nur Blöcke, die es in der Version gibt.
  Stämme gibt es stehend (Ringe oben) und liegend «(horizontal)» in zwei Farben, Blätter auch «(waterlogged)» –
  das ist richtig so (andere Kartenfarbe); die NBT setzt axis bzw. waterlogged. Würfelbilder: test/build_variants.py.
- Rangliste fix: Solange die Maus in der Blockliste ist, bleibt die Reihenfolge stehen (An-/Abwählen ohne Springen).
  Jede Zeile zeigt rechts die Zahl nach der eigenen Sort-Wahl (Color = keine, Rank = Platz, sonst Menge in Items, Stacks oder Dubs): gewählt hell
  «3» bzw. «0.3», abgewählt mit Pixeln dunkler «~5» bzw. «~0.3» (nach dem Anwählen); ohne Pixel nichts. Beim Verlassen der Liste wird nach kurzer
  Pause weich neu sortiert; neue Einstellungen (Tech, Image, Size, Filter, Sort, Blockarten) sortieren sofort.
- Auswahlfeld rechts in der Zeile der Filter-Kästchen (Carpet, Piston, Full): Color (nach Farbton, ohne Zahlen) oder Rank, Items, Stacks, Dubs (meistgebraucht zuerst, Zahl als
  Platz bzw. Menge). Ohne Bild immer nach Farbe. BLOCKS und MATERIAL haben je ihre eigene Wahl.
  Bei Rank/Items/Stacks/Dubs trennt eine feine Linie: darüber Blöcke mit Pixeln im Bild (nicht gewählte Full Blocks: die mit «All»
  Pixel bekämen), darunter Blöcke ohne Pixel – leicht blasser. Reihenfolge darüber = MATERIAL (gleich gezählt, Noobline doppelt), danach
  nicht gewählte Blöcke, die beim Anwählen Pixel bekämen. BLOCKS wird nach jeder Rechnung neu sortiert. Diese nicht gewählten Blöcke stehen in jeder Ansicht genau dort, wo sie nach dem
  Anwählen unter den gewählten stünden: Nach jeder Rechnung rechnet der Worker für jeden davon das Bild mit «Auswahl + Block»
  durch (refineGain) und sortiert dann nach. Bis das fertig ist (bei grossen Bildern einige Sekunden), gilt eine Schätzung. Die Plattform (mud_platform) steht immer in der Liste (auch mit Filter);
  bei MATERIAL steht ihre Anzahl ausgebleicht (Lücken, wird nicht gebaut). Tooltip auf «BLOCKS x/y»: welche Farben fehlen.
- Pro Kartenfarbe zwei Plätze: Piston clear und Full block, jeweils mit allen Blöcken dieser Farbe (Daten aus DaMapArts,
  test/colours.json, erzeugt mit test/build_colours.py). Welcher Platz genutzt wird, entscheiden wie bisher die Kästchen,
  Surface/Support und die Platzierungsregeln. Gibt es den gewählten Block in der Version nicht, wird ein anderer dieser Farbe
  genommen. Gespeichert wird im Browser und in der Projektdatei; Auswahl und Projekte merken sich Blöcke über ihren Platz.

Filter: drei Kästchen Carpet, Piston, Full nebeneinander, einzeln oder kombiniert anwählbar. Standard: kein Kästchen
gedrückt = alle Blöcke sichtbar. Gedrückte Kästchen zeigen nur diese Gruppen (alle ihre Blöcke).
Die Auswahl bleibt nach dem Neuladen erhalten.
Ein neues Bild setzt alles auf Standard (ausser ein Preset ist gewählt – dann gilt danach das Preset): Image, Tech
(Flat, Surface none, Noobline none), Blocks (alle drei Kästchen, Filter alle aus = alle Blöcke sichtbar, Sort Color),
Material Items; die eigene Auswahl wird verworfen. MC-Version, Block je Farbe und ZIP-Inhalt bleiben.
Noobline none: Vorschau und Töne wie mit einer festen Noobline-Reihe auf Kartenhöhe (viele haben sie in der Plattform
schon fest verbaut; Mud-Lücken in der ersten Reihe also dunkel wie überall nach einem Block) – keine hellere
erste Reihe, weder oben noch an Kartengrenzen, bei Flat und Staircase. Im Export fehlt nur die Noobline-Reihe selbst;
bei Staircase stimmen die Höhen zu einer gedachten Noobline. Die erste Reihe zählt in MATERIAL nicht doppelt.
«+ Add single Full Blocks» zeigt nur die Vollblöcke zum Auswählen; «Show all selected blocks» zeigt danach alle gewählten Blöcke. Ein Klick auf eine Zeile schaltet den Block um. Die Liste ist immer nach Verbrauch im ganzen Bild sortiert, die meistgebrauchten Blöcke zuoberst
(bei «+ Add Full Blocks» nach dem Verbrauch bei «All»); ungebrauchte Blöcke folgen in Farbreihenfolge. Abgewählte Blöcke behalten ihren Platz (zuletzt gemessener Verbrauch);
neu sortiert wird erst bei neuem Bild, neuer Grösse oder geänderten Optionen.
Anteil (z. B. «1.2 %»): steht bei jedem abgewählten Block, der beim Anwählen Pixel bekäme – gemessen in derselben
Rechnung wie das Bild (an jeder Stelle: läge er näher an der gedithterten Zielfarbe als der gewählte Block?).
Getestet: Anwählen eines Blocks über der Linie bringt ihn immer in MATERIAL, unter der Linie nie. Auswählen musst du selbst. «Smart» bei der Map-Grösse ist standardmässig an.
Material: neben dem Titel «x/y» = Kartenfarben in der Mapart (bzw. im gewählten Split, ohne Plattform) / in BLOCKS gewählt.
Auswahlfeld oben rechts (Standard Items): Color (nach Farbe, ohne Zahlen), Rank (Platz 1, 2, 3 …), Items, Stacks, Dubs (nach Menge); unabhängig von BLOCKS; der ZIP-Download steht in einer eigenen Box unter MATERIAL.
Staircase: am Ende eine Zeile «<Stützblock>_support» (z. B. netherrack_support) mit der Anzahl Stützblöcke, so wie sie
beim Export gebaut werden (je nach «Under»; bei none keine Zeile); Name in der Plattform-Farbe, nicht anklickbar.
Das ZIP enthält ausserdem «Name_original.png» (Originalbild in voller Grösse) und «Name_mapart.png» (Mapart, ein Pixel pro Block,
inkl. Korrekturen) sowie «Name_Project.html»: Ein Doppelklick öffnet die Seite genau so wieder – mit Bild, Optionen,
Map-Grösse, Blockauswahl (inkl. Custom), Korrekturen von Radierer/Stift, Split-Ansicht, Zoom und Einheit. Die Datei ist
eigenständig; nur die Block-Icons lädt sie aus dem Mapart-Ordner. Ein erneuter Export daraus erzeugt wieder eine Projektdatei.
Die Materialliste zeigt Minecraft-Icons, Farbfelder und Mengen, sortiert nach absteigender Anzahl.
In Klammern steht die Menge in Doppelkisten (1 Dub = 54×64 = 3456 Blöcke), auf eine Nachkommastelle gerundet, über 99 als «99+».
Die Mud-Zeile zählt nur Stellen, an denen Mud sichtbar ist, inklusive Noobline. An diesen Stellen
bleibt die Ebene über Mud frei.

Split per Klick: Ohne aktives Werkzeug wird in der Ansicht «All» der Split unter der Maus umrandet;
ein Klick öffnet ihn. Zurück: Pfeil oben links neben dem Bild oder Klick neben das Bild – nur
zurück zur Gesamtansicht; gewählte Materialien bleiben gewählt.
Stift und Pipette (neben «Split»): Das Farbfeld öffnet alle 61 Blockfarben in Regenbogen-Reihenfolge
(Blockname als Tooltip); der Stift zeichnet den gewählten Block mit der Pinselgrösse. Eine eigene Pipette gibt es
nicht mehr: Ist die Farbauswahl offen und die Maus über dem Bild, wird automatisch gepickt; ein Klick holt den Block
aus der Vorschau, schliesst die Farbauswahl und wechselt zum Stift. Gezeichnetes landet im Export und lässt sich rückgängig machen.
Radierer (neben «Split»): Ohne Materialauswahl werden alle überstrichenen Pixel transparent und
im NBT-Export freigelassen. Mit Materialauswahl ersetzt der Radierer nur Pixel dieser Materialien
durch den häufigsten anderen Block in der Umgebung. Pinselgrössen sind 1, 3, 5 und 9 Blöcke.
«↶» oder ⌘Z / Ctrl+Z macht den letzten Strich rückgängig. Korrekturen bleiben bei geänderten Optionen
oder Blöcken erhalten, bei neuer Map-Grösse oder neuem Bild werden sie verworfen.
Schon beim Überfahren eines Materials zeigt die Mapart-Vorschau nur dessen Pixel. Ein Klick hält es fest; beim Überfahren
weiterer Materialien erscheinen sie zusätzlich, ein Klick nimmt sie dazu. Ein zweiter Klick nimmt ein Material wieder heraus. Ohne Auswahl erscheint das ganze Bild. Für Mud zeigt die Vorschau nur die sichtbaren Mud-Pixel.
Die Vorschau-Isolation wirkt sich nur auf die Anzeige aus.
Export: nur NBT Split als ZIP, eine `.nbt` pro 128×128-Map (`name_X_Z.nbt`).

Flat: Die NBT enthält nur die Bildblöcke auf Y=0. Setz den Ursprung beim Platzieren einen Block über die
vorhandene Mud-Plattform. An Mud-Pixeln bleibt die Stelle frei und die Plattform sichtbar.
Jede Datei ist 128 × 1 × 129 Blöcke gross (X/Y/Z). Die Positionen bleiben auch bei freien Rändern
fest bei X = Spalte und Z = Bildreihe + 1. Ein Split nur aus Mud liegt als leere NBT gleicher Grösse im ZIP.

Noobline (Flat): pro Split wird die oberste Bildblockreihe des Tiles (Z=1) blockgenau nach Z=0 kopiert.

Test (Ordner `test/`): `node test.js && python3 verify.py test_split.zip` prüft einen 2×2-Export,
`node test_shading.js && python3 verify_shading.py` prüft, dass die Vorschaufarben der Kartenschattierung
des exportierten Baus entsprechen. `python3 build.py` baut `index.html` aus `template.html`, `core.js`,
`blocks.json` und `presets.json`.

Attribution: `assets/textures.png` ist das unveränderte Spritesheet `textures.png` aus DaMapArts
(https://github.com/iiroak/DaMapArts, GPL-3.0; Block-Texturen © Mojang). Sprite 32×32 an
x = Block-ID × 32, y = Farbgruppen-ID × 32.
`assets/block-cubes.png` enthält isometrische Würfel-Icons (32×32, horizontal) der Full Blocks und von Mud,
gerendert aus den Minecraft-Java-1.21.4-Blocktexturen (© Mojang).

Werkzeuge: Radierer, Stift und Pipette haben eigene Mauszeiger. Radierer und Stift zeigen den Pinsel als Rahmen;
die Grösse stellt ein Regler von 1 bis 20 Pixel ein. Die Pipette zeigt rechts neben dem Zeiger ein Farbquadrat (3 Pixel gross) des Pixels darunter und rechts davon den Blocknamen, alles auf Zeigerhöhe.

Schrift: eigene Pixelschrift «MapPixel» im Minecraft-Stil (test/font/glyphs.py → `python3 test/font/build_font.py` erzeugt test/MapPixel.ttf;
build.py bettet sie in index.html ein). Schriftgrössen 12 und 16 px, damit die Pixel auf Retina-Bildschirmen scharf bleiben.
Pixel-Look: alle Ecken rechteckig, harte Schatten, eckige Schieberegler und Kästchen.
Blocknamen (Blocks und Material) in einer eigenen kleinen Pixelschrift «MapPixelSmall» (test/font/glyphs_small.py →
`python3 test/font/build_font_small.py`). Listen im Code-Stil: Block-IDs ohne «minecraft:» in Monospace, blau; angewählte Blöcke grün, abgewählte dunkles Lila; in Material wird ein isoliertes Material grün und der Rest lila. Material mit Punktlinie zur Zahl.
Select (Werkzeugleiste, früher Lasso): Klick öffnet die Wahl «Lasso» oder «Magic Wand».
Magic Wand: Klick auf einen Block wählt die zusammenhängenden Pixel desselben Blocks (wie Photoshop mit Toleranz 0);
sind in MATERIAL Blöcke angewählt, wählt der Klick alle Pixel, die die Vorschau gerade zeigt (z. B. alle black_carpet).
Shift-Klick fügt hinzu.
Farbfeld (Pen und Fill): zeigt nur die gewählten (grünen) Blöcke aus BLOCKS; bei Staircase jede Farbe in ihren
Abstufungen (dark/normal/light, je nach Type), der gewählte Ton wird fest gemalt. Sortiert nach Farbfamilien, je
Familie eine neue Zeile (Rot, Orange/Braun, Gelb, Grün, Cyan, Blau, Lila, Pink, zuletzt Grautöne), innen hell → dunkel.
Fill (nach Select): füllt mit der gewählten Farbe (Farbfeld) – die Auswahl, ohne Auswahl die zusammenhängenden Pixel
desselben Blocks; sind in MATERIAL Blöcke angewählt, färbt ein Klick alle gezeigten Pixel. Undo macht es rückgängig.
Ist etwas ausgewählt, heisst der Knopf «Deselect»: Klick hebt die Auswahl auf. Sonst schaltet
ein Klick auf das aktive Werkzeug es aus. Select steht vor Eraser und Pen.
Lasso: Bereich umfahren; die Auswahl folgt den Pixelkanten (Treppe). Radierer und Stift wirken dann nur innerhalb. Entf/Backspace löscht den
Bereich (mit Materialauswahl: nur diese Materialien), Esc oder ein Klick ohne Ziehen hebt die Auswahl auf.
Layer (Ebenen-Symbol + «Layer N» ganz links in der Werkzeugleiste): Ebenen 0–10. 0 = Background (nur zur Ansicht, nicht im Export,
nicht im Mapart-PNG und nicht in MATERIAL: Fill ohne Auswahl färbt die ganze Vorschaufläche hinter der Map, auch neben der
Map; Eraser neben der Map nimmt die Farbe weg; Pen/Eraser auf der Map wirken nur, wo die Mapart leer ist), 1 = Mapart (das umgerechnete Bild), 2–10 = darübergezeichnet, höhere Nummer deckt tiefere ab.
Pen, Fill und Eraser wirken auf der gewählten Ebene; Radieren lässt die Ebene darunter wieder erscheinen. Standard 2
(früher «Front»; ältere Projektdateien: Front → 2). Alle Ebenen werden in Projektdatei und Wiederherstellen gespeichert.
In der Liste steht vor jeder Nummer ein Auge (offen = sichtbar, zu = ausgeblendet; Klick schaltet um, die Liste bleibt
offen), der Haken für die gewählte Ebene steht nach der Nummer. Ausgeblendete Ebenen fehlen in Vorschau, MATERIAL und Export.
Ebenen mit Inhalt haben in der Liste rechts ein ×: zeichnete Ebenen werden geleert (Undo möglich), bei 0 auch die Hintergrundfarbe;
das × auf der Füllfarbe (Ebene 1 bei durchsichtigem Bild) nimmt die Farbe weg, das Bild rutscht auf Ebene 1. Das × auf der Bild-Ebene
fragt nach («Delete picture layer») und leert dann alles wie ein neues Projekt. Ohne Bild steht «Layer 1». Die Bild-Ebene heisst wie die Datei – Ebene 1,
bei durchsichtigem Bild mit Füllfarbe Ebene 2 – und ist nach dem Laden die gewählte Ebene. Der Name wird nicht mehr gespeichert,
sondern aus dem aktuellen Bild genommen (kein alter Name mehr nach neuem Bild oder Löschen).
Neues Bild, während schon eines offen ist (Ziehen oder Auswählen): bei Layer 0 (Background) oder 1 (Mapart) direkt
neues Projekt; bei Layer 2–10 Abfrage «Place on Layer N» (das Bild erscheint
eingepasst über der Vorschau: ziehen = verschieben, Ecken oder Mausrad = grösser/kleiner (Seitenverhältnis bleibt),
Pfeiltasten = 1 Block (mit Shift 8), +/− = Grösse, Fit = wieder einpassen; «Place»/Enter rechnet es mit denselben Blöcken
und Einstellungen auf die gewählte Ebene um, Teile ausserhalb der Map fallen weg, durchsichtige Stellen bleiben frei;
rückgängig mit Undo; die Ebene heisst danach wie das Bild, im Layer-Knopf und in der Liste) oder «Start a new project» (wie bisher). Esc oder Cancel bricht ab.
Split-Liste: Beim Überfahren eines Eintrags wird der Split im Bild umrandet; erst ein Klick öffnet ihn.


Pinselgrösse: Zahlenfeld direkt neben dem Farbfeld (1–128 per Tastatur, Enter/Esc bestätigt). Beim Draufklicken erscheint darunter
ein Regler (1–20); Klick daneben schliesst ihn. Standard 1.

Ohne Bild: Die Seite startet mit einer leeren Karte (Grösse aus SIZE, Standard 1×1), alle Werkzeuge sind aktiv, Ebene 1 ist gewählt.
Man kann direkt zeichnen; Grössenwechsel behält das Gezeichnete an seiner Stelle (was ausserhalb fällt, fällt weg).
Export, Projektdatei und Wiederherstellen funktionieren auch ohne Bild (ohne Original-PNG). Ein Bild hineinziehen startet ein neues
Projekt; ist schon gezeichnet und Ebene 2–10 gewählt, kommt die Frage «auf die Ebene setzen oder neues Projekt». Das × auf Ebene 1
leert dort das Gezeichnete (Undo möglich).

Neues Bild, wenn schon ein Bild offen ist: es kommt immer die Frage (egal welche Ebene gewählt ist) – «Place on Layer N» setzt es
auf die Ebene über der gewählten (bei Füllfarbe mindestens 2). Ist diese belegt, rutschen sie und alle darüber eins hoch (Undo möglich);
ist Ebene 10 schon belegt, geht nur «Start a new project». Ohne Bild (leere Karte) kommt das Bild direkt auf Ebene 1, Gezeichnetes bleibt.
Ebenen verschieben: in der Layer-Liste eine belegte Ebene packen und nach oben/unten ziehen (1–10, Background nicht; Linie zeigt
die Zielstelle, die Ebenen dazwischen rutschen nach). Kurzer Klick wählt wie bisher. Inhalt, Name, Auge und das Bild selbst
wandern mit, die Auswahl folgt der verschobenen Ebene; Undo schiebt zurück. Die Füllfarbe (Ebene 1 bei durchsichtigem Bild) bleibt unten.

Smart (SIZE): ohne Bild immer aus. Beim Hochladen eines Bildes an – ausser das aktive Preset speichert die Grösse mit Smart aus,
dann bleibt es aus (Preset-Grösse gilt beim Laden vor den Standardwerten 1×1).

Ebenen umbenennen: in der Layer-Liste auf den Namen klicken (bei leerem Namen erscheint beim Überfahren «name») – Textfeld, Enter oder
Klick daneben übernimmt, Esc bricht ab, leer = Standardname zurück. Klick auf Nummer/Zeile wählt die Ebene wie bisher. Der Name
wandert beim Verschieben mit und wird gespeichert; gilt auch für Background, Bild- und Füll-Ebene.

Move (Werkzeugleiste neben Select): auf der Karte ziehen verschiebt die gewählte Ebene; mit Auswahl (Lasso/Magic Wand) nur den
ausgewählten Teil dieser Ebene, die Auswahl wandert mit. Was über den Kartenrand geht, ist unsichtbar (nicht im Export), wird aber aufbewahrt: schiebt man es wieder herein,
ist es wieder da (auch nach Neuladen und in der Projektdatei; Löschen der Ebene oder Grössenwechsel verwirft es). Auf der Bild-Ebene
werden die verschobenen Blöcke zu Korrekturen (gehen bei Grössen-/Einstellungswechsel wie alle Korrekturen verloren). Ein Undo pro Zug. Solange Move aktiv ist, zeigt ein feiner oranger Rahmen (Farbe wie die Plattform-Namen) den Kartenrand.

Werkzeugleiste mit Symbolen statt Text (Name im Tooltip): Select = gestricheltes Rechteck (wird zu Lasso/Zauberstab, mit Auswahl
Rechteck mit ×), Move = Hand, Fill = Farbeimer, Eraser = Radiergummi, Pen = Stift. Im Select-Menü stehen Symbol und Name.

Stand 6.12. spät:
- Bild-Knopf (Bild mit «+») wieder ganz links vor «?». Hochladen (Knopf oder Hineinziehen) startet immer ein neues Projekt – keine
  Frage mehr nach der Ebene.
- Bild auf eine eigene Ebene: in der Layer-Liste steht bei leeren Ebenen ein «+» (statt ×). Klick öffnet die Dateiauswahl, dann
  das Bild wie gewohnt verschieben/skalieren und mit Enter/Place setzen. Ohne Bild im Projekt wird es das Projektbild.
- Move = verschieben und skalieren: um den Inhalt der gewählten Ebene (oder der Auswahl) erscheint ein Rahmen mit vier Ecken
  (orange). In die Fläche ziehen verschiebt, eine Ecke ziehen skaliert (Seitenverhältnis bleibt, Shift = frei). Solange man bei
  Move und derselben Ebene bleibt, wird immer vom Ausgangszustand aus neu gerechnet (kein Qualitätsverlust bei mehrfachem
  Skalieren). Ein Undo pro Zug. Symbol: gestricheltes Quadrat mit Eckpunkten und Pfeilkreuz.
- Farbe und Pinselgrösse sind aus der Werkzeugleiste raus. Wählt man Pen, Eraser oder Fill, öffnet sich darunter ein kleines
  Optionsfeld: Pen = Farbe + Size, Eraser = Size, Fill = Farbe + Tolerance. Jede Einstellung mit Regler und Zahlenfeld
  (Size: Regler 1–20, eintippen bis 128; Tolerance 0–100: 0 = nur gleicher Block wie bisher, höher = auch ähnliche Farben,
  gespeichert). Die Farbauswahl öffnet sich unter dem Farbfeld.
- Move-Symbol: zwei gekreuzte Pfeile in alle vier Ecken. Zusätzlich Punkte in der Mitte jeder Rahmenseite: ziehen = nur in diese
  Richtung verziehen (Breite bzw. Höhe), die Ecken skalieren weiter gleichmässig (Shift = frei).
- Kübel direkt neben dem Bild-Knopf (oben links): löscht das ganze Projekt nach Bestätigung («Delete project», Esc/Cancel bricht ab);
  danach leere Karte. Oben links: Bild, Kübel, «?» (alle gleich gross, eng beieinander), dann mit Abstand Mapart/Original.
- History-Knopf (Uhr mit Pfeil) zwischen Pen und Undo: Liste aller Schritte dieser Sitzung (neuester oben, mit Werkzeug, Ebene und
  Farbe), Klick auf einen Eintrag springt dorthin zurück (alles danach wird rückgängig gemacht, kein Wiederherstellen); «Start» = alles
  zurück. Die Liste aktualisiert sich, solange sie offen ist. Nach Neuladen oder Grössenwechsel beginnt der Verlauf neu.
- Projekt löschen (Kübel) setzt alle Einstellungen zurück: ohne Preset auf Standard (Tech, Image, Blöcke, Grösse 1×1, Layer 1,
  Pen redstone_block, Pinsel 1, Toleranz 0, alle Ebenen sichtbar), mit gewähltem Preset auf dessen Werte.
- History: Layer hinzufügen (+, «Layer N added · Bildname») und Layer löschen (×, «Layer N (Name) deleted») stehen im Verlauf,
  auch das Löschen der Füllfarbe – alles per Undo/History zurückholbar.
- Erstes Bild im Verlauf: «Layer 1 added · Bildname» (bei Füllfarbe Layer 2). Das × auf der Bild-Ebene fragt nicht mehr und löscht
  nur das Bild (leere Karte gleicher Grösse, gezeichnete Ebenen bleiben) – Eintrag «Layer 1 (Name) deleted», per Undo/History zurück.
  Undo des «added»-Eintrags nimmt das Bild wieder weg. Das ganze Projekt löscht nur der Kübel (mit Bestätigung).
- Grid zeichnet zusätzlich einen roten Rahmen um die ganze Map – auch wenn es nur eine Map ist.
- Background (Ebene 0): keine Werkzeuge mehr (Pen/Eraser/Fill/Move/Select gesperrt, solange Layer 0 gewählt ist). Stattdessen in der
  Layer-Liste «+»: Auswahl Farbe (Farbwähler), Vorlagen (Dark checker, Big checker, Dots, Grid, Map paper, White, Black, Sky, Grass)
  oder «Custom…» = eigenes Bild hochladen. Danach steht dort «Background · Name» und ein × zum Entfernen (zurück zum grauen
  Schachbrett). Alles im Verlauf und per Undo zurück; wird gespeichert (Projektdatei/Wiederherstellen). Nur Anzeige, nie im Export.
- Background heisst immer «Background» (nicht umbenennbar, Klick auf den Namen wählt die Ebene). «+» ist immer da und tauscht den
  Hintergrund direkt aus; × erscheint zusätzlich, sobald einer gewählt ist. Menü: «Color» statt «Colour».
- Background: nicht wählbar (kein Haken, kein Auge), nur «+» hinter dem Namen. Im Menü als erstes «Checker» = Standard, dazu Gray
  und Night. Neues Bild hochladen behält den gewählten Hintergrund; nur Projekt löschen (Kübel) setzt ihn zurück.
- Nach Projekt löschen steht unten wieder «Draw on the empty map – or upload a picture.»
- Preset: unter Tech/Image/Size/Blocks neu «Layers». Angehakt erscheint darunter die Liste der Ebenen mit Inhalt (Background mit
  gewähltem Hintergrund, gezeichnete Ebenen, gesetzte Bilder – nicht das Projektbild selbst), jede einzeln an-/abwählbar. Beim Anwenden
  des Presets (auch bei neuem Bild und nach Projekt löschen) werden diese Ebenen mit Namen an gleicher Stelle eingesetzt.
  Zeichnen danach löst das Preset nicht.
- Preset-Layers jetzt als Kasten wie bei Tech: «Layers [No layers ▾]». Liste mit Haken: «No layers» (Standard) und darunter alle
  Ebenen 0–10 (mit Namen, leere als «(empty)»), beliebig viele anhaken. Auch die Bild-Ebene kann mit (wird als Blöcke gespeichert).
- Size: Smart ist immer Standard (auch ohne Bild; ein Preset kann es ausschalten). Ohne Bild hält Smart die Karte quadratisch
  (1×1 → 2×2 …). Mit Smart erscheinen links daneben − und +: Map kleiner/grösser, Seitenverhältnis bleibt.
- Auswahl (Lasso/Magic Wand): solange etwas ausgewählt ist, steht unter dem Auswahl-Knopf ein gut sichtbarer Knopf «× Deselect»
  (auch Esc). Das Werkzeug-Symbol oben bleibt (gestricheltes Rechteck / Lasso / Zauberstab), kein × mehr darin.
- Tastenkürzel: B Pen, E Eraser, F Fill, V Move, L Lasso, W Magic Wand, H History, [ ] Pinselgrösse, 1…9/0 Layer 1…10, M Mapart/Original,
  G Grid, + − Zoom, ⌘/Ctrl+Z Undo, ⌘/Ctrl+O Bild öffnen, ⌘/Ctrl+S ZIP, ? Guide, Delete/Esc Auswahl. Stehen auch in den Tooltips.
- Guide neu (Bilder mit dem 2b2t-Logo, test/2b2t.png): START (kleine Knöpfe + Seitenüberblick), PRESET (inkl. Layers), TECH, IMAGE,
  BLOCKS (Typen/Filter, Vergleich mit/ohne Full blocks, ~Anzahl lohnt sich?), SIZE, MATERIALS, PREVIEW (ganze Map + Split 1 von 4),
  TOOLS (Pen-Optionen, Magic Wand + Deselect, Move-Rahmen, History), LAYERS (Liste, Background-Menü), EXPORT, KEYS (alle Kürzel), ABOUT.
  Bilder: python3 test/build_help.py test/2b2t.png → assets/help/*.png + test/help_sizes.json.
- Deselect weicht nach links aus, wenn die Werkzeug-Optionen darunter stehen (keine Überlappung). Magic Wand hat eine eigene Tolerance
  (Regler + Zahlenfeld, 0 = nur gleicher Block, gespeichert). Palette accuracy steht in einem eigenen schmalen Kasten unter SIZE (nicht mehr bei IMAGE).
- Tooltips überarbeitet: kurz und einfach (BLOCKS: «Select carpets / piston clear (without carpets) / full blocks», darunter
  «Filter …»), ohne Verweise auf MapartCraft (die Credits stehen nur noch unter ABOUT).
- Move auf der Bild-Ebene: der Rahmen umfasst das ganze hochgeladene Bild, auch die beim Einpassen (z. B. 1×1) abgeschnittenen Teile.
  Verkleinert man es, kommen diese Teile dazu (gleiche Umrechnung). Ragt der Rahmen aus der Vorschau, zoomt Move automatisch heraus.
- Enter bei Move (verschieben/skalieren) und Fill: fertig – setzt es und schaltet das Werkzeug aus (steht auch unter KEYS).
- Noobline mit eigenem Block (cobblestone, dirt, Wolle, Teppich …): eigene Zeile «<block>_noobline» in MATERIAL (orange wie die Plattform,
  128 pro Map) und in der Materialliste im ZIP; die erste Reihe zählt dann nicht mehr doppelt. Mirror top row wie bisher (erste Reihe doppelt).
- MATERIAL: _noobline und _support ordnen sich in der Rangliste nach Menge ein (bei Color am Ende); _platform, _support und
  _noobline haben alle dieselbe orange-braune Farbe.
- Allgemeine Einstellungen: Zahnrad (Umriss) zwischen Kübel und «?» (Taste ,). Design Auto/Dunkel/Hell, Schrift Pixel/Normal, Sprache
  English/Español/Français/Русский/中文 (Oberfläche und Tooltips über test/i18n.json; Guide und Blocknamen bleiben Englisch), Panels
  verschieben (ziehen), links/rechts, ausblenden; alle Tastenkürzel änderbar (Taste anklicken, neue drücken, Backspace = keine);
  «Arbeit im Browser speichern», «Vor dem Löschen fragen», alles zurücksetzen. Gespeichert im Browser.
- Preset: neben «Layers» auf derselben Zeile «Settings» (speichert die allgemeinen Einstellungen mit); Layers-Kasten schmaler.
- Mausrad über der Map (kein Werkzeug gewählt): rein-/rauszoomen, die Bildmitte bleibt in der Mitte.
- Panels anordnen: Einstellungen → «Arrange panels». Die normale Ansicht bleibt, alle Panels sind markiert: ziehen = verschieben
  (auch in die andere Spalte), × = ausblenden (unten «Add panel…» holt es zurück, es erscheint am Ende), ▾ = Einstellungen dieses Panels
  standardmässig offen. Unten 5 Anordnungen: Panels|Vorschau|Panels, zwei Panel-Spalten + Vorschau rechts, Vorschau links + zwei
  Spalten, eine Panel-Spalte + Vorschau, Vorschau + eine Spalte. Done oder Esc beendet. Alles gespeichert (auch per Preset «Settings»).
- Preset-Einstellungen: ohne Titel «Settings»; unten «☐ General Settings» und daneben nur der Kasten (feste Breite): «No layers», der
  Name des gewählten Layers oder «Multiple Layers».
- Preset: Titel «Include the settings below» über der Auswahl; alle Häkchen (auch General Settings) sind standardmässig an.
- Arrange panels überarbeitet: Rahmen dunkellila, die 5 Layout-Symbole sind weg. Die Spalten sind frei: Panel auf die Vorschau ziehen
  → die Vorschau weicht aus und das Panel bekommt dort eine neue Spalte (linke/rechte Hälfte entscheidet die Seite). Die Vorschau
  selbst lässt sich auch verschieben. Leere Spalten verschwinden, die Vorschau rückt nach. Einfügemarke = lila Linie zwischen den Boxen.
  Behoben: ZIP-Box klebte an der Box darunter; Blockliste ragte bei vollen Spalten unten aus ihrer Box.
- Arrange panels: Während dem Anordnen zeigt die Vorschau kein Bild und alle Einstellungen stehen auf Standard; mit Done kommt das
  Projekt genau so zurück (Bild, Ebenen, Einstellungen, History). Neuer Knopf «Reset» vor Done setzt die Anordnung auf Standard zurück.
- Map verschieben wie in Onshape: Mausrad gedrückt halten und ziehen. In den Einstellungen unter Shortcuts («Pan the map») änderbar:
  Mausrad, rechte Maustaste oder eine Taste, die man hält und dabei mit links zieht.
- Grössen und Abstände wieder wie vor «Arrange panels»: linke Spalte 320px, rechte 250px (ab 1600px 260px), Boxen 14px
  auseinander, die unterste Box schliesst bündig ab; Blocks- und Material-Liste füllen wieder den Rest der Spalte.
- Fix: leere Zusatzspalten (vom Anordnen) waren trotz «hidden» sichtbar und machten die Seite länger – man konnte scrollen. Jetzt wieder fix.
- Blockbilder in geschlossenen Auswahlfeldern (Tech: Surface, Noobline, Support; Blocks-Einstellungen) 16px statt 24px: das Feld
  bleibt gleich hoch wie ohne Block, nichts verschiebt sich mehr. In der offenen Liste bleiben die Bilder gross.
- Schneller bei grossen Maps (gleiches Ergebnis, Pixel für Pixel geprüft): unnötige Vollrechnung «Vorschläge» entfernt, Smart rechnet
  die volle Grösse nur noch ein- statt dreimal, schnellerer Farbspeicher und Weichzeichnung, Palette accuracy mit Tabelle. Die genauen
  Mengen für die Rangliste laufen Block für Block weiter, ohne dass der Worker bei jeder Änderung neu starten muss.
  8 × 8 Maps: eine Änderung dauert etwa 1,5 s statt 3 s.
- Abstände vereinheitlicht: überall 12px – zwischen den Boxen, zwischen den Spalten und zum Fensterrand (vorher 14/16/24px).
  Breit (ab 1200px) kein reservierter Scrollbalken-Streifen mehr rechts.
- Rechte Spalte etwas breiter: 280px (vorher 250px, ab 1600px 260px).
- General settings: «Arrange panels» entfernt – es gilt wieder immer die Standard-Anordnung (alle Panels sichtbar, frühere
  Anordnungen werden ignoriert). Neu unter Appearance: «☐ Show palette accuracy» blendet den Kasten Palette accuracy ein/aus.
  Font: «Pixel» oder «Readable» – normale Schrift und alle Schriftgrössen etwa 12 % grösser, auch die Blocknamen.
- «Show palette accuracy» steht jetzt nach Language, mit etwas Abstand und in gleicher Schriftgrösse wie Theme / Font / Language.
- Bild laden (Knopf, ⌘O oder hineinziehen) tauscht nur das Bild aus: alle Einstellungen (Tech, Image, Blocks, Size, Preset,
  Werkzeuge) bleiben, gezeichnete Ebenen auch; nur die Korrekturen am alten Bild fallen weg. Size mit Smart: die gewählte Seite
  bleibt, die andere folgt dem neuen Bild. Auf Standard (bzw. das gewählte Preset) geht es nur mit dem Kübel – das steht jetzt
  auch in der Rückfrage.
- Aufgeräumt für die Veröffentlichung: der ganze Code für «Arrange panels» (Ziehen, Leiste, Zusatzspalten, CSS, Übersetzungen) ist
  entfernt; die Anordnung ist fest (links | Vorschau | rechts). Guide-Bilder neu erzeugt (aktuelle Abstände und Spaltenbreiten).
- General settings: neu «Font color» – «Colorful» (bisher: Code-Farben blau/grün/lila) oder «Simple» (Blocknamen in normaler
  Textfarbe, nicht gewählt = grau; Plattform/Support/Noobline bleiben orange-braun). In hell und dunkel.
- Neu: Kasten «3D view» zwischen Material und Download – ein Split schräg von oben (fest, nicht drehbar), vereinfachte Farben:
  Würfel, Carpets/Druckplatten dünn, Pflanzen als gekreuzte Flächen, Topf/Harz klein. Immer genau eine Map (128 × 128), daher
  auch bei 65 × 65 Maps schnell (unter 0,2 s): bei Split «All» Map 0.0, sonst der gewählte Split. Flat: Blöcke über der Plattform,
  Lücken sichtbar. Staircase: Höhen wie im Export, von Norden gesehen (sonst verdeckt der Anstieg die Oberseiten); Stütze darunter
  nur mit «Under». Klick = gross, Klick/Esc = zu. In den General settings mit «Show 3D view» ausblendbar. Guide ergänzt.
- Guide «About»: unter dem Dank an die Community steht jetzt «- orrrg».
- 3D umgebaut: statt eigenem Kasten mit Bild jetzt eine kleine Box (so gross wie Palette accuracy) mit «☐ 3D preview». Haken an →
  die Vorschau zeigt die 3D-Ansicht statt der flachen Mapart (die flache ist dann ganz weg). Bei Split «All» mit mehreren Maps
  fragt es, welche Map gezeigt werden soll (Raster bis 16 × 16, sonst Liste); wechselt man später auf «All», fragt es neu.
  Gezeigt werden jetzt auch Plattform (Flat), Stützen nach «Under» (Staircase: Important = unter Blöcken, die etwas brauchen;
  All = eine, Double = zwei) und die Noobline als Reihe im Norden (Mirror = Kopie der ersten Reihe, sonst der gewählte Block).
  Ein Werkzeug wählen oder den Kübel drücken schaltet die 3D-Ansicht aus. In den General settings: «Show 3D preview».
- 3D preview: solange sie an ist, sind alle Bedienelemente, die an der 3D-Ansicht nichts ändern, grau und gesperrt (Werkzeuge,
  Ebenenwahl, Zoom, Grid, Mapart/Original, Material-Auswahl und Sortierung; auch ihre Tastenkürzel). Ansicht verbessert: heller
  Hintergrund, sehr dunkle Blöcke leicht aufgehellt (Schwarz zeigt Kanten), Blickrichtung automatisch auf die Oberseiten
  (steigt die Map nach Süden an → von Norden, sonst von Süden) – vorher sah man bei manchen Staircase-Maps nur eine schräge Linie.
- 3D preview: Hintergrund ist jetzt Minecraft-Himmel (Tag-Blau mit hellerem Horizont).
- Background-Ebene (Ebene 0) entfernt. Der Hintergrund ist jetzt eine allgemeine Einstellung (Zahnrad → Appearance → Background)
  mit zwei Knöpfen: «Map» für die flache Vorschau (Standard Checker) und «3D» für die 3D-Vorschau (Standard: neue Vorlage
  «Minecraft sky»). Gleiche Auswahl wie vorher (Farbe, Vorlagen, eigenes Bild). Nicht mehr im Verlauf und nicht mehr in der
  Projektdatei; «Reset all settings» setzt beide zurück. Beschriftung in der 3D-Vorschau mit dunklem Feld (auf jedem Hintergrund
  lesbar). Preset-Ebenenliste ohne Background. Guide-Texte und -Bilder angepasst.
- 3D preview: Box sitzt jetzt direkt unter Palette accuracy. MATERIAL wirkt auch in 3D: anklicken zeigt nur die gewählten Blöcke
  (Rest ausgeblendet), überfahren (ohne Auswahl) zeigt den Block normal und alle anderen leicht durchsichtig. Die grauen
  Zickzack-Linien (helle Haarlinien der Kantenglättung zwischen Nachbarflächen) sind weg.
- 3D: statt Box mit Haken jetzt ein Schalter «2D / 3D» direkt neben «Mapart / Original». Wechselt Split auf «All» (bei mehreren
  Maps), springt er automatisch auf 2D zurück. «Show 3D preview» in den General settings entfällt. Hintergrund-Vorlagen: nur noch
  ein Himmel – «Sky» ist jetzt der Minecraft-Himmel (früheres «Minecraft sky» wird übernommen).
- 2D/3D-Schalter sitzt jetzt neben Split. Mit mehreren Maps und Split «All»: Hinweis «Choose a map in Split…» und das Split-Feld
  leuchtet grün; sobald eine Map gewählt ist, geht 3D an. In 3D gibt es oben links den Zurück-Pfeil zur 3D-Übersicht aller Maps
  (bei grossen Maparts vereinfacht: höchstens 256 Felder pro Seite, «1 of every k blocks»; 20 × 20 Maps sofort da). Split «All»
  bleibt jetzt in 3D (Übersicht). Standard-Hintergrund für 3D ist jetzt auch der Checker.
- SIZE: − / + sitzen direkt neben dem Titel, Smart rechts. Smart aus/an verändert die Zeilenabstände nicht mehr (die Knöpfe
  werden nur unsichtbar, ihr Platz bleibt).
- 3D: die Gesamtansicht ist immer erlaubt (kein Hinweis/grünes Split-Feld mehr); Split zeigt eine Map, der Pfeil führt zurück.
  Zoom wieder aktiv: − / + (bis 24×), Mausrad (um den Mauszeiger), gezoomt mit links oder der Verschiebe-Taste ziehen.
  Bessere vereinfachte Modelle: Carpets und Schnee als flache Fläche, Druckplatten mit Rand, Petals/Lichen hauchdünn, Kerzen als
  Stab mit Flamme, Pointed Dripstone spitz zulaufend, Decorated Pot mit Hals, Resin Clump als Klumpen, Pflanzen als Kreuz.
  MATERIAL-Auswahl in 3D: der Boden (Plattform/Stütze) bleibt stehen, damit die gewählten Blöcke nicht in der Luft hängen.
- 3D: Carpets (und Schnee) sind jetzt flache «Würfel» – Nachbarn verdecken die dünnen Kanten, keine schrägen Streifen mehr. Die
  leichte Helligkeitsstreuung je Block nutzt eine gut gemischte Zufallszahl (vorher entstand daraus ein Streifenmuster).
- 3D: Helligkeit der Blöcke jetzt als ganz schwaches Schachbrett (±1,8 %) statt zufällig – man sieht die einzelnen Blöcke gerade noch.
- 3D: bei Surface «none» gibt es keine Plattform-Schicht mehr (wie bei «void») – nur die Blöcke selbst.
- 3D-Modelle: Resin Clump als mehrere flache Flecken, Pointed Dripstone als braune Pyramide (etwas grösser als eine Kerze),
  Wurzeln/Setzlinge als Büschel aus schmalen Halmen, Eyeblossom/Blumen als Stängel mit Blüte. In der vereinfachten Übersicht
  (1 of every k blocks) werden kleine Modelle (Kerzen, Dripstone usw.) als flache Farbfläche gezeigt statt als grosse Klötze.
- 3D mit MATERIAL-Auswahl: es erscheinen nur die gewählten Blöcke – ohne Plattform darunter (wie Void). Wählt man zusätzlich
  «mud_platform» (bzw. die gewählte Plattform) an, steht die ganze Plattform darunter.
- 3D mit echten Texturen (aus assets/textures.png): Würfel mit Block-Textur, Carpets mit Wolle ihrer Farbe (flach), Druckplatten
  mit ihrem Material (Rand 1/16), Plattform/Stützen mit ihrer Textur. Pflanzen, Kerzen, Pointed Dripstone (Spitze nach oben)
  und Decorated Pot als aufrecht stehendes Bild; Resin, Petals und Lichen flach am Boden. Ab ca. 10 Bildschirmpixeln pro Block;
  kleiner (und in der vereinfachten Übersicht) weiter Farben. Zeichnen einer Map ca. 0,2 s.
- 3D: Carpets und Blöcke mit Textur ohne Schachmuster; Kerzen kleiner (wie im Spiel, 6/16 hoch).
- 3D: Ist die ganze Mapart zu gross für Texturen (vereinfachte Übersicht), steht oben ein Hinweis, für die detaillierte Ansicht einen Split zu wählen.
- 3D: Maps in der Gesamtansicht überfahren = Umrandung mit Name, anklicken = dieser Split. Ozean dunkles Meeresblau mit Wellen, Grasblock oben grün (Seite mit Erde), Laub ohne Wasser nicht mehr blau, Noobline mit Textur.
- 3D: Laub (oak_leaves usw.) grün mit dunklem Grund in den Löchern; nur waterlogged Laub blau.
- 3D: Map-Umrandung beim Überfahren wie in der flachen Ansicht (nur Rahmen, ohne Name und Aufhellen), auch beim Überfahren der Split-Liste; Rand-Glitch beim Überfahren behoben.
- 3D: Glasplattform (Void/Ocean mit «Glass platform») wird in der Vorschau als Glasschicht gezeigt, über dem Wasser bzw. dem Nichts; nicht im Material.
- 3D: Ocean mit Glasplattform: unter dem Glas eine Schicht Wasser (auch am Rand sichtbar), in den Löchern Wasser unter dem Glas.
- 3D: Glasplattform-Ränder ohne Durchblick-Glitches: Glas mit Wasser (Ocean) bzw. dunklem Grund (Void) dahinter.
- 3D: Spinnennetz als Bild in der Blockmitte statt Würfel; in 3D lassen sich Guide und «Projekt löschen» wieder öffnen.
- Blocks-Einstellungen: jeder Platz (Piston clear / Full block) lässt sich auf «none» stellen, dann wird er nicht verwendet. Staircase nimmt bei Piston an jetzt das Spinnennetz statt mushroom_stem (mushroom_stem nur noch, wenn Piston aus ist).
- Projekt löschen setzt jetzt auch den Guide auf START, schaltet Werkzeug und Grid aus, die Minecraft-Version auf 1.21.4 und schliesst offene Einstellungsfelder.
- Guide PREVIEW: 2D/3D-Schalter im Bild markiert, neues Bild zur 3D-Ansicht (Map umrandet, anklicken, Zoom) und Tipps zu 3D.
- Preset-Liste zeigt nur noch den Namen (ohne graue Teile Tech · Image · …).
- Allgemeine Einstellungen: «Block lists» – BLOCKS und MATERIAL zeigen Blockbild und Farbe (Both), nur das Blockbild (Block) oder nur die Farbe (Color). MATERIAL hat dafür jetzt auch Blockbilder.
- Allgemeine Einstellungen: «BLOCKS icons» und «MATERIAL icons» einzeln (Both / Block / Color). Standard wie bisher: BLOCKS Both, MATERIAL Color.
- Presets: Download heisst wie das gewählte Preset (z. B. «My 2b2t.json») und enthält nur dieses; ohne gewähltes Preset alle (mapart-presets.json). Neuer Knopf ↑ zum Importieren einer Preset-Datei (Hineinziehen geht weiterhin).
- 3D Staircase «Important blocks»: Carpets, Druckplatten usw. stehen jetzt wie im Export auf ihrem Support-Block (vorher schwebend).
- Staircase-Standard bei BLOCKS: nur Full Blocks (z. B. Wolle statt Carpet) und das Spinnennetz; Carpets und übrige Piston-Clear-Blöcke abgewählt (lassen sich wieder anwählen). Zurück zu Flat: wieder alle drei Gruppen.
- Mitgelieferte Presets «Staircase» (Classic, nur Full Blocks + Spinnennetz, keine Noobline) und «Piston Clear» (Flat, Mud-Plattform, nur Carpets und Piston Clear, keine Noobline); löschbar. Preset «none» wie bisher mit allen Blöcken; die automatische Staircase-Blockwahl ist wieder weg.
- Preset «Staircase»: Piston-Kästchen ist an, weil das Spinnennetz dazugehört; gewählte Ersatz-Full-Blocks bleiben in der Liste sichtbar.
- Mitgelieferte Presets neu mit der Seite selbst erstellt (wie von Hand gespeichert, nur Tech + Blocks): «Staircase» = Classic, Under none, Noobline none (die Seite wählt dann selbst Full Blocks + Spinnennetz); «Piston Clear» = Flat, Mud, Noobline none, Full aus.
- Preset «Staircase» neu wie von Hand: in den Block-Einstellungen alle Piston-Clear-Plätze und mushroom_stem auf none, nur das Spinnennetz bleibt. Bei Staircase zeigt der Kerzen-Platz in den Block-Einstellungen das Spinnennetz.
- Standardblock für die Diamant-Farbe ist jetzt prismarine_bricks statt diamond_block (auch in den mitgelieferten Presets).
- Preset «Staircase»: nur noch Full Blocks (alle Piston-Clear-Plätze auf none, also auch kein Spinnennetz; dafür mushroom_stem).
- Neues mitgeliefertes Preset «Flat Carpet»: Flat auf Ocean mit Glasplattform, nur Carpets, ohne Noobline.
- Preset «Staircase» korrigiert: Under «Important blocks» mit Support netherrack, Carpets und Piston Clear nur abgewählt (bleiben wählbar), Full Blocks gewählt; Block-Einstellungen unverändert.
- Size bis 99 × 99 Maps (12'672 × 12'672 Blöcke). Test (Chrome, headless): 99 × 99 ≈ 1,5 Min. Rechnen, ≈ 2,2 GB Speicher im Tab.
- Block-Einstellungen bei Staircase: der Kerzen-Platz zeigt nur noch einmal «cobweb» (Kerze dort ausgeblendet).
- Preset-Download heisst wie der Name im Preset-Namensfeld (sonst wie das gewählte Preset, sonst mapart-presets).
- 3D: beim Überfahren eines Materials sind die anderen Blöcke gleichmässig durchsichtig, ohne Gitterlinien.
- 3D: Glasplattform bei kleiner Zoomstufe als ruhige Fläche (keine Glasrahmen, kein Flimmern).
- Allgemeine Einstellungen «Original view»: Picture (Standard, das geladene Bild unverändert) oder Pixels (wie bisher, in Kartenpixeln mit den IMAGE-Einstellungen).
- 2D: ist die Map gezoomt grösser als die Fläche, erscheint ohne Werkzeug die Hand und man kann mit links ziehen (wie in 3D).
- TECH «Color Suppression»: 2 flache Schichten für eine Suppression-Plattform (CrubTech oder allgemein 2-Layer mit Abstand und Richtung). Beim Wählen werden Blöcke, die die Plattform zerstören, auf none bzw. plattformtaugliche Blöcke gestellt (zurück beim Verlassen); Noobline und Support aus. NBT-Export über den eingebauten PNG-to-NBT-Generator von EvModder (assets/png2nbt.js, CC BY-NC-SA 4.0, neu bauen mit test/build_png2nbt.sh), braucht Minecraft 1.21.4+. Neues mitgeliefertes Preset «Color Suppression». Credits: EvModder, crubleigh (CrubTech), Kades__, DividedByZer0.
- 3D: radierte Felder lassen die Plattform stehen (auch die Glasplattform über Void/Ocean) – die Plattform wird nie durch Bearbeiten verändert. Meldung «… edits kept.» entfernt.
- Color Suppression: 3D-Vorschau zeigt flach (man baut 2 flache Schichten, die Maschine macht daraus die 3 Abstufungen); Infotext unter den Einstellungen entfernt (Credits bleiben im Guide).
- Color Suppression: Wasserfarbe bleibt an (wird beim Export echtes Wasser unter der Plattform, die Tiefe gibt die 3 Abstufungen; Kacheln mit Wasser automatisch im Late-Pairs- bzw. Late-Fillers-Modus von PNG-to-NBT). Preset «Color Suppression» neu erstellt (mit Wasser).
- Color Suppression: neuer Block «water» für die Wasserfarbe (nur in diesem Modus wählbar, sonst bleiben die Waterlogged Leaves). CrubTech: Wasser unter der Plattform mit Glasscheiben, wie PNG-to-NBT es macht. 2-Layer: neue Option «Water below platform» (Standard aus, wie bei PNG-to-NBT). Preset «Color Suppression» neu erstellt.
- Color Suppression: Block-Liste nur bei CrubTech fest (CrubTech-Preset von EvModder); bei 2-Layer bleiben die eigenen Blöcke inkl. Carpets und Druckplatten (Stütze aus Glas, PNG-to-NBT «Fragile»). Beim Verlassen kommt auch die vorherige Block-Auswahl zurück.
- Allgemeine Einstellungen schmaler (600 px), Titel und Einstellungen näher beieinander; Zeilen mit Trennlinie wie bei den Shortcuts. Support neu auch mossy_cobblestone.
- Guide TECH: neues Bild und Erklärung zu Color Suppression (Platform, Layer gap, Direction, Water below platform).
- Color Suppression (CrubTech): Wasserfarbe standardmässig aus – die CrubTech-Plattform von crubleigh hat keinen Wasserteil (2 Glasböden, Abstand 14, ohne Late-Pairs-Boden). «water» bleibt wählbar; dann Hinweis beim Export (Wasserteil bauen, 3. Boden nötig). Preset neu erstellt. 3D: TNT-Oberseite mit der echten Minecraft-Textur tnt_top statt der Seitentextur.
- Color Suppression: MATERIAL zählt neu auch die Blöcke aus der NBT von PNG-to-NBT, die keine Kartenfarbe sind (Schattenfüller moss_block/resin_block, bei 2-Layer die Glas-Stützen, bei Wasser der Wasserteil) – im Hintergrund, Map für Map. Neue Option «3D: layers separately»: eine Map (Split) zeigt beide Schichten mit Füllern wie in der NBT. Guide-Bild TECH erneuert.
- Color Suppression: «3D: layers separately» ist jetzt Standard. Generator läuft in einem Web Worker (Code in index.html eingebaut, auch bei file://) – die Seite friert beim Zählen nicht mehr ein; Fehler einer Map werden gemerkt statt endlos neu gerechnet (Ursache des Einfrierens: die Rückruf-Liste wuchs bei jedem Neuzeichnen).
- Color Suppression 3D (Schichten): Glasböden der Plattform durchsichtig mit dabei, Abstand wie in der NBT (CrubTech 14, 2-Layer «Layer gap»), Änderung von Gap/Direction/Platform zeichnet sofort neu; MATERIAL-Anwahl und Überfahren zeigen die Blöcke auch in der Schichten-Ansicht.
- Color Suppression 3D: «layers separately» auch in der Übersicht aller Maps (bis 8 × 8 Maps, grosse Maparts mit jedem k-ten Block), Map überfahren/anklicken wie gewohnt; Glasböden als durchsichtige Flächen. MATERIAL-Auswahl in der Schichten-Ansicht: Blöcke wieder vollständig (verdeckt nur durch angezeigte Blöcke). Blocklisten nur für die letzten 80 Maps im Speicher, Zahlen für alle.
- Color Suppression MATERIAL: Füller-Zeilen heissen jetzt «<block>_filler» (Schattenfüller), «<block>_support» (Stützen bei 2-Layer) bzw. «<block>_water» (Wasserteil); anklicken/überfahren zeigt sie allein in der 3D-Schichten-Ansicht (in 2D gibt es sie nicht – dort ist die fertige Karte).
- Color Suppression (CrubTech): Glasboden aus der NBT als Zeile «glass_platform» in MATERIAL (wie die Plattform bei Flat), anklickbar; in 3D mit Glasmuster und sichtbarer Kante.
- Color Suppression 3D: Glasboden in jeder Zoomstufe mit Blockrahmen wie die Glastextur – oben und an den Kanten (Glasblöcke von der Seite); weiter weg aus einem vorgerechneten, geglätteten Rasterbild (kein Flimmern).
- Color Suppression 3D: Glasboden richtig in der Tiefe eingereiht (erst alles darunter, dann der Boden, dann die Schicht darauf) – vorher übermalte die untere Schicht den oberen Boden teilweise; beim Überfahren wird auch der Boden schwach.
- TECH Color Suppression: neuer Abschnitt «3D view» mit «Show layers» (bisher «3D: layers separately») und «Show filler and glass» (Füller und Glas in der Schichten-Ansicht ein-/ausblenden). Guide-Bild und Text angepasst.
- Color Suppression 3D-Übersicht: Maps richtig zusammengesetzt – Reihe nördlich der Map (z 0) versetzt bzw. bei Maps darunter weggelassen, Höhe je Map angeglichen (CrubTech am Glasboden, 2-Layer am höchsten Block); keine Lücken und Stufen mehr zwischen den Maps. Hinweis «Too big for textures» auch hier; «Click a map to open it» entfernt (auch in der normalen 3D-Übersicht).
- Color Suppression 3D-Übersicht: Vereinfachung bei grossen Maparts gleichmässig – je k × k Feld und Höhe ein Block (der häufigste) statt jeder k-te Block (traf je nach Schrittweite nur eine Schicht des Schachbretts); Beschriftung «k × k blocks per cube».
- Color Suppression 3D: Laub mit Wasser (Wasserfarbe) wird blau gezeichnet und getrennt vom normalen Laub (grün) angewählt.
- Color Suppression 3D (Schichten): Blöcke, die keine Würfel sind, wie in der normalen 3D-Ansicht – Spinnennetz als Bild in der Blockmitte, Pflanzen/Kerzen stehend, Carpets und Druckplatten flach; sie verdecken die Nachbarn nicht mehr.
- Color Suppression: Farbe «Wool» wie bei EvModder (Presets Fullblock und CrubTech) mit mushroom_stem – Spinnennetz und Kerze sind in diesem Modus nicht wählbar; bei 2-Layer wird mushroom_stem dafür angewählt. Block-Zustand wird beim Eintritt gemerkt und beim Wechsel 2-Layer ↔ CrubTech bzw. beim Verlassen sauber zurückgeholt.
- Preset-Import (↑ oder Ziehen auf die Seite) nimmt jetzt auch MapartCraft-Paletten (.txt aus «Save palette»): der Preset-Link darin wählt je Farbe den Block (MapartCraft-Blocknummern über eine Namenstabelle auf unsere Blöcke) und schaltet die übrigen Blöcke aus; ohne Link werden nur die Farben übernommen. Guide PRESET ergänzt.
- Presets/Paletten nur noch über den Upload-Knopf (Ziehen auf die Seite entfernt). Guide aktualisiert: TECH (Color Suppression, Support inkl. Mossy Cobblestone), MATERIAL (_filler/_support/_platform/_water), PREVIEW (Schichten, Vereinfachung, Radieren lässt die Plattform), EXPORT (PNG-to-NBT, keine Litematica), PRESET (MapartCraft-Palette, vier Presets).
- MapartCraft-Palette: Block-Einstellungen werden jetzt wie die Palette gesetzt – gewählte Farben auf ihren Block, alle anderen Plätze «none»; bei Color Suppression gilt die Palette als eigene Blöcke (Spinnennetz → mushroom_stem).
- Blöcke von anderen Seiten: neues Feld «MapartCraft link» unter dem Preset-Namen (Link einfügen, Enter oder ↵); Upload erkennt zusätzlich DaMapArts-Profile (.json oder Base64-.txt, nur die gewählten Blöcke – Zuordnung über seine Blockliste nach Namen). Setzt Block-Einstellungen und Auswahl wie die Palette. PNG-to-NBT-Links bewusst nicht (speichern nur Positionen, die sich mit Updates verschieben). Guide PRESET ergänzt.
- Preset-Einstellungen: Knopf «Restore default presets» ganz unten – bringt die mitgelieferten Presets (Staircase, Piston Clear, Flat Carpet, Color Suppression) zurück bzw. setzt sie auf den Auslieferungszustand; eigene Presets bleiben. Guide PRESET ergänzt.
- MapartCraft-Link-Feld: wird mit Inhalt grün (wie das Preset-Feld), Einfügen übernimmt den Link sofort, der Link bleibt stehen; «Projekt löschen» leert das Feld.
- MapartCraft-Link/Palette: auch Links vom Fork axopupelbruh (zusätzliche Blöcke wie moss_block); Link wird erst mit ↵/Enter übernommen; jede spätere Änderung an Blöcken/Block-Einstellungen leert das Link-Feld.
- Preset-Einstellungen in zwei Kästen aufgeteilt: «New preset» (Einstellungen, Name, Speichern, Download) und «Upload Preset / Palette» (Datei hochladen – Preset, MapartCraft-Palette oder DaMapArts-Profil – und MapartCraft-Link); Anleitung und Bild angepasst.
- Blocks → Customize: unten ein «Reset»-Knopf (wie bei Image), der alle Blöcke wieder auf die Standardwahl und -auswahl setzt; die Minecraft-Version bleibt.
- Verlauf: Undo (Knopf und ⌘Z) geht nur noch bis nach dem Bild-Upload, ganz zurück nur über History → Start. Rückgängig gemachte Schritte bleiben grau in der History und lassen sich per Klick (oder ⌘⇧Z) wiederholen, bis etwas Neues gemacht wird; gemerkt werden höchstens 150 Schritte bzw. 1,5 Mio. Pixel (älteste fallen weg).
- Zauberstab mit angewähltem Material: Toleranz 0 wählt nur die zusammenhängenden Blöcke, höher auch über Lücken (bis 15 Blöcke), 100 alle in der Map; Klick daneben wählt die leere Fläche. ⌘Z / ⌘⇧Z und Kürzel gehen jetzt auch, wenn der Toleranz-Regler den Fokus hat.
- Zauberstab mit Material: Toleranz 0 nimmt auch schräg berührende Blöcke (Dithering) und zeigt an, wie viele Blöcke gewählt sind. Undo nach Füllen stellt die Material-Auswahl wieder her (die gefüllte Farbe fällt wieder raus, das ersetzte Material ist wieder angewählt).
- 2D-Zoom: mehr Stufen zum Heranzoomen – bis ein Block etwa 20 Punkte gross ist, auch bei grossen Maparts (bis ca. 30 × 30 Maps). Bei starkem Zoom wird nur der sichtbare Ausschnitt in voller Bildschirmauflösung gezeichnet: Blöcke scharf, Grid- und Auswahllinien dünn.
- General settings: Fenster gleich gross wie der Guide, zweispaltig – links Appearance und General, rechts Shortcuts (auf schmalen Bildschirmen untereinander).
