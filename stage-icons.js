/* Icons for the stage look: the inside of an <svg viewBox="0 0 24 24">, used as one-colour CSS masks.
   Solid, chamfered shapes with cut-outs. Muscles: the trained part is solid, the rest of the body is dim. */
window.StageIcons=(()=>{
  const p=d=>`<path fill-rule="evenodd" d="${d}"/>`;
  const flip=s=>`<g transform="matrix(-1 0 0 1 24 0)">${s}</g>`;
  const two=d=>p(d)+flip(p(d)); /* a left half and its mirror */
  const dim=s=>`<g opacity=".35">${s}</g>`;
  const HEAD='M10 0h4l1 2-1 3.5h-4L9 2z';
  const TRUNK='M9 6.5h6l3 2.5-1 7v8H7v-8L6 9z';
  const ARM='M5 8.5L2.5 10 1 15l.5 7H4l1.5-7z';
  const torso=dim(p(HEAD)+p(TRUNK)+two(ARM));
  const HIPS='M6 0h12l1 6H5z';
  return {
    camp:p('M10.5 3h3L23 21h-6.5L12 13l-4.5 8H1z'),
    hero:p('M10 1h4l3 2.5v5L14 11h-4L7 8.5v-5z')+p('M7 13h10l4 3 1 7H2l1-7z'),
    quests:p('M3 1h3v22H3z')+p('M8 2h14l-4 5.5 4 5.5H8z'),
    plan:p('M1 9h2V6h5v4.5h8V6h5v3h2v6h-2v3h-5v-4.5H8V18H3v-3H1z'),
    history:p('M2 14h5v8H2z')+p('M9.5 8h5v14h-5z')+p('M17 2h5v20h-5z'),
    shoulders:torso+two('M8.5 6.5L4 7 1 10v4l3.5 1L8 11z'),
    chest:torso+two('M11.2 8.5H7L5 10.5 5.5 15 8.5 17l2.7-1.5z'),
    back:torso+p('M12 5l4.5 3L12 11.5 7.5 8z')+two('M5.5 9.5l5.7 4V22L8 19l-2.5-4z'),
    core:torso+two('M7.5 8.5h3.7v4H7.5z')+two('M7.5 13.7h3.7v4H7.5z')+two('M8 18.9h3.2V24L8 22.5z'),
    /* a flexed arm, the peak on top */
    arms:dim(p('M2 2l3-2 4 1 .5 4L8 7l-.5 6H3L1.5 8z')+p('M3 14h6l13-2v9l-5 2-10-1-4.5-4z'))+p('M8 13l1-4 3.5-3.5 4.5.5L20 9.5 20.5 13l-5 3H10z'),
    /* an arm hanging down, the back of it bulging */
    triceps:dim(p('M5 0h7l4 3v4H3V3z')+p('M11 8.5h4.5l.5 5h2l3-3 3 2v4l-3 3-3-.5-6 3-5 .5-3-2 5-3.5z'))+p('M3 8.5h6.5l1 5-3.5 5L3 18l-2.5-5z'),
    /* a fist on a thick forearm */
    forearms:dim(p('M7 0h10l1.5 2H24v3h-5.5L17 7.5H7L5.5 5H0V2h5.5z'))+p('M8.5 9h7l4 6-1 5-3 4h-7l-3-4-1-5z'),
    legs:dim(p(HIPS)+two('M6 17h4.5L10 24H7z'))+two('M4.5 7h6.7v5L10 16H6l-2-4.5z'),
    glutes:dim(p('M7.5 0h9l1 5h-11z')+two('M5 15h6l-1 9H6z'))+two('M6.5 5.5L11.2 7v7L8 15.5 4 14l-.5-5z'),
    calves:dim(p('M8 0h8l-.5 5H8.5z')+p('M8.5 17.5h4l1 2.5 6 1.5V24H8z'))+p('M8.5 5.5h7L13 9.5l-.5 7.5h-4L4.5 12.5v-4z'),
    /* a kettlebell */
    other:p('M8 1h8l3 3-1 6 3 4v5l-4 4H7l-4-4v-5l3-4-1-6zM9 4l-1 1 .7 4h6.6L16 5l-1-1z'),
    dumbbell:`<g transform="rotate(-45 12 12)">${p('M0 9h2V5h5v5h10V5h5v4h2v6h-2v4h-5v-5H7v5H2v-4H0z')}</g>`,
    flame:p('M12 0l3 5 3-1 3 8-1 7-5 5H9l-5-5-1-6 4-7 2 3zM12 12l-4 5 1.5 4h5l1.5-4z'),
    star:p('M12 1l3.5 7 7.5 1-5.5 5.5L19 22.5 12 19l-7 3.5 1.5-8L1 9l7.5-1z'),
    crown:p('M1 5l6 5 5-8 5 8 6-5-2.5 12h-17z')+p('M3.5 19h17v3.5h-17z'),
    sword:p('M23 1l-1.5 6.5L11.5 17.5l-5-5L16.5 2.5z')+p('M4 12l8 8-2.5 2.5-3-3L4 22l-2-2 2.5-2.5-3-3z'),
    shield:p('M2.5 3L12 1l9.5 2v10L12 23l-9.5-10zM12 4.5v14.2l6.5-7V5.8z'),
    lock:p('M8 1h8l3 3v6h2v13H3V10h2V4zM9.2 4L8 5.2V10h8V5.2L14.8 4zM10.5 13.5v6h3v-6z'),
    loot:p('M5 3h14l3.5 7H15V8H9v2H1.5z')+p('M1.5 12H9v3.5h6V12h7.5v9.5h-21z')+p('M11 10h2v3.5h-2z'),
    medal:p('M4 0h6l2 4 2-4h6l-4 9H8z')+p('M9 10h6l4 4v5.5L15 24H9l-4-4.5V14zM12 12.5l-1.5 3H7.5l2.2 2.3L9 21l3-1.5 3 1.5-.7-3.2 2.2-2.3h-3z'),
    map:p('M1 5l6-3v17l-6 3z')+p('M9 2l6 3v17l-6-3z')+p('M17 5l6-3v17l-6 3z'),
    helm:p('M8 1h8l5 5v16h-6v-8h3v-3.5H6V14h3v8H3V6z')+p('M11 13h2v9h-2z'),
    body:p('M3 2h5l4 4 4-4h5l2 7-4 2v3H5v-3L1 9z')+p('M5 16h14v6H5z'),
    gloves:p('M6 1h10v5H6z')+p('M6 8h10l1 3 4-1 1 4-4 6-2 3H7l-3-4v-7z'),
    belt:p('M0 7h5v10H0z')+p('M19 7h5v10h-5z')+p('M7 5h10v14H7zM10 8.5v7h4v-7z'),
    boots:p('M5 1h10v5H5z')+p('M5 8h10v5l6 2 1 3.5H5z')+p('M5 20.5h17V23H5z'),
    cape:p('M7 0h10l1 4H6z')+p('M6.5 6h11L23 22l-4.5-2-3 4-3.5-3-3.5 3-3-4L1 22zM10.5 10l-2.5 8h2.5zM13.5 10v8H16z'),
    ring:p('M8.5 0h7L18 3l-6 5.5L6 3z')+p('M7.5 7.5L12 11l4.5-3.5L20 11v7l-5 5.5H9L4 18v-7zM9.5 12L7.5 14v3l2.5 3h4l2.5-3v-3l-2-2-2.5 2z'),
    eye:p('M0 12l7-7h10l7 7-7 7H7zM9.5 7L7 9.5v5L9.5 17h5l2.5-2.5v-5L14.5 7z')+p('M10.5 9.5h3l1 1v3l-1 1h-3l-1-1v-3z'),
    boulder:p('M6.5 4.5L13 2l-2.5 8L2 13z')+p('M15.5 2.5l5 4 2.5 8-10-4z')+p('M2 15.5l9-3 2 9.5H5z')+p('M13.5 13l9 4-3 5h-4z'),
    skull:p('M7 1h10l5 5v8l-4 3v6h-3v-3h-2v3h-2v-3H9v3H6v-6l-4-3V6zM6 9v4l2 1h2l1-2V9zM18 9h-5v3l1 2h2l2-1z'),
    door:p('M7 1h10l4 4v18h-3V6.5L15.5 4h-7L6 6.5V23H3V5z')+p('M9.5 6h5L16 7.5V23H8V7.5zM12 13v3h2v-3z'),
    anvil:p('M7 4h16v5l-6 3v3l3 3v3H5v-3l3-3v-3z')+p('M0 5h5v5.5z'),
    up:p('M12 1l11 12h-6v10H7V13H1z'),
    disk:p('M2 2h15l5 5v15H2zM6 4.5V9h9V4.5zM6 13v6.5h12V13z')
  };
})();
