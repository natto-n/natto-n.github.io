// The coast is painted on a small integer grid. Each layer uses a shared day/night palette.
(() => {
  'use strict';
  const el = document.querySelector('#coast');
  if(!el || !el.getContext) return;
  const screen=el.getContext('2d',{alpha:false});
  const canvas=()=>document.createElement('canvas').getContext('2d');
  const sky=canvas(),land=canvas(),train=canvas(),near=canvas();
  let W,H,R,shore,X,small,night,c,p,seed=12,raf=0,delta=0,last=-1;
  const random=(n=1)=>{ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(n*seed/4294967296); };
  const pal=(day,dusk)=>(night?dusk:day).split(' ').map(s=>'#'+s);
  const xAt=k=>Math.round(k*W);
  function box(x,y,w,h,ink){
    c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  const dot=(x,y,i)=>box(x,y,1,1,i);
  const row=(x,y,l,i)=>box(x,y,l,1,i);
  const col=(x,y,l,i)=>box(x,y,1,l,i);
  function line(x0,y0,x1,y1,ink){
    let n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);
    for(let a=0;a<=n;a++)dot(x0+(x1-x0)*a/n,y0+(y1-y0)*a/n,ink);
  }
  function oval(x,y,rx,ry,i) {
    for(let h=-ry;h<=ry;h++) {
      let a=Math.floor(rx*Math.sqrt(1-h*h/((ry+.35)*(ry+.35))));
      row(x-a,y+h,2*a+1,i);
    }
  }
  function stamp(x,y,rows,pa){
    rows.forEach((s,b)=>{for(let a=0;a<s.length;a++)if(s[a]!=='.')dot(x+a,y+b,pa[s[a]])});
  }
  function shine(x,y,k,i){
    if(k>1){row(x-1,y,3,i);col(x,y-1,3,i)}
    else if(k>0)dot(x,y,i);
  }
  function palette(){
    p={
      sky:pal('61c3fa 6cc9fb 7bd3ff 91dcff b1ecff','1a2458 283878 3c5399 6e75bd bb9ace'),
      cloud:pal('fffef3 e1f5ff bdeaff 97d7fb','978fc4 786fb0 555795 3a4587'),
      mountain:pal('8fc7e7 69b5d8 508eba 3778a3','7169a3 4d528d 343974 272e62'),
      pale:pal('81d4c6 57b7b6 3099ad 257796','596b9e 3e4a83 302f69 232b52'),
      sea:pal('28a3d9 23b6e4 3fcce9 64dfec 97f4fb e8ffff','363b84 384b9e 495eb4 5b76c3 9d8de0 ffd99a'),
      leaf:pal('183f50 176155 258959 54ad4c 97d950 c3e94f f9ef80','101934 172948 1d3b58 29586c 31796e 67a372 a4b878'),
      stem:pal('403745 805047 a26344','0b1533 1a2040 352447'),
      ink:night?'#101630':'#172c46',
      pole:pal('465377 7288a0 c2dbd6 263c59','28233e 4b4463 9382a4 131838'),
      window:pal('fcf2cc ec8959 ffdf6f','ffc457 ff9144 fff4a9'),
      flower:pal('fffde6 ffd435 ff8c6b f99196','bba2ed f5ac53 cc7a95 e675a9')
    };
  }
  function backdrop(){
    c=sky;seed=545;
    for(let i=0;i<5;i++)box(0,Math.round(shore*[0,.28,.55,.77,.91][i]),W,H,p.sky[i]);
    if(night){
      for(let i=0;i<W*.42;i++)dot(random(W),random(shore-12),['#cdbbed','#98ccff','#fff5b0'][random(3)]);
      const mx=xAt(small?.19:.635),my=small?Math.round(shore*.65):20;
      oval(mx,my,10,10,'#ffe092');oval(mx-1,my-1,9,9,'#fff6bb');
      oval(mx-5,my-5,8,8,small?p.sky[2]:p.sky[0]);
    }
  }
  // Three planes of hand-stepped clouds, all behind the hills.
  function cloud(x,b,scale,kind){
    const sets=[
      [[0,0,18,2],[14,-2,13,5],[25,-3,12,7],[31,-9,8,7],[40,-8,10,10],[47,-16,8,7],[54,-19,8,9],[62,-17,9,8],[67,-9,8,8],[76,-6,7,7],[85,-1,12,4],[96,0,13,2]],
      [[0,0,12,2],[13,-2,9,4],[21,-4,7,6],[28,-9,8,8],[36,-8,7,6],[44,-4,10,6],[54,-1,8,4],[60,0,14,2]],
      [[0,0,10,1],[12,-2,6,3],[19,-4,6,5],[24,-3,5,4],[33,-1,8,3],[45,0,10,1]]
    ];
    const list=sets[kind], sh=p.cloud, a=Math.round;
    const lobe=([u,v,w,h],dy,paint,cut=0,dx=0)=>{
      let rx=Math.max(1,a(w*scale)),ry=Math.max(1,a(h*scale));
      let cy=b+a(v*scale)+dy, cx=x+a(u*scale)+dx;
      for(let j=-ry;j<=ry&&cy+j<=b+cut;j++){
        let span=a(rx*Math.sqrt(1-j*j/((ry+.17)**2)));
        row(cx-span,cy+j,span*2+1,paint);
      }
    };
    list.forEach(i=>lobe(i,1,sh[2],2));
    list.forEach(i=>lobe(i,0,sh[0],0));
    list.forEach(([u,v,w,h],k)=>{
      if(k%4===1||k%4===2)lobe([u+2,v+h*.62,w*.71,h*.61],2,sh[1],0,1);
    });
    list.forEach(([u,v,w,h],k)=>{
      if(k%3===0)lobe([u,v*.26,w*.83,h*.49],0,sh[0],0,-2);
    });
    if(scale>.75){
      row(x-a(13*scale),b+1,a(59*scale),sh[2]);
      row(x+a(62*scale),b+4,a(25*scale),sh[1]);
      row(x+a(12*scale),b+4,a(18*scale),sh[1]);
    }
  }
  function clouds(t) {
    let drift=Math.round(3*Math.sin(t*.058));
    if(small){
      cloud(-23+drift,Math.round(shore*(night?.8:.62)),.77,1);
      cloud(W-72+drift,shore-14,1.04,0);
      cloud(W-35-drift,15,.62,2);
    }else{
      cloud(-35+drift,shore-15,.9,1);
      cloud(xAt(.315)-drift,shore-4,.74,2);
      cloud(xAt(.65)+drift,shore-26,1.64,0);
      cloud(xAt(.55)-drift,shore-20,1.35,1);
      cloud(xAt(.50)+drift,shore-12,1.14,1);
      cloud(W-48-drift,shore-14,1.22,1);
      cloud(xAt(.50)-drift,Math.round(shore*.21),.63,2);
      cloud(-18-drift,Math.round(shore*.24),.69,2);
    }
    seed=91;
    for(let k=0;k<11;k++)cloud(random(W),shore-random(10)-2,.45+random(20)/90,2);
  }
  function ridge(pts,base,colors,d){
    seed=d;let n=0;
    for(let i=0;i<W;i++){
      let f=i/W;
      while(n<pts.length-2 && pts[n+1][0]<f)n++;
      let [u,v]=pts[n],[u1,v1]=pts[n+1],h=Math.round(v+(v1-v)*(f-u)/(u1-u));
      if(h<1)continue;
      if(h>2&&random(4)===0)h++;
      col(i,base-h,h,colors[1]);
      let highlight=random(3)+(v1>v?2:0);
      if(h>highlight)col(i,base-h,highlight,colors[0]);
      if(h>6){let a=random(Math.round(h/3));col(i,base-a,a,colors[2]);}
    }
  }
  function lighthouse(x,y){
    let [a,b,d]=p.pole, k=p.ink,w=p.window, red=night?'#a74545':'#f95446', paper=night?'#a2a5ca':'#fffcef';
    oval(x,y+1,13,2,p.pale[3]);oval(x-1,y,9,2,p.pale[2]);
    box(x-3,y-11,7,11,b);box(x-2,y-13,5,12,d);
    box(x-2,y-11,4,10,paper);box(x-1,y-13,3,5,paper);
    box(x-2,y-8,5,3,red);col(x-4,y-2,3,p.pale[3]);
    row(x-4,y-14,9,k);box(x-2,y-17,5,3,a);box(x-1,y-17,3,3,w[2]);
    row(x-3,y-18,7,red);row(x-2,y-19,5,red);row(x-1,y-20,3,red);dot(x,y-21,k);
    dot(x,y-10,k);col(x,y-4,2,k);box(x-8,y-4,5,3,paper);row(x-9,y-5,6,red);
    if(night)shine(x-1,y-16,2,'#fffdd1');
  }
  function town(){
    c=land;c.clearRect(0,0,W,H);
    ridge([[0,7],[.08,13],[.15,5],[.22,2],[.29,7],[.32,6],[.35,4],[.41,0],[.48,5],[.53,8],[.64,16],[.73,21],[.9,12],[1,17]],shore,p.mountain,123);
    ridge([[0,14],[.075,8],[.12,4],[.155,0],[.36,0],[.41,5],[.45,6],[.47,5],[.51,8],[.59,12],[.68,19],[.71,18],[.81,26],[.95,17],[1,23]],shore,p.pale,14);
    let s=p.sea;
    box(0,shore,W,H-shore,s[0]);box(0,shore+2,W,9,s[1]);
    box(0,shore+10,W,H-shore,s[2]);box(0,shore+18,W,H-shore,s[3]);
    row(0,shore,W,s[4]);seed=98;
    for(let i=0;i<W*.76;i++){
      let y=random(32),x=random(W),n=random(10)+1;
      row(x,shore+y,n,s[Math.min(4,Math.max(0,(y<9?1:y<17?2:3)+random(3)-1))]);
    }
    if(night)for(let i=0;i<40;i++)row(xAt(.635)+random(19)-9,shore+random(30),1+random(5),p.window[1]);
    for(let x=xAt(small?.43:.48);x<W;x+=3+random(6)){
      let h=random(6)+1, w=random(6)+3,y=shore+1-h;
      box(x,y,w,h,night?p.mountain[3]:['#fff8cc','#e3eeef','#a5ced9'][random(3)]);
      row(x-1,y-1,w+2,night?p.ink:['#de7450','#3e7792','#667295'][random(3)]);
      for(let i=x+1;i<x+w;i+=3)dot(i,y+1,night?p.window[2]:p.pale[3]);
    }
    row(xAt(.45),shore+1,xAt(.55),p.pale[3]);
    if(!small)lighthouse(xAt(.445),shore+4);
    const sx=xAt(small?.1:.32),sy=shore+10;
    for(let a=0;a<8;a++)row(sx-Math.floor(a/2),sy-8+a,Math.floor(a/2)+1,night?p.cloud[0]:'#fffef3');
    for(let a=0;a<5;a++)row(sx+2,sy-5+a,Math.floor(a*.6)+1,night?p.window[1]:'#ff9155');
    row(sx-5,sy,11,p.pole[0]);row(sx-4,sy+1,9,p.pole[0]);row(sx-3,sy+3,5,s[5]);
  }
  function shrub(x,y,r,level,shade){
    const a=p.leaf;
    oval(x,y,r,Math.floor(r*.8),a[level]);
    for(let j=-r+2;j<=r-1;j+=3){
      let yy=y-Math.floor(Math.sqrt(r*r-j*j)*.7)+random(4)-2;
      oval(x+j,yy,3,3,a[level]);oval(x+j-1,yy-1,2,2,a[level+1]);
      if(!shade&&random(3)!==0)row(x+j-2,yy-3,2+random(3),a[level+2]);
      if(random(2))dot(x+j+1,yy+2,a[level+2]);
    }
    for(let k=0;k<r;k++)row(x+random(r*2)-r,y+random(Math.max(1,r-3))-2,random(3)+1,a[level+1]);
  }
  function wires(){
    c=land;
    const t=p.pole;
    let px=X+(small?14:27), y=R-(small?55:60), x2=W-16;
    const pole=(x,y,base)=>{
      box(x,y,3,base-y,t[0]);col(x,y+1,base-y-1,t[2]);col(x+2,y,base-y,t[3]);
      box(x-7,y+6,17,2,t[3]);row(x-7,y+6,17,t[1]);row(x,y+2,3,t[3]);
      for(let k of [-5,8]){col(x+k,y+3,4,t[3]);row(x+k-1,y+4,3,t[1]);}
      line(x-5,y+8,x,y+13,t[0]);line(x+7,y+8,x+2,y+13,t[3]);
      box(x-4,y+19,10,2,t[0]);row(x-5,y+19,12,t[3]);line(x-4,y+20,x,y+24,t[0]);
    };
    for(let cut=0;cut<2;cut++){
      let a=px+(cut?8:-5),b=x2+(cut?8:-5);
      for(let j=Math.max(0,px-90);j<W;j++){
        let f=(j-a)/(b-a),dy=f<0?f*12:f>1?(f-1)*-14:f*(1-f)*21;
        let yy=y+3+(cut?2:0)+dy;
        if(j>=a)dot(j,yy,cut?t[0]:t[3]);
        else if(j>=px-19)dot(j,y+3+(cut?2:0)+(a-j)*.3,t[0]);
      }
    }
    pole(px,y,R);pole(x2,y,R);
    row(px-13,R-40,W-px+16,t[3]);
    line(px-19,R-40,px-13,R-40,t[3]);
    pole(px-20,y+6,R);
    for(let i=px+11;i<W-8;i+=23)col(i,R-44,4,t[0]);
    row(px+3,R-44,W-px,t[0]);
    seed=55;
    for(let i=X-23;i<W+10;i+=9)shrub(i,R-3,7+random(6),1);
    for(let j=0;j<4;j++)shrub(W-7+j*4,R-12*j-17,14+random(4),1);
  }
  function carriage(x,first=true){
    const [k,d,under,roof,chrome,red,rim,sun,cream,shade,g,sky,glass,pane,light]=pal(
      '142740 30455a 526678 94a7b2 d4dcce ec4b32 b3362e ff8051 fff3cc e7c79c 18374e 75d3e9 357391 285173 ffe483',
      '0a1432 1c2547 393c59 5a5070 9984a0 b53138 821f39 ff6954 ffe0a0 b56a5c 282342 fed97c d98e52 713e58 ffffbc'
    );
    const y=7;
    // Roof, air conditioner units and a pantograph.
    box(x+4,y-2,123,5,k);box(x+2,y-1,126,4,k);box(x+4,y-1,123,2,roof);
    row(x+5,y-1,121,chrome);box(x+34,y-4,24,3,d);row(x+35,y-4,22,chrome);
    box(x+104,y-4,17,3,d);row(x+105,y-4,15,chrome);
    for(let a=37;a<57;a+=3)row(x+a,y-3,2,roof);
    for(let i of [0,3]){
      line(x+80+i,5,x+72+i,2,k);line(x+72+i,2,x+78+i,0,k);
    }
    row(x+75,0,16,k);row(x+69,5,23,d);row(x+73,4,11,k);
    // Underside and wheels.
    box(x+5,y+27,118,5,k);box(x+7,y+29,117,2,under);
    for(let j of [9,23,39,48,101,112]){
      box(x+j-3,y+28,8,4,d);oval(x+j,y+31,3,3,k);oval(x+j,y+31,1,1,under);
    }
    box(x+62,y+29,28,4,d);row(x+62,y+29,28,roof);box(x+70,y+30,4,3,k);
    for(let j=77;j<90;j+=2)col(x+j,y+30,3,k);
    // The warm, cream band wraps around both sides of the car.
    box(x+1,y+1,128,28,k);box(x+2,y,126,30,k);
    let l=first?30:2;box(x+l,y+1,128-l,27,rim);box(x+l,y+2,127-l,2,red);
    box(x+l,y+5,128-l,14,shade);box(x+l,y+20,128-l,6,red);
    row(x+l,y+26,128-l,sun);row(x+l,y+28,128-l,under);
    for(let j=first?33:3;j<121;j+=19){
      let q=x+j;
      box(q,y+6,16,12,rim);box(q,y+6,16,11,g);
      for(let a of [q+1,q+8]){
        box(a,y+7,6,9,glass);box(a,y+7,6,4,sky);
        line(a+1,y+12,a+5,y+8,glass);
        row(a,y+11,6,pane);box(a,y+14,6,2,pane);
        if(night){row(a,y+7,6,cream);row(a,y+12,6,sky)}
      }
      if(j===33||j===109||j===3||j===98){
        box(q+1,y+18,14,7,rim);box(q+2,y+18,12,7,red);
        row(q+2,y+18,12,shade);col(q+7,y+5,21,g);col(q+8,y+5,21,shade);
        row(q+2,y+27,12,k);
      }
    }
    if(!first)return;
    // Cab.
    box(x,y+2,32,26,k);box(x+1,y+1,30,28,k);
    box(x+2,y+1,27,27,red);box(x+1,y+3,29,24,red);
    box(x+1,y+5,29,14,cream);row(x+3,y+1,25,sun);col(x+1,y+3,2,sun);
    row(x+1,y+19,29,sun);row(x+1,y+26,29,rim);row(x+2,y+27,27,under);
    for(let j of [2,21]){
      box(x+j,y+6,8,11,k);box(x+j+1,y+7,6,9,glass);
      box(x+j+1,y+7,6,4,sky);row(x+j+1,y+10,4,glass);row(x+j+1,y+9,2,glass);
      row(x+j+1,y+11,6,g);row(x+j+1,y+15,6,pane);
      line(x+j+2,y+15,x+j+4,y+13,d);
      box(x+j+1,y+21,6,3,rim);box(x+j+2,y+21,4,2,light);row(x+j+2,y+21,4,'#fff8d5');
      dot(x+j+3,y+23,k);box(x+j+2,y+2,4,2,cream);row(x+j+2,y+3,4,light);
    }
    // Center door, destination plate and coupling.
    box(x+11,y+2,9,26,k);box(x+12,y+3,7,23,cream);
    box(x+12,y+3,7,2,g);row(x+13,y+3,3,light);dot(x+17,y+3,light);
    box(x+13,y+6,5,11,g);box(x+14,y+7,3,6,glass);row(x+14,y+7,3,sky);
    box(x+12,y+19,7,7,red);row(x+12,y+19,7,sun);dot(x+18,y+18,d);
    row(x+11,y+27,9,chrome);box(x+3,y+29,24,4,k);
    box(x+4,y+29,6,3,under);box(x+21,y+29,5,3,under);
    box(x+12,y+31,7,3,under);box(x+13,y+31,5,2,d);
  }
  function engine(){
    c=train;c.clearRect(0,0,train.canvas.width,train.canvas.height);
    for(let i=0;i<2;i++){if(i)box(126,14,8,18,p.ink);carriage(i*131,i===0)}
  }
  function foreground(){
    c=near;c.clearRect(0,0,W,H);seed=32;
    const a=p.leaf,t=p.pole,k=p.ink;
    box(0,R,W,9,k);row(0,R,W,t[2]);row(0,R+2,W,t[0]);
    for(let x=0;x<W;x+=6){box(x,R+3,3,2,t[0]);row(x,R+3,3,t[1]);}
    box(0,R+6,W,H-R,a[0]);box(0,R+6,W,4,a[2]);
    // A low fence marks the water's edge.
    for(let x=-3;x<X-15;x+=19){col(x,R-6,11,t[0]);col(x+1,R-6,10,t[3]);dot(x,R-7,t[2]);}
    row(0,R-5,X-20,t[2]);row(0,R-4,X-20,t[0]);
    let s=X-21,y=R-34;
    if(!small){
      box(s,y,3,40,k);col(s+1,y+2,33,t[1]);
      for(let i=0;i<3;i++)box(s,y+21+i*5,2,3,'#fbb82d');
      box(s-2,y+1,7,13,k);box(s-1,y,5,15,k);
      box(s-1,y+2,5,11,t[3]);oval(s+1,y+4,1,1,'#ff4b31');dot(s+1,y+3,'#ffad55');
      oval(s+1,y+10,1,1,'#14233a');row(s-1,y+7,5,t[0]);
      box(s-2,y+15,7,2,t[0]);
    }
    for(let x=-9;x<W+12;x+=6){
      let factor=Math.max(0,1-x/(W*.14),(x-W*.89)/(W*.11));
      let rad=Math.round(4+factor*10+random(3));
      shrub(x,H-4,rad,1,true);
      shrub(x,H-1,rad,2,false);
    }
    for(let x=0;x<W;x++){
      let r=Math.max(0,1-x/(W*.2),(x-W*.83)/(W*.17));
      let y=H-5-r*8+random(6);
      let s=random(3);
      line(x,y+1,x-1,y-1-s,a[3+random(3)]);row(x,y+1,2,a[1+random(3)]);
      if(random(12)===0){
        let f=p.flower[random(4)];
        col(x,y-7,7,a[2]);row(x-1,y-7,3,f);col(x,y-8,3,f);dot(x,y-7,'#ffcd39');
      } else if(random(12)===0)row(x,y-3,2,p.flower[1]);
    }
    // A tree on the far edge frames the view.
    if(!small){
      line(W-1,12,W-21,1,p.stem[0]);line(W-1,13,W-21,2,p.stem[1]);
      for(let u=0;u<4;u++){let x=W-5-u*11,y=1+random(7)-u*3;shrub(x,y,14,1);shrub(x-2,y-5,12,2)}
      shrub(W-3,17,10,1);
      for(let i=0;i<14;i++){let x=W-random(27),y=6+random(17);row(x,y,2,a[2]);dot(x+2,y-1,a[1]);}
    }
  }
  function paint(time){
    c=screen;c.drawImage(sky.canvas,0,0);clouds(time);
    if(!night){
      for(let i=0;i<3;i++){
        let phase=(Math.floor(time*2)+i)%5,dx=Math.round(4*Math.sin(.22*time));
        let bird=phase===1?['.......','##...##','..###..']:phase===3?['.......','..###..','##...##']:['#.....#','.##.##.','...#...'];
        stamp(xAt(small?.75:.555)+[0,16,25][i]+dx,Math.round(shore*(small?.69:.34))+[2,-6,6][i],bird,{'#':p.ink});
      }
    }else{
      seed=52;
      for(let i=0;i<18;i++)shine(random(W),random(shore-11),Math.floor(time*2+i)%13-10,'#ffdb8c');
    }
    c.drawImage(land.canvas,0,0);
    seed=188;
    for(let j=0;j<W*.33;j++){
      let a=random(Math.floor(W*.65)),b=shore+random(20),k=(Math.floor(time*2)+j*3)%11;
      let width=random(4)+1;
      if(k<5)row(a,b,width,p.sea[k<2?5:4]);
      if(k===0&&j%4===0)shine(a,b,2,p.sea[5]);
    }
    c.drawImage(train.canvas,X,R-41);c.drawImage(near.canvas,0,0);
  }
  function build(){
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    small=w<=740;
    W=small?Math.max(165,Math.round(w/2.45)):Math.min(470,Math.max(328,Math.round(w/3.32)));
    H=Math.max(112,Math.round(W*h/w));
    R=H-16;shore=H-(small?43:44);X=xAt(small?.36:.60);
    for(const l of [sky,land,near,screen]){l.canvas.width=W;l.canvas.height=H;l.imageSmoothingEnabled=false;}
    train.canvas.width=263;train.canvas.height=42;
    night=document.documentElement.dataset.theme==='night';
    palette();backdrop();town();wires();engine();foreground();paint(delta);
  }
  const button=document.querySelector('#motion');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches,visible=true;
  function tick(now){
    if(last<0)last=now;
    if(now-last>=230){delta+=Math.min((now-last)/1000,.5);paint(delta);last=now}
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);last=-1;
    button.setAttribute('aria-label',paused?'風景の動きを再生':'風景の動きを止める');
    button.dataset.kind=paused?'play':'pause';button.title=button.getAttribute('aria-label');
    if(visible&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{paused=!paused;sync()});
  reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('themechange',build);
  new ResizeObserver(build).observe(el);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(el);
  build();sync();
})();
