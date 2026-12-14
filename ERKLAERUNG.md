# Album-App mit JWT: was ist wo?

## Ordner

```
SPL_2_GO/
├── web-service-gin/     Backend (Go + Gin), läuft auf localhost:8080
│   ├── main.go          Routen und Album-Funktionen
│   ├── auth.go          Login, Secret, Token erstellen und prüfen
│   ├── go.mod, go.sum   verwendete Go-Bibliotheken
└── album-frontend/      Frontend (React + Vite), läuft meist auf localhost:5173
    ├── src/App.jsx      Oberfläche: Login, Formular, Tabelle
    ├── vite.config.js   leitet /albums und /login an das Backend weiter
    └── package.json     hier `npm install` ausführen
```

## Starten (zwei Terminals)

Beide Befehle vom Ordner `SPL_2_GO` aus:

```bash
# Terminal 1: Backend
cd web-service-gin
go run .
```

```bash
# Terminal 2: Frontend
cd album-frontend
npm install      # nur beim ersten Mal nötig
npm run dev
```

## User und Passwort (pwd)

- **User:** `admin`
- **Passwort:** `geheim`

Damit meldest **du** dich an. Beides steht in `auth.go` in der Funktion `login`.
Das ist nur für die Übung so.

(Im Terminal ist `pwd` etwas anderes: der Befehl zeigt, in welchem Ordner du bist.)

## Secret und Token

| | Secret | Token (JWT) |
|---|---|---|
| Was ist es? | geheimer Schlüssel des Servers | dein "Ausweis" nach dem Login |
| Wer kennt es? | nur das Backend | das Frontend (und du) |
| Wozu? | Tokens unterschreiben und prüfen | bei Anfragen mitschicken |
| Wie lange gültig? | hier: bis zum Neustart des Servers | 1 Stunde |

Das Secret wird **nie** verschickt. Du musst es nicht eingeben.
Ist die Umgebungsvariable `JWT_SECRET` gesetzt, wird sie verwendet,
sonst erzeugt der Server beim Start ein zufälliges Secret.

## "Normaler" Token und JWT

- **Normaler Token:** eine zufällige Zeichenfolge, z. B. `a8f3k2...`.
  Sie sagt selbst nichts aus. Der Server muss sie speichern und bei jeder
  Anfrage nachschauen, wem sie gehört.
- **JWT:** enthält die Infos selbst (wer, bis wann gültig) und eine Unterschrift.
  Der Server muss nichts speichern, er prüft nur die Unterschrift mit dem Secret.

Ein JWT hat drei Teile, durch Punkte getrennt:

```
Header . Payload . Signatur
```

- **Header:** Verfahren (`HS256`)
- **Payload:** Daten (`sub` = User, `iat` = erstellt, `exp` = läuft ab)
- **Signatur:** mit dem Secret berechnet. Ändert jemand etwas, passt sie nicht mehr.

Achtung: Header und Payload kann **jeder lesen**. Nie ein Passwort hineinschreiben.

## Ablauf

1. Du gibst User und Passwort ein.
2. Das Frontend schickt beides an `POST /login`.
3. Das Backend prüft sie und gibt ein Token zurück.
4. Beim Anlegen, Ändern und Löschen schickt das Frontend mit:
   `Authorization: Bearer <token>`
5. `requireAuth` prüft das Token. Ungültig oder abgelaufen ergibt Fehler 401.

Die Liste ansehen geht auch ohne Login.

## Token finden: im Browser (Safari)

Einmalig: **Safari** → **Einstellungen** → **Erweitert** → Häkchen bei
**Funktionen für Web-Entwickler anzeigen**.

1. Seite öffnen (`http://localhost:5173`).
2. Web-Informationen öffnen: `Cmd + Option + I`
3. Oben auf **Netzwerk** klicken.
4. Mit `admin` / `geheim` anmelden.
5. In der Liste auf **login** klicken.
6. In der Antwort (**Vorschau**) steht: `{ "token": "eyJ..." }`

Der lange Text ab `eyJ` ist dein Token.

Beim Mitschicken siehst du ihn auch: ein Album löschen, die Anfrage anklicken,
**Header** → Anfrage-Header → `Authorization: Bearer eyJ...`

## Token finden: im Terminal

Token holen:

```bash
curl -d '{"username":"admin","password":"geheim"}' http://localhost:8080/login
```

Token verwenden (`DEIN_TOKEN` ersetzen), löscht Album 1:

```bash
curl -i -X DELETE -H "Authorization: Bearer DEIN_TOKEN" http://localhost:8080/albums/1
```

- `204`: hat geklappt
- `401`: Token fehlt, ist falsch oder abgelaufen
- `404`: Token passt, aber das Album gibt es nicht

## Token auf jwt.io prüfen

1. Backend stoppen (`Ctrl + C`).
2. Im Ordner `web-service-gin` mit eigenem Secret starten:

   ```bash
   JWT_SECRET="mein-geheimes-secret-fuer-die-schule-2026" go run .
   ```

3. Im Frontend neu anmelden (alte Tokens gelten nicht mehr).
4. Token kopieren (Safari → Netzwerk → **login** → Antwort, siehe oben).
   Ohne Anführungszeichen kopieren.
5. Auf https://jwt.io den Token einfügen.
6. Ins Feld **Secret** eintragen: `mein-geheimes-secret-fuer-die-schule-2026`

Ergebnis: **signature verified**. Falls es "base64 encoded" gibt, ausgeschaltet lassen.

### Probier aus

Ändere im Secret-Feld einen Buchstaben. Die Signatur ist dann ungültig.
Genau so merkt das Backend, ob ein Token gefälscht ist.

### Wichtig

Nur Test-Tokens und Test-Secrets auf Websites eingeben. Ein echtes Secret
niemals weitergeben und nicht in Git speichern.
