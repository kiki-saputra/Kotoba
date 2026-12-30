/* Animasi keluar untuk panel/sheet/layar yang disembunyikan lewat properti hidden */
(function(){
  var asli=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'hidden');
  if(!asli||!asli.get||!asli.set)return;
  function mati(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
  function pasang(id,lama){
    var n=document.getElementById(id);if(!n)return;
    Object.defineProperty(n,'hidden',{configurable:true,
      get:function(){return n._tutup?true:asli.get.call(n)},
      set:function(v){
        if(v){
          if(n._tutup||asli.get.call(n))return;
          if(mati()){asli.set.call(n,true);return}
          n._tutup=true;n.classList.add('menutup');
          n._ht=setTimeout(function(){n._tutup=false;n.classList.remove('menutup');asli.set.call(n,true)},lama);
        }else{
          clearTimeout(n._ht);n._tutup=false;n.classList.remove('menutup');asli.set.call(n,false);
        }
      }});
  }
  ['gb','kj-modal-bentuk','panel-atur','hondana-panel','konj','kt','tl'].forEach(function(id){pasang(id,260)});
})();
