import * as THREE from 'three';

const $ = id => document.getElementById(id);
const yollar = {
  oyna: 'M6 3 21 12 6 21Z',
  harita:'M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
  grup:'M2 20V18A6 5 0 0 1 14 18V20ZM12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7ZM16 4a3.5 3.5 0 0 1 0 7M17 14q5 1 5 6h-4',
  hedef:'M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7M12 12 21 3M17 7V3L20 1V4H23L21 7Z',
  mont:'M9 3H15L16 5 20 7 23 18 19 19 16 11V22H8V11L5 19 1 18 4 7 8 5ZM8 5 12 8 16 5M12 8V22',
  yer:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10Z',
  ayar:'M10 2H14L15 5 17 6 20 5 22 9 20 11V13L22 15 20 19 17 18 15 19 14 22H10L9 19 7 18 4 19 2 15 4 13V11L2 9 4 5 7 6 9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12Z',
  yardim:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM9 9A3 3 0 1 1 14 11Q12 12 12 14M12 17V17.3',
  nota:'M9 17V5L21 2V14M9 17A3.5 3 0 1 1 2 17A3.5 3 0 1 1 9 17ZM21 14A3.5 3 0 1 1 14 14A3.5 3 0 1 1 21 14ZM9 9 21 6'
};
export const renkler = [
  ['Mont',['174e96','145a55','903934','e49528','555366','c6c1ad']],
  ['Atkı',['d7301f','e89c27','315eae','19796b','e1ddcf','412248']],
  ['Çanta',['d9791a','445833','8a363d','333e50','387995','baa285']],
  ['Saç',['211b18','653f2b','995239','c29460','73747b','bcbabb']]
];

// Kapak yalnız menünün kendi sahnesinde, oyun kamerasından bağımsız çizilir.
const kapak = new THREE.TextureLoader().load('zirve.jpeg');
function manzara(sahne) {
  const oran={value:1}, botlar={value:new THREE.Vector4()}, duzen={value:0};
  const fon=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{resim:{value:kapak},oran,botlar,duzen},
    vertexShader:`varying vec2 ek;
      void main(){ek=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`varying vec2 ek;
      uniform sampler2D resim;
      uniform float oran,duzen;
      uniform vec4 botlar;
      float golge(vec2 p,vec2 boy){
        vec2 q=p*vec2(oran,1.)/boy;
        return exp(-dot(q,q));
      }
      void main(){
        // Yazı ve tırmanıcıyı aynı oranda tut. Ekran farkını gökyüzü ve sağ yamaç karşılar.
        float en=clamp(1.778/oran,.73,1.105)-duzen*.052;
        float boy=clamp(en*oran/1.778,.76,1.);
        if(boy>.96)boy=1.;
        float kirp=.5*max(en+.115*duzen-.986,0.)+.020*duzen;
        float kenar=.49*en-kirp;
        float pay=duzen*smoothstep(kenar-.008,kenar+.073,ek.x)*(1.-smoothstep(.085,.37,ek.y));
        float y=(ek.y-.22*(1.-boy)-pay*.034)/boy;
        float cikinti=mix(.669,.64,duzen);
        float sag=mix(cikinti,mix(kenar,1.,.19),smoothstep(.08,.49,y));
        float x=ek.x<kenar?(ek.x+kirp)/en:ek.x<sag?
          .49+.095*(ek.x-kenar)/(sag-kenar):.585+.415*(ek.x-sag)/(1.-sag);
        vec3 c=texture2D(resim,vec2(x,y)).rgb;
        // Dar ekranlarda kayanın ve yazının ölçüsü sabit kalır. Kalan alanı sisle birleştir.
        float sis=smoothstep(0.,.04,1.-boy);
        float dag=1.-smoothstep(.93-.4*(1.-boy),1.,y);
        c=mix(vec3(.038,.083,.14),c,mix(1.,dag,sis)*smoothstep(-.01,.055,y));
        vec2 sol=ek-botlar.xy, sagBot=ek-botlar.zw;
        float iz=golge(sol,vec2(.054,.010))+golge(sagBot,vec2(.054,.010));
        float yay=golge((sol+sagBot)*.5-vec2(.022,.004),vec2(.18,.026));
        c*=1.-.57*min(1.,iz)-.35*yay;
        gl_FragColor=vec4(c,1.);
      }`
  }));
  fon.frustumCulled=false;fon.renderOrder=-10;sahne.add(fon);
  const v=new THREE.Vector3();
  return (kamera,ayak,giy)=>{
    oran.value=kamera.aspect;duzen.value=giy?1:0;
    kamera.updateMatrixWorld();
    ayak.forEach((p,i)=>{
      v.copy(p).project(kamera);
      botlar.value.setComponent(i*2,.5+.5*v.x);
      botlar.value.setComponent(i*2+1,.5+.5*v.y);
    });
  };
}

// Az sayıda kar tanesi ve lambanın çevresinde yumuşak ışık. Oyun sahnesine eklenmez.
function esinti(sahne) {
  const saat={value:0},boy={value:0},parla={value:0};
  const nokta=new THREE.BufferGeometry(), p=new Float32Array(3*115);
  for(let i=0;i<p.length;i++)p[i]=Math.random();
  nokta.setAttribute('position',new THREE.BufferAttribute(p,3));
  const kar=new THREE.Points(nokta,new THREE.ShaderMaterial({
    uniforms:{saat,boy},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`uniform float saat,boy;
      varying float guc;
      void main(){
        float z=position.z;
        vec2 uv=fract(position.xy+vec2(-.084,-.095)*saat*(.24+.8*z));
        guc=(.20+.4*z)*(1.-smoothstep(.56,.70,uv.x))*smoothstep(.02,.18,uv.y);
        gl_Position=vec4(uv*2.-1.,0.,1.);
        gl_PointSize=max(2.,boy*(.002+.007*z*z));
      }`,
    fragmentShader:`varying float guc;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float d=length(vec2(q.x+q.y,.42*(q.x-q.y)));
        gl_FragColor=vec4(.84,.94,1.,guc*(1.-smoothstep(.04,.29,d)));
      }`
  }));
  kar.frustumCulled=false;sahne.add(kar);
  const isik=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),new THREE.ShaderMaterial({
    uniforms:{parla},transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 v;
      void main(){v=uv-.5;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
      c.xy+=position.xy;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`uniform float parla;varying vec2 v;
      void main(){float d=length(v);
      gl_FragColor=vec4(1.,.77,.39,parla*(.6*exp(-18.*d)+.17*exp(-24.*d*d)));}`
  }));
  isik.frustumCulled=false;sahne.add(isik);
  const azalt=matchMedia('(prefers-reduced-motion: reduce)');
  return (lamba,aci,h)=>{
    isik.position.copy(lamba);parla.value=Math.max(0,Math.cos(aci))**3;
    kar.visible=!azalt.matches;
    saat.value=performance.now()*.001;boy.value=h;
  };
}

// Tek iskelet ve aynı giysi malzemeleri. Menüde dağın tamamını tekrar çizme.
function vitrin(oyuncu, atki, ayak) {
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(34,1,.05,20);

  const arka=manzara(sahne), hava=esinti(sahne);
  sahne.add(new THREE.HemisphereLight(0xd6ecff,0xa09aa1,1.78));
  const ana = new THREE.DirectionalLight(0xffe0b5,2.38), kenar = new THREE.DirectionalLight(0xb8e0ff,4.15);
  sahne.add(ana,kenar);
  for (const m of [oyuncu,...atki.u.map(u=>u.e)]) {
    const e = new THREE.Mesh(m.geometry,m.material);
    e.frustumCulled = false;
    sahne.add(e);
  }
  return (ren,me,aci,giy,lamba) => {
    const w=innerWidth,h=innerHeight, a=me.yaw+aci;
    const t=Math.min(1,w/h/1.6), d=(giy?4.24:4.03)/t;
    // Dönerken atkının iki ucunu da renk seçeneklerinden uzak tut.
    const yana=Math.max(0,Math.sin(aci-.32));
    const kay=giy ? .036-.083*yana*Math.min(1,1.78*h/w) : .066;
    if(kamera.en!==w || kamera.boy!==h || kamera.kay!==kay){
      kamera.en=w;kamera.boy=h;kamera.kay=kay;
      kamera.setViewOffset(w,h,-w*kay,0,w,h);
    }
    kamera.position.set(me.x+d*Math.sin(a),me.y+1.37,me.z+d*Math.cos(a));
    kamera.lookAt(me.x,me.y+((giy ? .943 : .975)-.28*(1-t))/t,me.z);
    ana.position.set(Math.sin(a+1),.78,Math.cos(a+1));
    kenar.position.set(Math.sin(a-2.15),.55,Math.cos(a-2.15));
    ren.setRenderTarget(null);
    arka(kamera,ayak,giy);
    hava(lamba,aci,ren.domElement.height);
    ren.render(sahne,kamera);
  };
}

export function anaMenu(cfg,save,temizAd,touch,uygula) {
  for(const b of document.querySelectorAll('#menu [data-simge]')){
    const ikon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+yollar[b.dataset.simge]+'"/></svg>';
    b.insertAdjacentHTML('afterbegin',ikon);
  }
  const ayak=[new THREE.Vector3(),new THREE.Vector3()];
  const menu=$('menu'),giy=$('giy');
  let durak,izin=false, aci=.38, hedef=.38, son=0, ciz, secim, ctx, kazanc, parca, menude=false;
  async function dongu(){
    const veri=await fetch('ses/mz_sakin.mp3');
    const b=await ctx.decodeAudioData(await veri.arrayBuffer());
    // Son dört saniyeyi ilk dört saniyeyle eşit güçte birleştir.
    const n=Math.round(4*b.sampleRate), bit=b.length-n;
    for(let i=0;i<b.numberOfChannels;i++){
      const d=b.getChannelData(i);
      for(let j=0;j<n;j++){
        const t=j*Math.PI/(2*n);
        d[bit+j]=d[bit+j]*Math.cos(t)+d[j]*Math.sin(t);
      }
    }
    const kaynak=ctx.createBufferSource();
    kaynak.buffer=b;kaynak.loop=true;kaynak.loopStart=n/b.sampleRate;
    kaynak.connect(kazanc);kaynak.start();
    return kaynak;
  }
  function ses(){
    const seviye=cfg.menuSes??.55;
    const sesDuzeyi=Math.min(1,Math.max(0,cfg.vol*seviye));
    const acik=izin && seviye>0;
    $('muzB').setAttribute('aria-pressed',acik);
    $('muzB').title=acik?'Menü müziğini kapat':'Menü müziğini aç';
    const cal=izin&&menude&&!document.hidden&&sesDuzeyi>0;
    if(cal&&!ctx){ctx=new AudioContext();kazanc=ctx.createGain();kazanc.connect(ctx.destination)}
    if(!ctx)return;
    kazanc.gain.setTargetAtTime(cal?sesDuzeyi:0,ctx.currentTime,.045);
    clearTimeout(durak);
    if(!cal)durak=setTimeout(()=>ctx.suspend().catch(()=>{}),300);
    if(cal){
      ctx.resume().catch(()=>{izin=false});
      parca??=dongu().catch(()=>{parca=null;izin=false;ses()});
    }
  }
  function baslat(e){
    if(!menude||izin||e.target.closest?.('#muzB'))return;
    izin=true;ses();
  }
  for(const isim of ['pointerdown','keydown','click']) document.addEventListener(isim,baslat,true);
  document.addEventListener('visibilitychange',ses);
  $('muzB').onclick=()=>{
    const basla=!izin;
    izin=true;
    if(basla && cfg.menuSes!==0){ses();return}
    if(cfg.menuSes===0) cfg.menuSes=cfg.oncekiMenuSes||.55;
    else {cfg.oncekiMenuSes=cfg.menuSes??.55;cfg.menuSes=0}
    save();ses();
  };
  const palet=$('paletler');
  renkler.forEach(([ad,liste],i)=>{
    const grup=document.createElement('fieldset'), bas=document.createElement('legend');
    bas.textContent=ad;grup.append(bas);
    liste.forEach((r,j)=>{
      const b=document.createElement('button');
      b.type='button';b.style.setProperty('--boya','#'+r);
      b.title=ad+' · '+[['Mavi','Petrol','Bordo','Hardal','Füme','Kum'],['Kırmızı','Altın','Mavi','Yeşil','Krem','Mor'],['Turuncu','Haki','Bordo','Lacivert','Petrol','Kum'],['Siyah','Kahve','Kızıl','Sarı','Gri','Gümüş']][i][j];
      b.setAttribute('aria-label',b.title);
      b.onclick=()=>{secim[i]=j;boya()};
      grup.append(b);
    });
    palet.append(grup);
  });
  for(const [i,id,adlar] of [[4,'desen',['Çift çizgi','Düz örgü','Enine çizgi','Baklava','Kilim','İsmim']],[5,'ipRenk',['Krem','Altın','Lacivert','Kızıl','Turkuaz']]]){
    adlar.forEach((ad,j)=>{
      const b=document.createElement('button');
      b.type='button';b.title=ad;b.setAttribute('aria-label',ad);
      if(i===4)b.textContent=ad;
      else b.style.background=['#fff1cc','#ffbf24','#101936','#b61b28','#30eac8'][j];
      b.onclick=()=>{secim[i]=j;boya()};
      $(id).append(b);
    });
  }
  function boya(){
    const ton=renkler.map(([,liste],i)=>{
      const j=secim[i];
      Array.from(palet.children[i].querySelectorAll('button')).forEach((e,k)=>e.setAttribute('aria-pressed',k===j));
      return j?parseInt(liste[j],16):null;
    });
    for(const [i,id] of [[4,'desen'],[5,'ipRenk']])Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===secim[i]));
    uygula(...ton,secim[4],secim[5],temizAd(giy.hidden?(cfg.ad||''):$('ad').value)||'Adsız');
  }
  function yukle(){
    secim=[6,6,6,6,6,5].map((n,i)=>{
      const j=cfg.stil?.[i];
      return Number.isInteger(j)&&j>=0&&j<n?j:0;
    });
    boya();
  }
  function giyin(ac){
    hedef=.38;
    $('ad').value=cfg.ad==='Adsız'?'':cfg.ad;
    $('ad').setCustomValidity('');
    giy.hidden=$('donus').hidden=!ac;
    $('giris').hidden=ac;
    menu.classList.toggle('duzenle',ac);
    $('zirveMenu').scrollTop=0;
    yukle();
    if(!ac || !touch) (ac?$('ad'):$('giyB')).focus({preventScroll:true});
  }
  $('giyB').onclick=()=>giyin(true);
  $('giyIptal').onclick=()=>giyin(false);
  $('ad').oninput=()=>$('ad').setCustomValidity('');
  $('donSol').onclick=()=>hedef-=Math.PI/4;
  $('donSag').onclick=()=>hedef+=Math.PI/4;
  $('sifir').onclick=()=>{hedef=.38;secim=[0,0,0,0,0,0];boya()};
  $('ad').addEventListener('input',boya);
  giy.onsubmit=e=>{
    e.preventDefault();
    const ad=temizAd($('ad').value);
    if(ad===null){$('ad').setCustomValidity('Başka bir ad seç.');$('ad').reportValidity();return}
    cfg.ad=ad||'Adsız';cfg.stil=secim.slice();save();giyin(false);
  };
  addEventListener('keydown',e=>{
    if(!menu.hidden&&!giy.hidden&&e.key==='Escape'&&!document.querySelector('dialog[open]')) giyin(false);
  });
  const sayi=()=>{
    for(const id of ['aS','aM','aH']) document.querySelector('output[for='+id+']').value=id==='aH'?Number($(id).value).toFixed(1).replace('.',',')+'×':'%'+Math.round($(id).value*100);
  };
  $('ayar').addEventListener('input',()=>{sayi();ses()});
  $('aM').oninput=e=>{cfg.menuSes=+e.target.value};
  $('aTit').onchange=e=>cfg.sarsinti=e.target.checked;
  $('aTusL').hidden=touch;
  $('aTus').onchange=e=>{cfg.tus=e.target.checked;if(!$('hud').hidden)$('tusB').hidden=!cfg.tus};
  return {
    yukle,
    taban(J,root,y){
      // Ayak bileği ve parmak arasındaki bot tabanı.
      ayak.forEach((v,i)=>{
        const k=16+4*i;
        v.copy(J.P[k]).lerp(J.P[k+1],.58).applyMatrix4(root);
        v.y=y;
      });
    },
    ekran(id){menude=["menu","oda","harita"].includes(id);if(menu.hidden&&!giy.hidden)giyin(false);ses()},
    ayar(){
      $('ayar').querySelector('.ayarGovde').scrollTop=0;
      $('aM').value=cfg.menuSes??.55;
      $('aTit').checked=cfg.sarsinti!==false;
      $('aTus').checked=cfg.tus;
      $('ayarK').textContent=menu.hidden?'Oyuna dön':'Kapat';
      sayi();
    },
    ciz(ren,me,oyuncu,atki,lamba){const t=performance.now();aci+=(hedef-aci)*(1-Math.exp(-Math.min(50,t-son)/115));son=t;ciz??=vitrin(oyuncu,atki,ayak);ciz(ren,me,aci,!giy.hidden,lamba)}
  };
}
