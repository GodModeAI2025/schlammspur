# Sichtprüfung und Fahrvergleich

Für jede Serie wurde derselbe Ablauf mit zwölf Bildern wiederholt. Die erste Fahrt zeigt den Stand vor der Überarbeitung. Die letzte zeigt, was sich bei gleichen Eingaben geändert hat.

## 1 · Ausgangslage

1. Der Lenker wird im lichten Wald fast so dunkel wie die Baumstämme.
2. Die Nebelwand schluckt die Fahrlinie am nächsten Tor.
3. Die nassen Spurrillen sind beim Beschleunigen schwer auseinanderzuhalten.
4. Der orange Zeitbonus verschwindet vor hellen Stellen im Wald.
5. Die nächste Kurve ist vom tiefen Lenker aus erst spät erkennbar.
## 2 · Sichtung und nächste Änderungen

1. Im Regen ist die erste Pfütze spät zu sehen. Ihre Vorderkante liegt knapp drei Meter vor der Mitte.
2. Der Lenker reagiert ruhiger, aber hinter der Wasserwand ist die Richtung unklar.
3. Der eingeblendete Zeitbonus darf die Toröffnung nicht überdecken.
## 3 · Sichtung und nächste Änderungen

1. Die Pfützenwarnung nennt noch einen Meter, wenn die Wasserwand schon aufsteigt.
2. Ein Tipp auf eine gehaltene Funktion kann eine gleichzeitig gedrückte Taste aufheben.
3. Bei wenig Höhe kommt die Starthilfe den Fingertasten nahe.
## 4 · Sichtung und nächste Änderungen

1. Die Spritzer auf der Bildmitte sind selbst bei vielen Tropfen gleich hell. Einen kleinen Sichtkorridor um den Weg freihalten.
2. Mit aktivierter Bewegungsreduktion wackelt das Bild bei Bodenwellen noch.
3. Die Warnungen für Wasser und Kurve sollen in der Referenzfahrt ausdrücklich geprüft werden.

## 5 · Schlusskontrolle

Vor der Anfahrt werden 35 Meter bis zum Wasser gemeldet. Beide Bilder der Wasserwand kündigen die Linkskurve an. Das erste Tor bringt zehn Sekunden. Die Testfahrt endet bei 234 Metern.

Die Schlussfahrt stimmt an allen zwölf Punkten bei Spielschritt, Spielphase, markiertem Moment und den bisherigen Messwerten mit der Ausgangsfahrt überein. Die zusätzliche Anzeige wird separat geprüft.

| Ausgangsfahrt | Überarbeitete Fassung |
| --- | --- |
| ![Vorher](../bilder/fahrt-alt.jpg) | ![Jetzt](../bilder/fahrt-neu.jpg) |

102 m auf der ersten Wasserfläche bei 110 km/h, Bild 5, Schritt 312, jeweils 1152 × 648 Pixel. Der Test gibt den Browser-Takt vor und steuert die regulären Tasten. Wiederholen mit `node test.cjs bilder-test Serie-5` in einer vorbereiteten Entwicklungsumgebung. Die [Anleitung](../README.md) beschreibt den Bau.

In Chrome 159.0.8154.113 auf dem Mac mit M5 Max ergaben neun Sekunden Fahrt bei 1440 × 810 mit normalem Takt 60 Bilder pro Sekunde. 95 Prozent der Abstände lagen bei höchstens 16,7 ms. In der Stichprobe gab es keinen Abstand über 25 ms. Der gleiche Rechner erreichte bereits in der Ausgangsfahrt 60 Bilder pro Sekunde.

Ein eigener Test mit reduzierter Bewegung zählte in der ruhenden Startansicht und während einer Pause jeweils null weitere WebGL-Zeichenaufrufe über drei Browserbilder. Nach dem Wechsel von Quer- auf Hochformat und beim Fortsetzen wurde wieder gezeichnet.

Die Layoutprüfung lief auf 15 emulierten Bildschirmgrößen zwischen 320 × 568 und 1920 × 1080. Start und Fahrt blieben in diesen Stichproben ohne gemessene Überschneidungen der geprüften Anzeigen und Tasten. Chrome, Firefox und WebKit öffneten die Datei und die HTTP-Fassung. Im Online-Duell wurden Beitritt, Pause, Trennung, Wiederaufnahme, Ergebnis, Revanche und Verlassen mit zwei Chrome-Prozessen erprobt.

Wasser und Tropfen bestehen aus animierten Flächen und Partikeln. Die Sicht wird beim Eintauchen kurz eingeschränkt. Eine Prüfung auf zwei physischen Geräten in unabhängigen Netzen steht aus.
