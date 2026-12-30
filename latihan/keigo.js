Kihongo.keigo = function ({ small, jp, text, choices, kocokArray, formal, listen, ui }) {
  function polite(r){
    small(ui.main,r[0]+' · Pilih padanan sopan dengan makna yang sama.');
    jp(ui.main,r[1]);text(ui.main,r[3]);
    choices('Bagaimana versi sopannya?',[r[2],...kocokArray(formal.filter(a=>a!==r&&a[0]===r[0])).slice(0,2).map(a=>a[2])],r[4],p=>listen(p,r[1],r[2]));
  }
  return polite;
};
