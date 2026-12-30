// Tüm ölçüler mm. Kaskın yerel eksenleri baş kemiğiyle birlikte döner.
import * as THREE from 'three';
export function kaskli(kaynak){
  const p=[],n=[],t=[],uv=[],ind=[];
  function yuz(tur,...q){
    const v=q.map(a=>new THREE.Vector3(...a)),normal=new THREE.Triangle(...v.slice(0,3)).getNormal(new THREE.Vector3());
    const j=t.length;
    for(const a of q){
      p.push(...a.map(x=>Math.round(x*16)));n.push(...normal.toArray().map(x=>Math.round(x*127)));t.push(tur);
      uv.push(0,Math.round(65535*Math.max(0,Math.min(1,(a[1]-1646)/61))));
    }
    for(let i=2;i<q.length;i++)ind.push(j,j+i-1,j+i);
  }
  function serit(tur,a,b,kapali=true){
    for(let i=0;i<a.length-(kapali?0:1);i++){
      const j=(i+1)%a.length;yuz(tur,a[i],a[j],b[j],b[i]);
    }
  }
  function halka(tur,katlar,adet=16){
    let once;
    for(const [y,rx,rz,z] of katlar){
      const q=Array.from({length:adet},(_,i)=>{const a=i*2*Math.PI/adet;return [rx*Math.sin(a),y,z+rz*Math.cos(a)]});
      if(once)serit(tur,once,q);once=q;
    }
    yuz(tur,...once);
  }
  // Boyunluk ve daralan çene zırhı
  halka(9,[[1500,65,61,0],[1578,76,83,13],[1627,95,102,9],[1710,103,107,5],[1750,95,96,6]]);
  halka(10,[[1563,48,68,31],[1582,70,92,31],[1632,96,109,27],[1668,100,109,16]]);
  // Kask kabuğu, çevre contası ve metal alın kenarı
  halka(9,[[1690,110,119,6],[1721,114,123,6]]);
  halka(11,[[1711,113,124,6],[1716,116,126,6]]);
  halka(8,[[1716,116,126,6],[1755,115,124,5],[1794,98,103,3],[1826,61,65,3],[1834,30,32,3]]);
  function disk(tur,x,y,z,r,uz,yan=false){
    const bol=d=>Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8,b=r*Math.cos(a),c=r*Math.sin(a);
      return yan?[x+d,y+b,z+c]:[x+b,y+c,z+d];
    });
    const q=bol(uz);serit(tur,bol(0),q);yuz(tur,...q);
  }
  for(const s of [-1,1]){
    disk(9,92*s,1666,1,48,s*19,true);
    disk(8,111*s,1666,1,38,s*5,true);
    disk(11,116*s,1666,1,24,s*2,true);
    disk(9,118*s,1666,1,20,s*2,true);
    disk(13,120*s,1666,1,8,s,true);
    // Baklava kesitli filtre, üç havalandırma yarığı
    yuz(9,[0,1664,146],[s*51,1630,131],[s*34,1588,126],[0,1578,130]);
    yuz(10,[0,1664,146],[s*51,1630,131],[s*88,1648,87],[s*44,1663,124]);
    for(let i=0;i<3;i++){
      const y=1629-i*11,z=141-i*2;
      yuz(11,[s*7,y,z],[s*33,y+5,z-6],[s*32,y+1,z-6],[s*7,y-4,z]);
    }
    // Bölünmeyen kavisli vizör
    function cam(k,ofset){
      const sekil=[[0,1707,136],[52,1709,128],[91,1700,99],[107,1689,59],[103,1655,61],[78,1639,110],[33,1641,136],[0,1657,144]];
      return sekil.map(([x,y,z])=>[s*x*k,1675+(y-1675)*k,z+ofset+(.99-k)*25]);
    }
    const arka=cam(1.06,-11),dis=cam(1.06,0),lastik=cam(.973,2),isik=cam(.91,3),ic=cam(.87,3);
    serit(9,arka,dis,false);serit(11,dis,lastik,false);serit(9,lastik,isik,false);serit(13,isik,ic,false);
    for(let i=0;i<3;i++)yuz(12,ic[i],ic[i+1],ic[6-i],ic[7-i]);
    for(let i=0;i<3;i++){
      const x=37+i*11,z=125-i*5;
      // Yan havalandırma kanalları.
      yuz(9,[s*x,1750,z],[s*(x+5),1750,z-2],[s*(x+12),1779,z-16],[s*(x+7),1779,z-13]);
    }
  }
  // Arka reflektörler
  for(const s of [-1,1]){
    yuz(9,[0,1722,-123],[s*43,1722,-114],[s*43,1740,-114],[0,1740,-123]);
    yuz(13,[s*5,1729,-124],[s*36,1729,-118],[s*36,1733,-118],[s*5,1733,-124]);
  }
  disk(9,0,1747,112,32,21);disk(11,0,1747,133,27,5);
  // Arka reflektörler
  for(const s of [-1,1]){
    yuz(9,[0,1722,-123],[s*43,1722,-114],[s*43,1740,-114],[0,1740,-123]);
    yuz(13,[s*5,1729,-124],[s*36,1729,-118],[s*36,1733,-118],[s*5,1733,-124]);
  }
  disk(9,0,1747,138,23,4);disk(7,0,1747,142,18,3);
  // Yüz ve eski lambanın noktalarını hiçbir ayrıntı düzeyine aktarma.
  const a=kaynak.g.attributes,eski=[],harita=new Int32Array(a.position.count).fill(-1);
  for(let i=0;i<harita.length;i++){
    const tur=a.tg.getX(i),y=a.position.getY(i)/16;
    if(tur===1||tur===7||(tur===6&&y>1690)||(tur===0&&a.tu.getX(i)>.5&&y>1510))continue;
    harita[i]=eski.length;eski.push(i);
  }
  const g=new THREE.BufferGeometry();
  for(const [ad,attr] of Object.entries(a)){
    const d=attr.data,arr=d?d.array:attr.array,m=attr.itemSize;
    const b=new arr.constructor((eski.length+t.length)*m);
    eski.forEach((i,j)=>{
      const k=d?i*d.stride+attr.offset:i*m;
      for(let h=0;h<m;h++)b[j*m+h]=arr[k+h];
      if(ad==='position'&&a.tg.getX(i)===3&&b[j*m+2]>672)b[j*m+1]-=Math.round(440*Math.min(1,(b[j*m+2]-672)/928));
    });
    const bas=eski.length*m;
    if(ad==='position')b.set(p,bas);
    if(ad==='normal')b.set(n,bas);
    if(ad==='tu')b.set(uv,bas);
    if(['bI','bW','tg'].includes(ad))t.forEach((x,j)=>b[bas+j*m]=ad==='tg'?x:ad==='bI'?5:255);
    g.setAttribute(ad,new THREE.BufferAttribute(b,m,attr.normalized));
  }
  const ix=kaynak.ix.slice(0,3).map((attr,l)=>{
    const I=attr.array,r=ind.map(i=>i+eski.length);
    for(let j=0;j<(l?I.length:kaynak.kuyruk);j+=3){
      const x=harita[I[j]],y=harita[I[j+1]],z=harita[I[j+2]];
      if(Math.min(x,y,z)>=0)r.push(x,y,z);
    }
    return new THREE.BufferAttribute(new Uint32Array(r),1);
  });
  ix[3]=ix[4]=ix[2];
  return {g,ix,kuyruk:ix[0].count};
}
