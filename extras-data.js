/* Pump Quest: words for the optional extras (fishing, rest-day visitors, forks in the road).
   Ids are saved on the player's phone, so they must stay fixed. Add new entries at the END of a list only. */
(function(root){
'use strict';
const FISH=[
  {id:'boot',name:'Left Boot',rarity:'common',text:'Size nine. Put up no fight at all.'},
  {id:'weed',name:'Pond Weed',rarity:'common',text:'A salad, if you are feeling brave.'},
  {id:'tin',name:'Empty Tin',rarity:'common',text:'The label says fish. So close.'},
  {id:'minnow',name:'Minor Minnow',rarity:'common',text:'Has asked to be described as "compact".'},
  {id:'duck',name:'Rubber Duck',rarity:'common',text:'Squeaks when questioned. Reveals nothing.'},
  {id:'goggles',name:'Lost Goggles',rarity:'common',text:'Still foggy. They have seen very little.'},
  {id:'twig',name:'Fighting Twig',rarity:'common',text:'Ten minutes to land it. Tell people it was a pike.'},
  {id:'carp',name:'Grumbling Carp',rarity:'common',text:'Finds fault with the bait, the pond and the weather.'},
  {id:'bottle',name:'Message in a Bottle',rarity:'uncommon',text:'It reads: "Please stop throwing bottles in here."'},
  {id:'umbrella',name:'Drowned Umbrella',rarity:'uncommon',text:'It had one job, then met a pond.'},
  {id:'crab',name:'Flexing Crab',rarity:'uncommon',text:'Always mid-pose. Goes sideways through doors.',skill:'arms',level:8},
  {id:'padlock',name:'Sunken Padlock',rarity:'uncommon',text:'Locked to nothing. Guards it well.'},
  {id:'trout',name:'Trout of Some Standing',rarity:'uncommon',text:'Sits on several underwater committees.'},
  {id:'eel',name:'Unhelpful Eel',rarity:'uncommon',text:'Every time you find the end, there is more eel.',skill:'back',level:12},
  {id:'anchor',name:'Somebody\'s Anchor',rarity:'rare',text:'Out on the pond, a small boat is now leaving.',skill:'shoulders',level:15},
  {id:'pike',name:'Pike of Poor Temper',rarity:'rare',text:'Woke up like this. In 1987.',skill:'chest',level:20},
  {id:'dumbfish',name:'Dumbbell Fish',rarity:'rare',text:'Heavy at both ends. Usually found in pairs.'},
  {id:'ghostfish',name:'Ghostfish',rarity:'rare',text:'The hook went straight through. It came along anyway.'},
  {id:'crownfish',name:'His Majesty the Crownfish',rarity:'legendary',text:'King of the pond. Taxes are paid in crumbs.'},
  {id:'whale',name:'Very Small Whale',rarity:'legendary',text:'Fits in a bucket. Do not mention the bucket.',skill:'back',level:30}
];
const VISITORS=[
  {id:'hermit',name:'The Hermit',parts:[
    'The Hermit sits down by your fire. "I live alone on a hill, for the silence," comes the whisper. "Forty years of it. Lovely stuff." The Hermit then talks without a break until midnight.',
    'The Hermit is back, looking troubled. Someone has moved in on the next hill along. "Another hermit," comes the hiss. "Also there for the silence. I can hear them being quiet from my kitchen."',
    'The Hermit arrives beaming. The feud with the hermit next door is over. They have founded a Hermits\' Society, and it meets every Tuesday. "Nobody turns up, of course. Best club I\'ve ever been in."'],
    keep:{id:'v-hermit',name:'The Hermit\'s Only Mug',text:'The Hermit never needed a second one. Now there isn\'t a first.',icon:'mug'}},
  {id:'knight',name:'The Retired Knight',parts:[
    'The Retired Knight lowers into a chair, armour creaking. "Thirty years I hunted one dragon," says the old soldier. "Never caught it. Always resting, it was. I called that lazy. I was very tired when I said it."',
    'The Retired Knight visits again and admits to missing that old dragon, the one never caught in thirty years. "I\'ve written it a letter. Just a friendly one. I\'ve asked how it stays so fresh."',
    'The Retired Knight waves a scorched envelope. The dragon wrote back! Its secret is a day off between battles. They now share an allotment. The knight digs, the dragon naps, and the baked potatoes grow ready-made.'],
    keep:{id:'v-knight',name:'Retirement Bell',text:'A gift from the Round Table. They had wanted a clock.',icon:'bell'}},
  {id:'baker',name:'The Baker',parts:[
    'The Baker drops by, dusted in flour and despair. "My loaves come out flat as slates," comes the sigh. "I knead them all day and all night. I never leave them alone for a minute. What more can I do?"',
    'The Baker returns, still plagued by flat loaves. Shouting at the dough has not helped. Nor did a motivational poster. The Baker eats a slate-shaped roll by your fire, nods off, and forgets a whole batch at home.',
    'The Baker bursts in with an enormous loaf. The forgotten dough had risen beautifully! "It wasn\'t lazy," says the Baker. "It was resting!" The loaf is now too big for the door, so you both live here until it is eaten.'],
    keep:{id:'v-baker',name:'Spoon of Leaving It Alone',text:'For not stirring things. Works best in a drawer.',icon:'spoon'}},
  {id:'bard',name:'The Bard',parts:[
    'The Bard tunes a lute by your fire and offers to write a ballad of your deeds. "What rhymes with dumbbell?" You think about it together for an hour. The Bard writes down "crumb smell" and goes home.',
    'The Bard is back with your ballad, now ninety verses long. Sixty of them concern a door you once held open. "It needs a quiet bit," the Bard decides. "All noise and no pause, and nobody can hear the tune."',
    'The Bard performs your finished ballad at last. It is one long, restful silence, followed by a bow. The whole village wept and asked for it again. Sadly, a man in the next town claims he wrote it first.'],
    keep:{id:'v-bard',name:'Quill of Ninety Verses',text:'Worn to a stub. Still owes you a chorus.',icon:'feather'}},
  {id:'merchant',name:'The Merchant',parts:[
    'The Merchant opens a coat lined with trinkets. "Genuine invisible rope," comes the pitch, holding up nothing. "Very strong. Very rare." You decline. The Merchant ties the coat shut with it, and the coat stays shut.',
    'The Merchant is back and in a state. The entire stock of invisible rope has gone missing. "I put it down somewhere," comes the wail. You both search the floor for an hour. You find a button, and one of you trips.',
    'The Merchant has found the invisible rope and made a hammock of it. Customers queue all day to see someone lie on thin air. "I\'ve never earned so much," says the Merchant, eyes shut, "by doing so little."'],
    keep:{id:'v-merchant',name:'Coin With Two Tails',text:'Useless for bets. Excellent for a short fox.',icon:'coin'}},
  {id:'witch',name:'The Friendly Witch',parts:[
    'The Friendly Witch parks a broom by your door and stirs a pot over your fire. "A potion of great power," she says. "It takes three visits to brew." You ask what is in it. She says, "Mostly waiting."',
    'The Friendly Witch checks on the potion she is brewing at your fire. She adds a carrot. Then an onion. Then some barley. "Ancient and terrible herbs," she explains, and asks if you own any nice bread.',
    'The Friendly Witch lifts the lid. Her potion of great power is ready, and it is soup. You say so. "Of course it\'s soup," she says. "The spell was getting you to sit down three times." The frog asks for seconds.'],
    keep:{id:'v-witch',name:'Flask of Suspicious Soup',text:'Glows faintly. That will be the carrots.',icon:'flask'}},
  {id:'giant',name:'The Small Giant',parts:[
    'The Small Giant ducks in, though the door is tall enough. "Force of habit," comes the rumble. "I\'m small for a giant." Six foot two, it turns out. At home, the family keeps leaving things on a low shelf, the size of a barn.',
    'The Small Giant is upset. The other giants are holding a boulder-throwing day, and the smallest giant in the family has only ever thrown a pebble. You step outside to see this pebble. It is parked on your shed.',
    'The Small Giant is back from the giants\' boulder day, grinning. The big ones all threw at once and lost their boulders in the clouds. The pebble won. It has a rosette. The boulders are due down on Thursday.'],
    keep:{id:'v-giant',name:'The Winning Pebble',text:'Champion of its class. Kindly returned your shed.',icon:'stone'}},
  {id:'ghost',name:'The Ghost',parts:[
    'The Ghost drifts through your wall and apologises to it. "I am doomed to walk this land," comes the moan, "until I remember what I came in for." You suggest going back to the last room. That was in 1642.',
    'The Ghost is back, still trying to remember what it came in for, all those centuries ago. "It was small. It was important." You go through the list together. Not the candle. Not the cat. The cat looks relieved.',
    'The Ghost remembers at last! After nearly four centuries of wandering, it came in for a nice sit down. It takes your best chair, sighs and is finally at peace. It is also still in the chair. You have bought another.'],
    keep:{id:'v-ghost',name:'Key to a Missing House',text:'The house has gone. The door is doing fine.',icon:'key'}}
];
const FORKS=[
  {id:'f1',line:'A signpost points both ways and has clearly given up.',roads:[
    {name:'Whispering Wood',line:'Shady and quiet, apart from the gossip.',terrain:'forest',
      tale:'The trees whispered about you the whole way. You whispered back about their bark. By the far side you had made four friends and one enemy, a birch.',
      keep:{id:'r-1a',name:'Feather of Hearsay',text:'A little bird told you. Then it moulted.',icon:'feather'}},
    {name:'Puffin Tor',line:'Steep and windy, with a view worth it.',terrain:'hill',
      tale:'You climbed to the top and found no puffins. A sign explained that Puffin was the name of the man who owned it. He waved. He did look a bit like one.',
      keep:{id:'r-1b',name:'Summit Stone',text:'The very top of the hill. It is now slightly shorter.',icon:'stone'}}]},
  {id:'f2',line:'One path squelches. The other has bunting.',roads:[
    {name:'Gurgle Bog',line:'Damp and strange, but full of secrets.',terrain:'bog',
      tale:'The bog gurgled a riddle at you. You gurgled an answer. It went quiet, then let you pass on a row of dry stones. You still do not know what you said.',
      keep:{id:'r-2a',name:'Bottled Gurgle',text:'Pull the cork at parties, or to end them.',icon:'flask'}},
    {name:'Market Wobbling',line:'Dry and cheerful, but full of salesmen.',terrain:'town',
      tale:'You reached the town on market day. Every stall sold turnips except one, which sold directions to better markets. You bought a map. It led to a turnip.',
      keep:{id:'r-2b',name:'Turnip Penny',text:'Legal tender in one town, on one day, for one thing.',icon:'coin'}}]},
  {id:'f3',line:'A cold draught on the left. A gentle splashing on the right.',roads:[
    {name:'Echo Hollow',line:'Dark, but at least you get a reply.',terrain:'cave',
      tale:'You shouted hello into the dark. The echo said it was busy. You waited politely, and at last it showed you the way out and asked you to shut the door.',
      keep:{id:'r-3a',name:'Key of the Hollow',text:'Turns with a click, click, click.',icon:'key'}},
    {name:'The River Dawdle',line:'Bright and slow. You may be late.',terrain:'river',
      tale:'You took a raft down the Dawdle. A snail on the bank overtook you, then stopped for lunch, then overtook you again. You arrived very well rested.',
      keep:{id:'r-3b',name:'Raft Captain\'s Cup',text:'Second prize. The snail has the other one.',icon:'cup'}}]},
  {id:'f4',line:'You can smell mushrooms one way and fresh paint the other.',roads:[
    {name:'Toadstool Thicket',line:'Free supper, if you ask the toads.',terrain:'forest',
      tale:'The toads were holding a dinner party and were one guest short. You sat on the smallest stool. The soup was excellent, and nobody mentioned the flies.',
      keep:{id:'r-4a',name:'Toad\'s Best Spoon',text:'Only brought out for guests and large flies.',icon:'spoon'}},
    {name:'Little Fussing',line:'Tidy streets. Please wipe your feet.',terrain:'town',
      tale:'Little Fussing had won Tidiest Village nine years running. You dropped a crumb and a bell rang. The whole village came out to watch you pick it up.',
      keep:{id:'r-4b',name:'The Crumb Bell',text:'Rings when a biscuit is eaten carelessly.',icon:'bell'}}]},
  {id:'f5',line:'The road goes over the hill or straight through it.',roads:[
    {name:'Over Goat Hill',line:'Fresh air and strong opinions from goats.',terrain:'hill',
      tale:'A goat stood in the path and demanded a toll. You had no money, so it took your sandwich and gave you change. It was a very well run hill.',
      keep:{id:'r-5a',name:'Senior Goat\'s Bell',text:'Comes with a small pension and grazing rights.',icon:'bell'}},
    {name:'Under Goat Hill',line:'No goats, no wind, no light either.',terrain:'cave',
      tale:'You felt your way along the tunnel and shook hands with something in the dark. It had a lovely firm grip. You both agreed to leave it at that.',
      keep:{id:'r-5b',name:'Glow Stone',text:'Bright enough to see that it is a stone.',icon:'stone'}}]},
  {id:'f6',line:'The water splits in two. Half of it seems unsure.',roads:[
    {name:'Swan Reach',line:'Pretty and open, under strict swan rule.',terrain:'river',
      tale:'The swans stopped your boat to check your papers. You showed them a shopping list. They read it slowly, removed the bread, and let you through.',
      keep:{id:'r-6a',name:'Swan Permit',text:'One feather, stamped. Valid until a swan says so.',icon:'feather'}},
    {name:'Lost Welly Marsh',line:'Ugly and sticky, with treasure in it.',terrain:'bog',
      tale:'You went in with two wellies and came out with five. None of them matched. In the last one you found a rusty key and a frog who said it was his.',
      keep:{id:'r-6b',name:'The Frog\'s Spare Key',text:'He only asks that you water the plants.',icon:'key'}}]},
  {id:'f7',line:'Chimney smoke on one side, sheep on the other.',roads:[
    {name:'Upper Kettling',line:'Hot tea, slow service, warm chairs.',terrain:'town',
      tale:'The tea room had one rule, which was to finish your pot. The pot was the size of a pony. You were there until Wednesday and made some lovely friends.',
      keep:{id:'r-7a',name:'Bottomless Teacup',text:'Holds any amount of tea. Leaks all of it.',icon:'mug'}},
    {name:'Sheepish Down',line:'Fast and open, if the sheep allow it.',terrain:'hill',
      tale:'You counted the sheep to pass the time and woke up three hours later. They had put a blanket on you. It was wool, and one of them looked chilly.',
      keep:{id:'r-7b',name:'Shepherd\'s Shilling',text:'Payment for counting. You got as far as six.',icon:'coin'}}]},
  {id:'f8',line:'A hole in the ground, or a gap in the trees.',roads:[
    {name:'The Bubbling Deep',line:'Warm and steamy, with an odd smell.',terrain:'cave',
      tale:'You found a hot spring with a troll already in it. He budged up. You talked about drains for an hour, and he was right about nearly all of them.',
      keep:{id:'r-8a',name:'Troll\'s Bath Salts',text:'Mostly gravel. Surprisingly fragrant gravel.',icon:'flask'}},
    {name:'Picnic Pines',line:'Cool and leafy, with crumbs to follow.',terrain:'forest',
      tale:'You followed a trail of crumbs to a bear with a hole in his basket. He had been wondering where lunch kept going. You shared what was left of it.',
      keep:{id:'r-8b',name:'Bear\'s Picnic Cup',text:'Has a bite out of the rim. He got excited.',icon:'mug'}}]},
  {id:'f9',line:'A sign says "NOT THIS WAY". It is pointing at itself.',roads:[
    {name:'Porridge Fen',line:'Flat and easy, but it is breakfast.',terrain:'bog',
      tale:'The fen looked like porridge and, to your surprise, it was. You ate a path straight across. The locals were delighted. They had been stuck since March.',
      keep:{id:'r-9a',name:'Pathfinder\'s Spoon',text:'Part cutlery, part shovel, all breakfast.',icon:'spoon'}},
    {name:'Kite Ridge',line:'A hard climb, but you might fly.',terrain:'hill',
      tale:'The wind on the ridge was so strong that your hat went first and you followed at a jog. You caught it in the next valley, on the head of a surprised owl.',
      keep:{id:'r-9b',name:'Owl\'s Apology',text:'One feather and a note. The hat did suit it.',icon:'feather'}}]},
  {id:'f10',line:'You hear a ferry horn one way and a town crier the other.',roads:[
    {name:'Ferryman\'s Bend',line:'Sit back and pay the ferryman.',terrain:'river',
      tale:'The ferryman charged one coin to cross. Halfway over, he admitted it was his first day. You rowed, he took notes, and at the far side he paid you.',
      keep:{id:'r-10a',name:'The Ferryman\'s Fare',text:'Your own coin back, slightly damp.',icon:'coin'}},
    {name:'Much Shouting',line:'Walk free, but bring earplugs.',terrain:'town',
      tale:'The town crier had lost his voice, so you did the noon news for him. It was one item, about a missing key. You were standing on it. Huge applause.',
      keep:{id:'r-10b',name:'Key to the Town',text:'An honour. It also opens the bin store.',icon:'key'}}]},
  {id:'f11',line:'Fireflies drift left. Something goes "bloop" on the right.',roads:[
    {name:'Lantern Wood',line:'Well lit, by staff who take breaks.',terrain:'forest',
      tale:'The fireflies lit your path until ten, then a tiny bell rang and they all clocked off. You sat in the dark with them and heard about their union.',
      keep:{id:'r-11a',name:'Firefly Shift Bell',text:'Rings for tea. The light goes out at once.',icon:'bell'}},
    {name:'The Great Bloop',line:'Soggy and mysterious. Something is blooping.',terrain:'bog',
      tale:'You crept towards the bloop for an hour. It was an old man dropping stones in a puddle. "Go on, then," he said, and gave you one. It was a very good bloop.',
      keep:{id:'r-11b',name:'Unblooped Stone',text:'Full of promise. Save it for a good puddle.',icon:'stone'}}]},
  {id:'f12',line:'The last fork for miles. Somebody has left a knife beside it.',roads:[
    {name:'Moonlit Weir',line:'Loud and sparkling, with a night swim.',terrain:'river',
      tale:'An otter was bottling moonlight at the weir and needed someone to hold the funnel. You held it until dawn. Neither of you spilled any, and both of you glowed.',
      keep:{id:'r-12a',name:'Bottled Moonlight',text:'Best before sunrise. Keep away from wolves.',icon:'flask'}},
    {name:'The Dragon\'s Pantry',line:'Hushed and golden, with a snoring owner.',terrain:'cave',
      tale:'You tiptoed past a sleeping dragon and its hoard, which was entirely spoons. It opened one eye and asked if you had brought pudding. You had. It was a fine evening.',
      keep:{id:'r-12b',name:'Spoon From the Hoard',text:'The dragon counts them nightly. This was a gift.',icon:'spoon'}}]}
];
const D={FISH,VISITORS,FORKS};
if(typeof module!=='undefined'&&module.exports)module.exports=D;
else root.PQExtrasData=D;
})(typeof window!=='undefined'?window:globalThis);
