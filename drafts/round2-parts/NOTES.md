# Round 2, stopped 31 Dec, not merged yet
Each folder holds only the files that helper changed, against ../modern-hero (commit af7bd51). TEAM2.md is the brief.

Done: body, pose and head finished. Loot was cut off by the usage limit part way: its files are unfinished and unchecked.

Merge order (nothing here has been tested together)
1. body/: torso, arm, leg, frame.
2. head/: head, hair, face, common, light-real, light. Also its edits in body.js (`strand:`), make.js (`b.strand`) and view.html (`key`/`wkey`, `cut` uniform).
3. pose/: rig.js, view.html (`ATT` list and buffer loop, for `a_g`), and one line in body.js `d()` after `:Math.min(core,am)`. Merge view.html and body.js by hand with head's.
   Body's requests for the old rig.js (try if still needed): `own` is 0 for material 1; less arm spread (`F.b*.03+F.s*.01+F.a*.015`).
4. loot/: gear.js, make.js and any rig.js change. In weights(): keep loot's `wear()` and pose's `HD`/finger block, `peak`, `G`, `de`; rename pose's `own` to loot's `near`, drop pose's `m===7` cases, use `aw=near*(1-chest)*ss(-wd,wd,cr-.2)`.

Still weak: small ragged dark edges in the armpit; small bump on top of the shoulder with arms up; thin bright line on the spine; growth 0.8 and 1 look close; blond hair looks painted; held items may need a tighter fist.

Next: merge, finish loot fit and the automatic poke-through check (every item, small/middle/full, all sides, each pose), fresh critics against the last round, then pictures to the owner before anything goes in the app.
