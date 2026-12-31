# The modern hero (drafts, not in the app)

An original character for the "modern" look. One body is sculpted from soft shapes, turned into a mesh, and drawn with WebGL in one of three styles: `anime` (the working choice), `real` and `comic`.

| File | What it holds |
|---|---|
| `frame.js` | Sizes, proportions and joints everything shares |
| `torso.js` `arm.js` `leg.js` | The body, muscle by muscle |
| `head.js` `face.glsl` | The skull, and what is painted on the face |
| `hair.js` | Hairstyles |
| `gear.js` | Shorts and loot |
| `body.js` | Puts the parts together |
| `sculpt.js` `build.js` | Shapes to mesh, and saving the mesh |
| `view.html` `common.glsl` `light*.glsl` `end.glsl` | Drawing and the styles |
| `shoot.js` `sheet.js` | Screenshots |

Try it:

```
export OUT=/tmp/hero NODE_PATH=$(npm root -g); mkdir -p $OUT
node build.js anime anime '{"s":0.8,"c":0.8,"b":0.8,"a":0.8,"q":0.8,"h":0.8,"g":0.8,"f":0.8}' '{"belt":1}' '{"turn":0.22}'
node shoot.js $OUT/sheet.png 1720 1740 sheet.js     # needs real, anime and comic built
```

Growth `z`: s shoulders, c chest, b back, a arms, q quads, h hamstrings, g glutes, f calves, each 0 (day 1) to 1 (size 10).

## Rules
- **He must look like a professional game character** at phone size (about 160 x 420 points) and close up.
- Original art only: no copying of any existing character, game or show, and no downloaded models or pictures.
- Every muscle grows by itself, smoothly from 0 to 1, and never looks broken when one is 1 and the rest are 0. Skipped legs must be obvious.
- He is a friendly, confident adult who trains. Not angry, not sexualised; shorts always on.
- All three styles share the body, so check a body change in each. Anime comes first.
- Plain JavaScript and WebGL2, no libraries, no build step: it will run inside a free iPhone web app.
