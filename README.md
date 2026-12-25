# Školní rychlík

A small practice game in Czech for 2nd and 5th graders: maths, Czech and English.
Ten questions make one train ride, and every finished ride adds a carriage.
It is a static page with no accounts and no tracking, and it works offline once opened.

- Game: https://salascz.github.io/skolni-rychlik/
- Straight to a grade: [2nd](https://salascz.github.io/skolni-rychlik/#druha), [5th](https://salascz.github.io/skolni-rychlik/#pata)
- Overview for parents: [#rodice](https://salascz.github.io/skolni-rychlik/#rodice)

## Use it on the iPhone

1. Open the game in Safari, then Share, Add to Home Screen.
2. Open it once from the new icon while online. When the start page says
   "Hra je uložená v telefonu", it works without a connection.

Progress is stored only on that phone. The overview for parents has a backup code
that moves it to another phone, or from the browser to the home screen icon.

## Development

```
just serve   # http://localhost:8000, add ?sw to test offline mode
just stamp   # before every push: marks the release so phones download it
just test    # checks questions, recordings and the list of offline files
```

| File | What it is |
| --- | --- |
| `index.html` | The whole game: questions in `#data`, logic in `#game` |
| `sw.js` | Saves the game to the phone |
| `hlas-en.json`, `hlas-cs.json` | Recordings, MP3 in base64 |
| `icons/icon.svg` | Source of the PNG icons |
| `tools/` | Release stamp and the script behind the Czech recordings |

## Credits

- English voice: [Piper](https://github.com/rhasspy/piper), en_GB cori, CC BY 4.0
- Czech voice: Supertonic 3, voice F2, OpenRAIL-M
- Fonts: Nunito and Baloo 2, SIL Open Font License (texts in `fonts/`)
