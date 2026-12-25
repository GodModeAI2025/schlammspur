# Schlammspur

[**Spielen**](https://godmodeai2025.github.io/schlammspur/)

Auf der orangefarbenen Enduro durch einen nassen Fichtenwald. Du startest mit 40 Sekunden. Alle 150 Meter steht ein Holztor. Durchfahren bringt zehn zusätzliche Sekunden, Vorbeifahren kostet Tempo. Der Weg entsteht laufend aus der gefahrenen Entfernung.

## Start und Steuerung

„Anlassen“ anklicken oder die Eingabetaste drücken. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Beim Öffnen lädt der Browser Three.js 0.180.0 von jsDelivr. Modelle, Texturen und Ton entstehen im Browser.

- W oder Pfeil nach oben für Gas. S oder Pfeil nach unten bremst. Mit A und D oder den seitlichen Pfeilen in die Kurve lehnen.
- Auf geraden Abschnitten bei mehr als 35 km/h mit der Leertaste das Vorderrad hochziehen. Zum Absetzen loslassen oder bremsen.
- Mit gedrückter Maustaste nach oben oder unten ziehen und seitlich lenken. Auf dem Handy links steuern und rechts Gas, Bremse und Hoch benutzen.
- Mit P oder Escape pausieren oder weiterspielen. Der Lautsprecher schaltet den Ton um.

Bestweite und Toneinstellung bleiben im Browser.

## Bildvergleich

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
npm install --no-save --package-lock=false playwright
node test.cjs /tmp/schlammspur-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,7 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Fünf Waldabschnitte wechseln sich im Speicher ab. Die Strecke wird für jeden neuen Abschnitt aus der Entfernung berechnet. Kleiner Bewuchs und Schlagschatten bleiben auf den Nahbereich begrenzt.

Die Lenkung folgt der groben Richtung des Wegs. Auf losen Randstreifen geht Tempo verloren. Die Wassersimulation besteht aus bewegten Flächen, Partikeln und Tropfen vor der Kamera.
