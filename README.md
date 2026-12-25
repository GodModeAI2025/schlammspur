# Schlammspur

[**Spielen**](https://godmodeai2025.github.io/schlammspur/)

Auf der orangefarbenen Enduro durch einen nassen Fichtenwald. Du startest mit 40 Sekunden. Alle 150 Meter steht ein Holztor. Durchfahren bringt zehn zusätzliche Sekunden, Vorbeifahren kostet Tempo. Der Weg entsteht laufend aus der gefahrenen Entfernung.

## Start und Steuerung

„Anlassen“ anklicken oder die Eingabetaste drücken. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Three.js 0.180.0 ist eingebettet. Alleine kannst du auch ohne Netz spielen. Modelle, Texturen und Ton entstehen im Browser.

- W oder Pfeil nach oben für Gas. S oder Pfeil nach unten bremst. Mit A und D oder den seitlichen Pfeilen in die Kurve lehnen.
- Auf geraden Abschnitten bei mehr als 35 km/h mit der Leertaste das Vorderrad hochziehen. Zum Absetzen loslassen oder bremsen.
- Mit gedrückter Maustaste nach oben oder unten ziehen und seitlich lenken. Auf dem Handy links steuern und rechts Gas, Bremse und Hoch benutzen.
- Im Einzelspiel mit P oder Escape pausieren oder weiterspielen.
- Der Lautsprecher schaltet den Ton um.

## Online zu zweit

Wer weiter fährt, gewinnt. Tore verlängern die Zeit jedes Motorrads einzeln.

1. Auf der Startseite „Online zu zweit“ wählen. „Raum erstellen“ anklicken und den Link an eine Person schicken. Den Tab geöffnet lassen.
2. Link auf dem zweiten Gerät öffnen und „Beitreten“ wählen. Sobald beide da sind, startet die erste Person die Runde.
3. Die Online-Anzeige öffnet die gemeinsame Pause. Nach einer kurzen Unterbrechung auf „Fortsetzen“ drücken. Für eine Revanche stimmen beide zu.

Die Leitung startet und pausiert die Runde. Beide Browser führen einen eigenen Lauf nach denselben Regeln aus. Der geglättete türkisfarbene Schatten zeigt den empfangenen Standort in der Nähe. Er hat keinen Einfluss auf Kollisionen oder Punkte. Die Wertung beruht auf gegenseitigem Vertrauen.

Den Link privat behandeln. Er öffnet den freien Platz. Für den Verbindungsaufbau werden PeerJS Cloud und Google STUN verwendet. Beim direkten Spielen kann die andere Person deine IP-Adresse sehen. Bei gesperrten Verbindungen hilft gegebenenfalls ein eigener TURN-Server. Einstellungen dafür bleiben im Tab. Wird der Tab mit dem Spielstand geschlossen, ist die Runde beendet. [Technik und Datenschutz](docs/ARCHITEKTUR.md)

Bestweite und Toneinstellung bleiben im Browser.

## Fahrhinweise und Kameraführung

Mit dem Tempo wandert der Blick nach vorn. Ein Hinweis vor einer Pfütze erscheint nur, wenn die aktuelle Seitenposition zur Pfütze passt. Drängt das Motorrad kurz vor dem Tor zu weit nach außen, weist ein Pfeil zur Mitte.

Bei reduzierter Bewegung in den Systemeinstellungen bleibt der Horizont waagerecht. Die Einstellung wird beim Laden gelesen. [Fahrvergleich und Prüfung](docs/RENNTEST.md)

| Vorher | Jetzt |
| --- | --- |
| ![Schlammspur, frühere Fahrt](bilder/fahrt-alt.jpg) | ![Schlammspur, optimierte Fahrt](bilder/fahrt-neu.jpg) |

102 m auf der ersten Wasserfläche bei 110 km/h, jeweils bei Spielschritt 312.

## Erster Bildvergleich

Bei voller Fahrt trifft die Enduro die erste tiefe Pfütze. Wasser spritzt hoch und läuft in Tropfen an der Scheibe hinab. Beide Aufnahmen zeigen denselben Spielschritt 321 bei gleicher Eingabe und 1152 × 648 Pixeln.

| Vorher | Nachher |
| --- | --- |
| [![Erste Fassung](bilder/vorher.jpg)](bilder/vorher.jpg) | [![Geprüfte Fassung](bilder/nachher.jpg)](bilder/nachher.jpg) |

### Erster Durchgang

1. Ein Stapel Holz verdeckte die Instrumente und warf falsche Schatten. Nur die platzierten Stapel bleiben in der Szene.
2. Die Waldränder wirkten kahl. Eine zusätzliche Baumreihe im Dunst bricht den Horizont.
3. Die Reifenspuren waren matt. Glattere Rillen und tiefer geprägter Boden spiegeln das graue Licht.
4. Der Farn war schwarz. Die Blattflächen tragen jetzt eigene Grüntöne.
5. Das Spritzwasser glühte vor dem Lenker. Kleinere, durchscheinende Tropfen fliegen auf die Scheibe zu.

### Drei weitere Durchgänge

**Runde 1**

- Die Wasserwand endete an geraden Kanten. Transparente Lücken und ein seitlich auslaufender Rand brechen die Form auf.
- Einzelne Regentropfen zogen lange Striche direkt vor der Kamera. Der engste Bereich bleibt jetzt frei.
- Scheibentropfen liefen im Gleichschritt. Größe und Fallgeschwindigkeit streuen stärker.

**Runde 2**

- Ein weißer Glanzfleck lag neben dem Lenker. Das Licht fällt nun seitlicher auf den raueren Boden.
- Am Wegrand war eine gerade Naht zu sehen. Gräser wachsen über den Übergang.
- Die Spritzfächer wirkten zu gleichmäßig. Unregelmäßige Wellen ziehen sich jetzt seitlich auseinander.

**Runde 3**

- Die Stämme wirkten glatt. Rinde und längliche Rillen brechen ihre Oberfläche.
- Farn verdeckte die Fahrbahn. Niedrigere Wedel lassen die Rillen sichtbar.
- Die Handschuhe sahen zu sauber aus. Feuchte Spritzer sitzen an den Fingerknöcheln.

## Prüfung und Grenzen

Die Fahrt testet das Anheben des Vorderrads, den Aufprall bei Höchsttempo, das erste Tor, Lenkung und Bremsung. Die Uhr läuft nach 3.000 Spielschritten ab. Eine zweite Fahrt überschreitet 495 Meter und prüft das Anhalten. Eine weitere Probe fährt am Tor vorbei und prüft die Meldung „Tor verfehlt“. Für die erste Sichtung, die drei Verbesserungsrunden und die Schlusskontrolle entstanden je zwölf Bilder in Chrome, davon jeweils mindestens zwei im beschriebenen Moment. Die Bildfolge lässt sich mit Node.js, Playwright und installiertem Google Chrome erneut erzeugen. Der Test steuert den Animationstakt und verwendet die Eingaben des Spiels.

```sh
npm ci --ignore-scripts
node test.cjs schlammspur-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,7 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Fünf Waldabschnitte wechseln sich im Speicher ab. Die Strecke wird für jeden neuen Abschnitt aus der Entfernung berechnet. Kleiner Bewuchs und Schlagschatten bleiben auf den Nahbereich begrenzt.

Die Lenkung folgt der groben Richtung des Wegs. Auf losen Randstreifen geht Tempo verloren. Die Wassersimulation besteht aus bewegten Flächen, Partikeln und Tropfen vor der Kamera.

## Nachbauen und prüfen

Für die Entwicklung braucht es Node.js, npm und Google Chrome. Firefox und WebKit werden für die zusätzliche Browserprüfung über Playwright installiert.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
npx playwright install firefox webkit
npm run test:browser
npm run test:online
```

Die Browserprüfung startet die Datei und eine lokale Website jeweils in Chrome, Firefox und WebKit. Sie kontrolliert in Chrome zusätzlich ausgewählte Hinweise zur Barrierefreiheit mit axe-core. Die Online-Prüfung benötigt Internet. Zwei getrennte Chrome-Prozesse öffnen einen echten Raum, unterbrechen die Verbindung und prüfen Fortsetzen, Ergebnis, Revanche und Verlassen. Das ist keine Prüfung an zwei physischen Geräten in verschiedenen Netzen.

[Projektauftrag und Erkenntnisse](PROMPT.md) · [Architektur](docs/ARCHITEKTUR.md)
