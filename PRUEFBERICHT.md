# SingVester · Prüfbericht vom 27. Dezember 2026

Die erste Prüfrunde betraf Audio, Handys und Spiellogik. Drei weitere Reviews konzentrierten sich auf Wiederspielwert, gemeinsame Wertung und Lichtshow. Die folgenden Tests liefen lokal mit Chrome, simulierten Eingängen und separaten Browserprofilen.

| Bereich | Beobachtung |
| --- | --- |
| Automatik | 24 von 24 Modultests bestanden. Der Build lief durch. |
| Zeitmessung | Bei 174 ms künstlicher Verzögerung maß die Fünf-Ton-Kalibrierung im ersten Test 176 ms und im erneuten Test mit Power-ups 174 ms. Der zurückgeführte Melodieton erreichte jeweils 10.000 Punkte. |
| Pause | Bei 320 ms eingestellter und simulierter Verzögerung, Pause nach rund 4,58 Sekunden und Fortsetzen erreichte die richtige Melodie 10.000 Punkte. Beim Wiedereinstieg wird bis zu 1,25 Sekunden Musik wiederholt. |
| Übersprechen | Bei künstlich eingespielter Begleitung ohne Gesang ergab die Musikprobe eine Schwelle von −24 dB und anschließend 0 Punkte. Bei anderen Boxen, Stimmen oder Raumverhältnissen können die Ergebnisse abweichen. |
| Zwei Handys | Zwei Mobilansichten mit 440 Hz und 330 Hz lieferten getrennt A4 und E4. Nach simuliertem Ausfall des direkten Datenkanals kamen Werte über die Ersatzverbindung an. Bei schnellem Gerätewechsel blieb nur eine Aufnahme aktiv, nach Trennung keine. Der Testzugang lief lokal. |
| Gemeinsames Mikro | In der zweiten Duellrunde blieb nach Neustart die richtige Person am Zug. Zwei gleich gute Durchläufe endeten unentschieden. Bei Ausfall eines genutzten Eingangs pausierte das Spiel. |
| Partyrunde | Sechs simulierte Solo-Auftritte, Vorschau ohne Eintrag, Weitergabe, Zwischenstand, Gleichstand, Auftrittsdetails, Revanche und Rekordvergleich geprüft. Alle sechs Zeilen im Endstand passten bei 1280 × 720 ins Bild. |
| Duett und Duell | Getrennte Zeitfenster und verspätete Daten sind in den Modultests abgedeckt. In der Duettvorschau erschien die Lichtwelle bei vier gemeinsamen Treffern. Der Live-Vorsprung nutzt die letzte beidseitig gewertete Note. |
| Effekte | Sterne, Multiplikatoren, Eis, Flammen, vier Bühnen, Lichtfächer und Finale geprüft. Für die reduzierte Bewegungsoption wurde der Hintergrund separat geprüft. |
| Katalog | 500 künstliche Datensätze zusätzlich zu den beiden Übungen. Suche mit Umlauten, Favoriten nach Neuladen, Sortierung, kombinierte Filter und Tastatur getestet. Rock aus den 1990ern ergab im Testdatensatz 23 Treffer. |
| Import | Einzelimport, Sammelimport, fehlerhafte Zuordnung, zeitlicher Überhang, Bearbeitung, Speicherung und Entfernen geprüft. Keine 500 echten Audiodateien importiert. |
| Darstellung | Hauptmenü und Katalog in 1024 × 768, 1280 × 720, 1440 × 900 und 1920 × 1080 geprüft. Lange Liedzeile bei 1280 × 720 geprüft. |

## Visuelle Nachprüfung

- Die [Spielregeln](Vorschau/Power-ups.png) zeigen acht Extras im Duell. Die Vorschau zeigt [Superstar und Buhrufe](Vorschau/Superstar.png), die [Tomate](Vorschau/Tomate.png) und die [Discokugel](Vorschau/Disco.png). Die großen Reaktionen erscheinen links im bereits gesungenen Teil der Spur.
- Die Modultests prüfen Magnet, Komet, die Discokugel mit drei Bonusstufen, Schildabwehr und die Neubewertung eines Tomatentreffers nach verspäteten Daten.

- Der Browsertest `node tests/view.js powers` prüft die Umschaltung auf klassische Regeln, die Symbole, die Flugbahnen mit Schildabwehr, das Fortsetzen ohne doppelte Geschosse und die Breite der Anzeigen bei langen Namen in 1280 × 720. [Frostbombe](Vorschau/Frostbombe.png) und [Blitz](Vorschau/Blitz.png) zeigen die Treffer im Duell.
- Die Modultests prüfen auch gleichzeitige Angriffe und verspätete Mikrofondaten. Trifft der zweite Spieler die Angriffsnote nach einer Datenverzögerung doch, werden beide Wertungen einschließlich der bereits angewendeten Effekte korrigiert.

- Die vier Auftritte wurden in Chrome sowohl in Three.js mit WebGL über SwiftShader als auch mit den vorgerenderten Bewegungsfolgen betrachtet. Der [stille Zusammenschnitt](Vorschau/Buehnenshow.mp4) zeigt den zweiten Darstellungsweg.
- Die Gitarrenhaltung, der Bildausschnitt, kurz verschwindende Figuren beim Szenenwechsel, die Countdown-Ziffer und die vor dem Start angezeigte Restzeit wurden korrigiert.
- Bei allen 96 vorgerenderten Bildern blieben die Figuren und die Bühne innerhalb der oberen und unteren Bildgrenze. Das Bühnenmenü wurde in vier Fenstergrößen auf Überlappungen geprüft.
- Der Browsertest `node tests/view.js show` prüft Bühnenwechsel, gespeicherte Auswahl, Countdown, Wiedereinblenden der Tonspuren, Eis, Power-ups, Finale, Ergebnissterne und die ruhende Band bei reduzierter Bewegung.

## Grenzen

Die Tests ersetzen den Aufbau vor Ort nur teilweise. Die realen Funkmikrofone, Handys mit Mobilbrowsern, AirPods, der öffentliche HTTPS-Tunnel, das Hütten-WLAN sowie Boxen und Beamer wurden nicht gemeinsam getestet. Chrome lief für die automatischen Tests ohne GPU-Beschleunigung. Die Bildrate der Live-3D-Darstellung am Beamer ist offen.

Die Tonhöhenwertung erkennt weder Personen noch Wörter. Raumklang, falsche Songzeitangaben, verlorene Pakete oder stark schwankende Verzögerung können die Wertung beeinflussen. Bei geänderten Geräten oder Audioausgängen erneut kalibrieren. Für unabhängige gleichzeitige Wertungen braucht ihr zwei getrennte Eingänge.

Die Schritte zum Nachvollziehen stehen unter **Entwicklung** in [README.md](README.md).
