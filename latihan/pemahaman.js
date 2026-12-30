Kihongo.pemahaman = function ({ small, listen, panel, node, jp, choices, text, ui }) {
  function comprehension(r){
    const audio=ui.mode===0;
    if(audio){
      small(ui.main,r[0]+' · Dengarkan percakapan dua orang.');listen(ui.main,r[1],r[2]);
    }else{
      const card=panel(ui.main);node(card,'b',r[0]+' · '+r[1]);jp(card,r[2]);
    }
    choices(r.at(-3),r.at(-2).split(';'),r.at(-1),p=>{
      if(audio){jp(p,r[1]+'\n'+r[2]);small(p,r[3]+' · '+r[4])}
      text(p,r.at(-4));
    });
  }
  return comprehension;
};
