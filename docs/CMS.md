# Anleitung: Website-Inhalte selbst pflegen

Die Inhalte der Website pflegen Sie im Praxis-CMS unter `/admin` (lokal: http://localhost:3001/admin). Änderungen sind nach dem Speichern **sofort** auf der Website sichtbar.

## Häufige Aufgaben

### Sprechzeiten ändern
**Einstellungen → Sprechzeiten & Schließtage → Wochenplan.** Zeiten bitte im Format `08:00` eingeben. Ein zweiter Block (zum Beispiel nach einer Mittagspause) ist optional.

### Praxisurlaub oder Brückentag eintragen
**Sprechzeiten & Schließtage → Schließtage und geänderte Zeiten → „Schließtag hinzufügen“.** Tragen Sie Datum von und bis sowie den Grund ein, zum Beispiel „Praxisurlaub“. Die Website zeigt die Schließung dann automatisch:
- in der Statuszeile („Geschlossen – öffnet Montag um 8:00 Uhr“),
- bei den Sprechzeiten,
- und mit dem Notdienst-Hinweis.

Gesetzliche Feiertage in Schleswig-Holstein sind bereits berücksichtigt.

### Hinweis oben auf der Website
**Einstellungen → Hinweisbanner:** „Anzeigen“ anhaken, Text eingeben und optional einen Zeitraum wählen. Mit der Art „Wichtig“ erscheint der Hinweis in kräftiger Farbe.

### Leistung bearbeiten
**Inhalte → Leistungen.** Dort finden Sie:
- Titel, Kurzbeschreibung (für Übersichten, höchstens 160 Zeichen),
- Einleitung und Text,
- „Auf einen Blick“ und „Häufige Fragen“.

Bitte keine Superlative („beste“, „modernste“) und keine Heilversprechen verwenden, das verbieten Heilmittelwerbegesetz und Berufsordnung. Mehr dazu in `packages/content/seed/WRITING.md`.

### Neuigkeit veröffentlichen
**Inhalte → Aktuelles → „Beitrag erstellen“.** Füllen Sie Titel, Datum, Anreißer, Titelbild und Text aus. Ältere, zeitgebundene Hinweise (etwa geänderte Sprechzeiten) markieren Sie als „Veraltet“; sie wandern dann ins Archiv.

### Team ändern
**Inhalte → Team.** Neue Person anlegen, Foto hochladen, Bereich wählen. Mit „Reihenfolge“ legen Sie die Sortierung fest.

### Bilder hochladen
Unter **Medien → Bilder** ist die **Bildbeschreibung** ein Pflichtfeld. Beschreiben Sie kurz, was zu sehen ist, zum Beispiel: „Behandlungszimmer mit blauem Stuhl und Mikroskop“. Diese Beschreibung lesen Screenreader blinden Menschen vor. Mit dem Fokuspunkt legen Sie fest, welcher Bildteil bei Zuschnitten sichtbar bleibt.

### Nachrichten aus dem Kontaktformular
**Postfach → Nachrichten.** Erledigte Nachrichten können Sie mit „Erledigt“ markieren. Bitte löschen Sie Nachrichten nach spätestens sechs Monaten, so steht es in der Datenschutzerklärung.

### Online-Terminbuchung (Dr. Flex)
**Einstellungen → Praxis-Stammdaten → Online-Terminbuchung.** Standard ist „In neuem Fenster öffnen“ (Link zum Dr.-Flex-Praxisprofil). Wenn Dr. Flex ein Einbettungsskript für Websites ohne WordPress liefert, tragen Sie es dort ein und wählen „Als Fenster auf der Website“.

Die Termin-Gründe im Assistenten pflegen Sie unter **Interaktiv → Termin-Assistent**. Wichtig: Die „Terminart in Dr. Flex“ muss genau so heißen wie in Dr. Flex.

### Festzuschuss-Sätze
**Interaktiv → Festzuschuss-Sätze.** Bei einer Gesetzesänderung fügen Sie einen neuen Zeitraum mit dem Datum hinzu, ab dem er für Bewilligungen gilt.

### Zahnschema-Texte
**Interaktiv → Zahnschema** und **Dringlichkeit.** Bitte immer vorsichtig formulieren („häufige Ursachen“, „kann“) und keine Diagnosen stellen.

## Rollen
- **Administration:** alles, auch Benutzer anlegen.
- **Redaktion:** Inhalte bearbeiten.

## Für die Technik
- Datenbank: SQLite (`DATABASE_URL`), Uploads im Ordner `apps/cms/media`. Beides gehört in die Datensicherung.
- Erstbefüllung: `bun run seed` (leere Datenbank), mit `--fresh` alles außer den Benutzern neu einspielen.
- Umgebungsvariablen: `apps/cms/.env.example`.
