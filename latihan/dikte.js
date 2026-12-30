Kihongo.dikte = function ({ small, listen, node, text, button, norm, jp, advance, ui }) {
  function dictate(r){
    small(ui.main,r[0]+' · Tulis dengan kanji atau kana. Tanda baca bebas.');
    listen(ui.main,r[1]);
    const input=node(ui.main,'input');input.placeholder='聞いた文を入力';input.lang='ja';
    const msg=text(ui.main,'');let tries=0;
    const check=button(ui.main,'Periksa',()=>{
      if(!norm(input.value)||input.disabled)return;
      const ok=[r[1],r[2]].some(a=>norm(a)===norm(input.value));
      msg.className=ok?'ok':'err';
      if(!ok&&++tries<3){msg.textContent=tries+'/3 · Coba putar lebih lambat.';return}
      input.disabled=check.disabled=true;msg.textContent=ok?'Benar!':'Coba perhatikan bagian yang berbeda.';
      jp(ui.main,r[1]);text(ui.main,r[2]);text(ui.main,'Konteks dialog · '+r[3]);button(ui.main,'Lanjut →',()=>advance(ok),'primary');
    },'primary');
    input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')check.click()};
  }
  return dictate;
};
