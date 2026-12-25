# Projektauftrag für Schlammspur

## Spielidee und Umsetzung

10. A dirt bike in the wet forest

Build me a 3D browser game where I ride a dirt bike through a wet forest.
What I do: gas, brake, lean. On the straight parts I pull the front wheel up.
The view: my own eyes. I see an orange bike in front of me, two dirty gloves, and a small screen with gear and speed.
The moment: I hit a deep puddle at full speed, a wall of water goes up right in front of me, and drops run down the glass.
The world: a narrow brown track with wet lines from other wheels, high dark fir trees, ferns, wood piles, white fog between the trees. Soft grey light, light rain.
The bike: the handlebars shake on bad ground, the front goes down when I brake, the engine sound follows the gears.
The goal: a track that never ends and never repeats. The clock starts at 40 seconds, and a wooden gate every 150 metres gives me ten more.

How to build it:
- Make one page, index.html, in this folder. Use three.js from a CDN. Build every model, picture and sound in code. Nothing to download, nothing to pay for.
- Light comes first, and it fits the weather and the time of day: soft shadows, a real sky that also lights the world, fog that gets thicker far away, film colours and a little glow.
- Nothing may look like clean plastic. Every surface gets small bumps, dirt and a change of colour. No boxes and balls as bodies: round shapes that grow into each other, with joints that move.
- The camera follows softly, gets wider with speed and shakes for a moment on a hit.
- Sound from code: the thing we ride or hold, the wind, every hit.
- It starts with one click and shows the keys for a few seconds. It works with a keyboard and a mouse, and with a finger on a phone.
- 60 pictures a second on a normal laptop. Draw grass, trees and stones as instances, and lower the resolution if it gets slow.
- Now play it yourself. Open it in a hidden Chrome window, press the keys, take 12 screenshots from start to end, two of them exactly in the moment I described, and look at them. Name the three ugliest things and fix them. Do this three times.
- At the end tell me how to start the game and what is still weak.

## Ergänzender Grafikauftrag

17. Make my game look good

Make my browser game look much better. The game is in this folder.
What must stay: how it plays, the keys, the speed, the levels and all rules. Do not make the world bigger and do not add new modes.
First look: start the game, play it and take 12 screenshots. Write down the five things that make it look cheap, the worst first.
Then fix them in this order: light and shadows, the sky and the air far away, the surfaces, the colours of the picture, the camera. Small things like grass, dust and sparks come last.
Show me one picture from before and one from after, from the same place in the game.
If something would make the game slower than 60 pictures a second on a normal laptop, leave it out and tell me.

## Ergänzungen zum Einzelspiel

Veröffentliche das Spiel in einem eigenen öffentlichen Git-Repository mit GitHub Pages. Die gesamte Anwendung öffnet sich direkt als `index.html`. Behalte beim Verbessern der Grafik die ursprünglichen Regeln und Eingaben bei. Ergänze ausdrücklich den Online-Modus für zwei getrennte Geräte per Einladungslink.

Wer weiter fährt, gewinnt. Tore verlängern die Zeit jedes Motorrads einzeln.

Prüfe vor eigener Physik, Gelände, Navigation oder Effekten geeignete Bibliotheken. Bewerte Jolt Physics, Godot, Terrain3D, Godot Voxel, Recast Navigation und Effekseer nach der konkreten Aufgabe und der Browserplattform. Nutze eine festgelegte Three.js-Fassung vom CDN und bette sie beim Bau mit der Lizenz ein. Die Entscheidung und ihre Kosten stehen im [Bauplan](docs/ARCHITEKTUR.md).

## Erkenntnisse aus den Proben

Die Strecke ergibt sich aus derselben Höhen- und Kurvenfunktion für Fahrer, Gegenstelle und Waldboden. Three.js zeichnet Pflanzen als Instanzen und Tropfen als wiederverwendete Geometrie. Die Wassermenge auf dem Bildschirm darf die Wertung am Tor nicht verändern.

- Ein Stapel Holz verdeckte die Instrumente und warf falsche Schatten. Nur die platzierten Stapel bleiben in der Szene.
- Die Waldränder wirkten kahl. Eine zusätzliche Baumreihe im Dunst bricht den Horizont.
- Die Reifenspuren waren matt. Glattere Rillen und tiefer geprägter Boden spiegeln das graue Licht.
- Der Farn war schwarz. Die Blattflächen tragen jetzt eigene Grüntöne.
- Das Spritzwasser glühte vor dem Lenker. Kleinere, durchscheinende Tropfen fliegen auf die Scheibe zu.

**Sichtung 1**

- Die Wasserwand endete an geraden Kanten. Transparente Lücken und ein seitlich auslaufender Rand brechen die Form auf.
- Einzelne Regentropfen zogen lange Striche direkt vor der Kamera. Der engste Bereich bleibt jetzt frei.
- Scheibentropfen liefen im Gleichschritt. Größe und Fallgeschwindigkeit streuen stärker.

**Sichtung 2**

- Ein weißer Glanzfleck lag neben dem Lenker. Das Licht fällt nun seitlicher auf den raueren Boden.
- Am Wegrand war eine gerade Naht zu sehen. Gräser wachsen über den Übergang.
- Die Spritzfächer wirkten zu gleichmäßig. Unregelmäßige Wellen ziehen sich jetzt seitlich auseinander.

**Sichtung 3**

- Die Stämme wirkten glatt. Rinde und längliche Rillen brechen ihre Oberfläche.
- Farn verdeckte die Fahrbahn. Niedrigere Wedel lassen die Rillen sichtbar.
- Die Handschuhe sahen zu sauber aus. Feuchte Spritzer sitzen an den Fingerknöcheln.

## Erneute Abnahme

Die Fahrt testet das Anheben des Vorderrads, den Aufprall bei Höchsttempo, das erste Tor, Lenkung und Bremsung. Die Uhr läuft nach 3.000 Spielschritten ab. Eine zweite Fahrt überschreitet 495 Meter und prüft das Anhalten. Eine weitere Probe fährt am Tor vorbei und prüft die Meldung „Tor verfehlt“. Bei voller Fahrt trifft die Enduro die erste tiefe Pfütze. Wasser spritzt hoch und läuft in Tropfen an der Scheibe hinab. Prüfe den Vergleich bei identischer Eingabefolge. Miss die Bildrate mit laufender Uhr. Prüfe Start und Steuerung bei 320 Pixeln Breite, Hoch- und Querformat. Spiele zu zweit bis zur Wertung, trenne den Datenkanal und prüfe Wiederaufnahme und Revanche. Protokolliere, was wirklich auf Geräten und was in Browserprozessen geprüft wurde.

Die Lenkung folgt der groben Richtung des Wegs. Auf losen Randstreifen geht Tempo verloren. Die Wassersimulation besteht aus bewegten Flächen, Partikeln und Tropfen vor der Kamera.

## Auftrag für die Überarbeitung nach Passregen

Übertrage die Erkenntnisse zur vorausschauenden Kamera, lesbaren Fahrhinweisen und ruckelfreien Bedienung auf Schlammspur. Die Fahrregeln, Strecken, Tasten, Geschwindigkeiten, Bestleistungen und das Online-Duell bleiben erhalten. Die Hilfe darf keine Eingabe übernehmen.

Die Pfütze beginnt schon 2,85 Meter vor ihrer Mitte. Das Wasser früher ankündigen und beim Eintauchen den Blick auf die nächste Kurve freigeben. Die Nässe an den Rändern darf kräftiger sein als in der Blickmitte.

Pflege die [Technikentscheidung](docs/ARCHITEKTUR.md) und den [neuen Bildvergleich](docs/RENNTEST.md). Halte denselben Moment vor und nach den Änderungen fest. Prüfe mit mindestens zwei getrennten Browserprofilen und teste mehrere Bildschirmgrößen sowie reduzierte Bewegung. Die Messung der Bildrate braucht eine echte Uhr.
