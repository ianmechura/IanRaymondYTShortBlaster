# Cut list format

A JSON list, up to 40 cuts, each 60 seconds or less. Times are seconds in the source video. Output is 1080x1920 at 30 fps.

| Key | Meaning |
|---|---|
| `title` | Name shown in the queue. Required. |
| `start`, `end` | Required. |
| `mirror`, `bw` | true or false |
| `zoom` | 1 is full frame; 1.4 is a close-up |
| `x`, `y` | Point to center on, 0 to 1. Default 0.5. |
| `push` | Slow zoom added over the clip, for example 0.15 |
| `contrast`, `bright`, `sat` | 1 is unchanged |
| `name` | Text at the top, for example "Ian Raymond" |
| `lines` | Captions as `[[time, "text"], ...]`. Empty text clears the caption. |
| `style` | `white`, `yellow`, `block`, `big` or `plain` |
| `capY` | Caption height, 0 is top and 1 is bottom. Default 0.64. |

Use sources without burned-in text, because `mirror` flips it.

```json
[{ "title": "Suck So Much - close-up", "start": 0.4, "end": 5.1, "zoom": 1.4, "bw": true, "name": "Ian Raymond",
   "lines": [[0.6, "Why does everything"], [2.9, "have to suck so much?"]] }]
```
