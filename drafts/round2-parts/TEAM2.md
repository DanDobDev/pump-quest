# Round 2: the realistic hero of a gym game (iPhone web app)
The owner picked the "more realistic" style and says: "he needs lots of fine tuning", "the traps and shoulders [look wrong], and also the loot is sticking through the character, we need a polished final version to look so good". Aim: a professional, coherent, stylised-realistic game hero (like a high-end mobile game), one original man. Only style `real` matters now; do not spend time on anime/comic, but don't crash them.
Pictures to start from: /tmp/w/round1b.png (now), /tmp/w/round1.png (just before), /tmp/w/out0/sheet.png (what the owner complained about).

Rules
- Work ONLY in your folder /tmp/w/t2/<role>/ (a full copy; read README.md first). Edit only the files listed for your role; anything needed elsewhere goes in your final answer as an exact snippet. Never touch /home/user/pump-quest, /mnt/project-files or other folders. No git, no network, nothing downloaded. Original art only.
- Four helpers share 4 cores: one build at a time, two at most. Keep any command under a minute. Kill only processes you started.
- Build: `cd <folder>; export OUT=/tmp/w/t2/out-<role> NODE_PATH=$(npm root -g); mkdir -p $OUT; node build.js NAME real '{"s":0.8,"c":0.8,"b":0.8,"a":0.8,"q":0.8,"h":0.8,"g":0.8,"f":0.8}' '{gear}' '{look}' 1.5` (numbers need the leading 0; coarseness 1.5–1.7 quick, 1 for a final look).
- Picture: `(echo 'window.SHEET=[["NAME",{yaw:20}],["NAME",{flex:1,cy:88,span:80}]];'; cat sheet.js) > $OUT/p.js; node shoot.js $OUT/a.png 1720 1100 $OUT/p.js`, then Read the png. Four 430x550 tiles per row, at most 14 tiles. Options: yaw, cy, span (height in units shown; he is 107 tall), flex:1, cheer:1, skin, hair, beard, face 0-3, t (time). ALWAYS look at pictures, close up, and judge them harshly like an art director.
- Check growth 0, 0.4, 0.8 and 1, front, side, back. Things must improve without breaking other sizes.
- Stop when it is clearly professional or after about 8 look-and-fix loops. Final answer under 250 words: what changed (files), snippets for other files, what you checked, what is still weak. Be honest about anything not checked.
