/* Extra features plug in here, each from its own file, so none of them can break the logger.

   PQ.add({
     id: 'charts',                       // short and unique; also the name of its saved data
     slots: {camp(ctx){return html}},    // extra HTML for a screen. Slots: camp, hero, heroEnd, quests, road (inside the road card on Quests), plan, log, done,
                                        // logRow(ctx, workout) above each workout in the log, logItem(ctx, workout) inside an opened one,
                                        // village(ctx) on the village page, lootItem(ctx, item) under a tapped loot item, rest(ctx) under the open exercise while logging,
                                        // scene inside the camp picture, tale(ctx, workout) on the finish screen, timer(ctx) a strip in the workout header
                                        // planTop above the exercise list, start under the Start button, hint(ctx, exercise) above the sets of the open exercise
     finished(ctx, workout){},           // just after a workout is saved
     edited(ctx, exercise){},            // an exercise's name, muscle, weight meaning or step was changed
     replace: {history(ctx){...}},       // take over a tab's content; return null to leave it as it is
     pages: {main(ctx, arg){...}},       // a full screen of its own with a back button: data-a="page" data-p="charts.main" data-arg="..."
     acts: {pick(data, ctx){...}},       // taps: data-a="charts.pick", other data- values arrive in `data`
     mount(root, ctx){...},              // after every redraw, for canvases. May return a function that tidies up before the next one
     foe(ctx, foe){return {name, line, recolour}}, // change how this week's foe is shown. Runs on every redraw, so keep it quick
     heroOptions(ctx){return {gear, look}}, // extra options for Hero.mount
     clean(saved){return tidy},          // tidy its saved data. It may come from a damaged backup, so trust nothing
     since(before, now, at){return kept} // optional: undoing a restore made at `at` brings back `before`; add what was gained since
   })

   ctx: db (read only), view, store (its saved data, {} at first), save(newStore), render(), go(view), page('charts.main', arg),
        toast(text), sheet(html, onTap), closeSheet(), ask(title, text, yes, fn), slot(name, extra) to show what other parts put in a slot, esc, icon(name), meter(n, of, {text}), MUSCLES
   Every call is guarded: if a part throws, it is skipped and the app carries on. The rest slot is for one small optional button:
   nothing may add a tap to logging, cover the current set by itself, or run mount() there. */
'use strict';
window.PQ={parts:[],add(p){if(p&&/^[a-z]+$/.test(p.id)&&!this.parts.some(x=>x.id===p.id))this.parts.push(p)}};
