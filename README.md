# SingVester

Deutschsprachiges Karaoke-Spiel für den großen Bildschirm mit Tonhöhenwertung, vier animierten Bühnen, Solo, Duell und Duett. Zwei eigene Übungstitel sind enthalten. Ihr könnt eure eigenen Songs lokal importieren und mit einem oder zwei Mikrofonen spielen.

![Superstar und Publikum im Duell](Vorschau/Superstar.png)

## Erstinstallation

Ihr braucht Node.js ab Version 20, npm und einen aktuellen Chrome-Browser. Im Projektordner ausführen

```sh
npm ci
npm run build
npm start
```

[Spiel öffnen](http://127.0.0.1:3177). Für die Handyverbindung braucht ihr zusätzlich [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) im Suchpfad oder unter `bin/cloudflared`. Unter macOS mit Homebrew geht das mit `brew install cloudflared`. Die lokalen Mikrofone und die Vorschau funktionieren auch ohne dieses Programm.

## In einer Minute ausprobieren

1. Nach der Erstinstallation mit **npm start** starten oder auf dem Mac **SingVester.command** im Finder doppelklicken. Das Terminal offen lassen. Beim Start per Doppelklick öffnet Chrome [das Spiel](http://127.0.0.1:3177). Nur einen Spieltab verwenden.
2. **Duell → Bis der Morgen kommt → Vorschau** zeigt die Bühne und beide Tonspuren ohne Mikrofon. Die erste Stimme trifft die Töne, die zweite liegt anfangs absichtlich daneben. Die Vorschau zählt nicht für die Bestenliste.
3. Beamer als zweiten Bildschirm oder Spiegel einrichten. Im Spielfenster **F** für Vollbild, Pfeiltasten zur Auswahl, **Enter** zur Bestätigung. **Leertaste** pausiert den Song. **Esc** geht im Menü zurück.
4. Zum Schluss unter **Mikrofone** die Handys und lokalen Eingänge trennen. Im Terminal mit **Ctrl+C** den Server und den temporären Handyzugang schließen.

[Bühnen und Power-ups im Duell ansehen · ohne Ton](Vorschau/Buehnenshow.mp4)

## Zu sechst spielen

1. **Spielmodus → Song → Partyrunde** wählen und die sechs Namen eintragen. **Mischen** lost die Reihenfolge aus. Die Liste bleibt lokal gespeichert.
2. **Solo** lässt alle der Reihe nach singen. **Duell** macht aus sechs Personen drei Paare mit einer gemeinsamen Einzelrangliste. **Duett** vergleicht drei Teams. Alle singen denselben Song. Bei Paaren gehören die Namen nebeneinander zusammen.
3. **Weitergeben** oder **Nächstes Paar** zeigt die nächste Besetzung. Erst **Los geht’s** startet die Aufnahmeauswertung. Eine Vorschau zählt nie. Der Zwischenstand zeigt alle bisherigen Auftritte, bei Gleichstand teilen sich die Beteiligten den Platz.
4. Eine Zeile im Endstand öffnet den zugehörigen Auftritt. **Revanche** spielt die gleiche Reihenfolge erneut. Ein Neuladen beendet die laufende Partyrunde. Namen und abgeschlossene persönliche Bestwerte bleiben erhalten.

## Songauswahl und Bühne

- Mit **/** in die Suche springen. Mehrere Wörter lassen sich kombinieren. Die Suche berücksichtigt Titel, Interpret, Genre, Sprache, Jahr und Jahrzehnt. Pfeile blättern durch die Treffer, **Enter** öffnet die Vorbereitung. **Pos1** und **Ende** springen an den Rand der Liste.
- Genre, Jahrzehnt und Herzfilter lassen sich kombinieren. Ein Herz in der jeweiligen Zeile speichert einen Favoriten. Die Sortierung bietet Titel, Interpret, Jahr, Dauer und Importzeit. **Zufall** wählt einen Treffer aus. Mit dem Stift lassen sich importierte Angaben ändern.
- Mit den Pfeilen unter der Band die Bühne für den markierten Song wählen. **Auto** berücksichtigt das Genre. Zum Markieren per Maus auf das Play-Symbol in der Songzeile klicken. Die Hörprobe läuft höchstens zwölf Sekunden.
- **Neon City** zeigt eine Gitarrenband über einem Leuchtraster. Bei **Polarlicht** singt die Band im Schnee. Bei **Sternenflug** steht ein DJ am Mischpult. Bei **Feuernacht** gibt das Schlagzeug den Takt vor.
- Der Countdown und lange Instrumentalpausen geben der Band die Bühne. Die Notenspur kehrt vor dem Einsatz zurück. Die Band bewegt sich zum Songtempo, Bass und höhere Frequenzen steuern Scheinwerfer und Leuchtbalken. Lange Serien lösen Funkenfontänen und Konfetti aus. Eine starke Schlussphase schaltet das Licht auf Gold.
- Die Ergebnissterne gibt es bei 50, 75 und 90 Prozent Trefferquote. Sie ändern die Punkte nicht. Die Systemeinstellung für reduzierte Bewegung vereinfacht die Show beim nächsten Laden.

## Mikrofone

- **MacBook** unter **Mikrofone → Mikrofon aktivieren** freigeben. Falls nötig das gewünschte Gerät auswählen und auf **Anwenden** klicken.
- **Funk** funktioniert, sobald macOS den Empfänger oder das zugehörige Audiointerface als Eingang sieht. Für zwei Stimmen zwei getrennte Eingänge oder **Stereo links / rechts** wählen. Nacheinander in jedes Mikro sprechen. Bewegt sich jedes Mal nur der richtige Balken, sind die Kanäle getrennt. Bewegen sich beide gleich, kann das ein gemischtes Signal sein. Dann einen Eingang, ein Handy dazu oder zwei Handys nutzen.
- **Handys** im gleichen WLAN mit Internet über **Mikrofone → QR-Code erstellen** verbinden. Mit der Kamera scannen, im normalen Browser öffnen, Spieler wählen und Mikrofon erlauben. Für Spieler 2 denselben Code auf dem zweiten Gerät scannen. Bildschirm und Seite offen lassen. Belegte Handyplätze haben Vorrang. Beim Wechsel der Quelle erneut messen.
- **Gesang verstärken** läuft bei Bedarf separat über eure Anlage. SingVester spielt die Begleitung und die regelbare Melodiehilfe. Es gibt den Mikrofonton nicht über die Boxen aus. Das vermeidet Rückkopplungen durch die App.

## Vor dem ersten Duell

1. Musik über die Boxen ausgeben, die ihr später verwendet. Erst mit eingebauten Handymikros oder direkt angeschlossenen Eingängen testen. AirPods funktionieren nur, wenn der Browser sie als Eingang verwendet.
2. **Mikrofone → Latenz messen** starten. Fünf kurze Testtöne abwarten. Die Mikros an die Singposition halten, sodass sie die Boxen hören. Dabei möglichst ruhig bleiben.
3. Die App übernimmt stabile Messungen pro Eingang für die laufende Verbindung. Nach einem Gerätewechsel sowie nach einem Neuladen neu messen. Bei fehlgeschlagener Messung bleibt der bisherige Wert aktiv. Ohne Messung greift der Ersatzwert in den Einstellungen.
4. **Na Na, Oh Oh → Soundcheck → Musik messen** wählen und während der Probe still bleiben. Die Schwelle wird für diese Aufnahme, Lautstärke und Mikrofonverbindung angepasst. Danach prüfen, dass leise Stimmen noch ankommen. Bei Bedarf zurücksetzen. Nach Gerätewechsel erneut messen.
5. **Na Na, Oh Oh** ausprobieren. Wenn die Begleitung auch ohne Gesang Punkte sammelt, die Boxen leiser machen, die Melodiehilfe reduzieren und die Mikrofonschwelle z. B. von −44 auf −35 dB erhöhen. Eng ans eigene Mikro singen. Das Spiel prüft die Tonhöhe, keine Wörter.
6. Die Anzeige **RTT** misst die Hin- und Rücklaufzeit der Datenverbindung. Sie ist kein Messwert für die gesamte Audiokette. Stark schwankende Verbindungen und fehlende Messwerte lassen sich nur begrenzt ausgleichen. Bei Problemen den lokalen Audioeingang verwenden.

## Punkte und Power-ups

| Aktion | Effekt |
| --- | --- |
| Zielton halten | Richtige Höhe und Dauer bringen Punkte. Andere Oktaven zählen gleich. |
| 3, 7 oder 12 Treffer in Serie | ×2, ×3 oder ×4. Flammen und Superstar-Effekte markieren die Serie. |
| Goldenen Stern treffen | Doppelte Wertung der nächsten drei Noten |
| Violetten Diamanten treffen | Dreifache Wertung der nächsten zwei Noten |
| Rakete | Doppelte Wertung der nächsten zwei Noten |
| Plasmaschild | Wehrt den nächsten Angriff ab. In Runden ohne Angriffe rettet er bei einem Fehler einmal die Serie. |
| Frostbombe | Friert den gegnerischen Multiplikator für zwei Noten auf ×1 ein. |
| Blitz | Verringert den gegnerischen Multiplikator bei den nächsten drei Noten mit Bonus jeweils um eine Stufe. |
| Magnet | Für den nächsten goldenen Stern genügen 50 % statt 72 %. |
| Komet | Die nächste Note zählt dreifach, wenn ihr mindestens 87 % erreicht. |
| Discokugel | Die nächsten drei Noten zählen nacheinander ×2, ×3 und ×4. |
| Tomate | Blockiert die nächste Discokugel der Gegenseite. |
| Mehrere deutliche Fehltöne | Das Publikum buht und wirft nach fünf Fehlnoten eine Tomate. Diese Publikumsreaktion ändert die Wertung nicht. Beim nächsten Treffer feiert es euer Comeback. |

Ab 72 % auf einer markierten Note löst ihr das Power-up automatisch aus. Beide Spuren bekommen die gleichen Chancen. **Frostbombe, Tomate und Blitz** gibt es nur im gleichzeitigen Duell mit zwei Eingängen und in der Duellvorschau. Treffen beide die Angriffsnote, heben sich die Angriffe auf. Die Tonerkennung und die Grundpunkte bleiben bei jedem Angriff erhalten.

Über **Power-ups → Klassisch spielen** bleiben nur Stern und Diamant aktiv. Das Spiel merkt sich die Auswahl im Browser. Während einer Partyrunde gelten für alle dieselben Regeln. Der Multiplikator erreicht mit Discokugel bis zu ×16. Pro Song sind höchstens 10.000 Punkte möglich.

**Solo** wertet eine Stimme. **Duell** vergleicht zwei Einzelwertungen. Bei einem Eingang singt ihr nacheinander, bei zwei Eingängen gleichzeitig. **Duett** bildet den Mittelwert beider Stimmen. Bei einem Eingang gibt es eine gemeinsame Wertung der jeweils dominierenden Tonhöhe.

### Herausforderungen

- **Solo** zeigt das nächste Ziel live, zum Beispiel fünf Treffer in Folge, zwei Power-ups und 80 % Trefferquote. Bei kurzen Songs werden die Ziele angepasst.
- **Duell** zeigt den Vorsprung zum gleichen Zeitpunkt im Song. Erst wenn beide Eingänge dieselbe Note abgeschlossen haben, zählt sie für diesen Vergleich. Bei einem Mikrofon sieht die zweite Person den Vorsprung gegenüber dem ersten Durchlauf.
- **Duett** mit zwei getrennten Eingängen misst zusätzlich, ob beide dieselbe Note zeitgleich treffen. Vier gemeinsame Treffer in Folge lösen eine Lichtwelle aus. Der Team-Score bleibt der Durchschnitt. Mit nur einem Mikrofon lässt sich die Synchronität zweier Stimmen nicht zuverlässig trennen.
- Nach dem Song zeigt das Balkendiagramm den Verlauf von links nach rechts. Pink markiert schwache, Blau gute und Gelbgrün sehr gute Abschnitte. Der persönliche Rekord gilt pro Name, Modus und Song. Die Reihenfolge der beiden Teamnamen spielt keine Rolle.
- Bei Rap zählt die Zeit mit hörbarem Signal oberhalb der Mikrofonschwelle. Auch Raumgeräusche können zählen. Freestyle-Passagen bleiben unbewertet.

## Eigene Musik

Die zwei eingebauten Übungen nutzen denselben eigens erzeugten Instrumental-Loop mit unterschiedlichen Texten und Melodien. Für weitere Songs unter **Importieren** eine eigene Audiodatei und die dazu passende [UltraStar-TXT](https://github.com/UltraStar-Deluxe/format/blob/main/The%20UltraStar%20File%20Format%20%28v1%29.md) zusammen auswählen. Die TXT muss Silben, Zeitangaben und Tonhöhen enthalten. Unterstützt sind das klassische Format mit konstantem Tempo, absoluten Zeiten und der ersten Melodiespur. Unterschiedliche Stimmen eines Duetts werden noch nicht separat geladen. Keine automatische Ableitung aus einer MP3.

Für mehrere Songs alle Paare gemeinsam auswählen. Die Angabe **#AUDIO** oder **#MP3** muss zum jeweiligen Dateinamen passen. Fehlt beides, muss der Dateiname bis auf die Endung identisch sein. Die App prüft nacheinander jede Aufnahme. Bei Fehlern wird die ganze Auswahl verworfen, die bestehenden Songs bleiben erhalten. **#YEAR**, **#GENRE** und **#LANGUAGE** werden übernommen.

Eigene Songs bleiben im lokalen Chrome-Profil in IndexedDB. Bestenliste, Namen und Einstellungen liegen im lokalen Browserspeicher. Beim Löschen der Websitedaten gehen diese Kopien verloren. Originale deshalb behalten.

## Was ins Netz geht

Das Spiel und die lokalen Mikrofone laufen ohne Internet. Für Handymikrofone verlangen Browser einen [sicheren Kontext](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). Erst mit dem QR-Knopf startet ein [temporärer Cloudflare-Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) zu einer separaten Handyseite. Wer den zufälligen Link hat, kann einen freien Platz belegen. Den QR-Code nur mit der Gruppe teilen. Der Tunnel gibt weder die Spielsteuerung noch Songs frei.

Die Handys werten den Ton lokal aus und senden Tonhöhe, Pegel und Zeitstempel. Die Kopplung läuft über den Tunnel. Bei **Direkt** laufen Messwerte über einen WebRTC-Datenkanal, sonst über die HTTPS-Verbindung. Für die Kopplung und die laufende Sitzung Internet eingeschaltet lassen. Der kostenlose Testdienst hat keine garantierte Verfügbarkeit. Die App speichert keine Gesangsaufnahmen.

## Entwicklung

Die Quellen liegen in `src/`. Der Build erzeugt JavaScript-Dateien und kopiert Schriftarten samt Lizenztexten nach `public/`.

- `npm ci`, `npm run build` und `npm start` installieren, bauen und starten das Spiel.
- `npm test` prüft Tonhöhe, Verzögerungen, Kalibrierung, Power-ups und Songdaten.
- `node tests/view.js catalog import batch restart latency soundcheck loop effects check party team show powers` prüft die Abläufe in Chrome mit eigenem Testserver und separaten Browserprofilen. Der vollständige Lauf dauert mehrere Minuten.
- `node tests/phones.js` testet zwei simulierte Telefone mit lokalem Testzugang und getrennten Frequenzen. Es startet keinen externen Tunnel.
- Die Mikrofone und die Figuren sind prozedurale Three.js-Modelle. Für den grafischen Ersatzmodus lassen sich die Renderings über `node tests/render.js` mit laufendem Server und `node tests/band.js` erneuern. Der Sound-Loop liegt in public/beat.wav.
