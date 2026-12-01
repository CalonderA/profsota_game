/* Electrical workshop artwork; the existing station types and activities are retained. */
(() => {
  'use strict';
  const C = {
    ink:'#1c2524', deep:'#283632', wall:'#37483f', seam:'#26372f',
    steel:'#9caaa5', light:'#d4d8c9', edge:'#667a72', shade:'#4b6058',
    yellow:'#c2a151', copper:'#ae7750', rubber:'#29332f', green:'#84ad72', red:'#a34f3e'
  };
  let g, background;
  const art = new Map();
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  function line(x,y,xx,yy,c,w=1){
    x=Math.round(x);y=Math.round(y);xx=Math.round(xx);yy=Math.round(yy);
    const dx=Math.abs(xx-x),dy=-Math.abs(yy-y),sx=x<xx?1:-1,sy=y<yy?1:-1;let e=dx+dy;
    for(;;){rect(x,y,w,w,c);if(x===xx&&y===yy)break;const n=e*2;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}
  }
  function disc(x,y,r,c){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));rect(x-w,y+j,2*w+1,1,c);}}
  function text(s,x,y,size=9,c=C.light){
    g.save();g.font=`bold ${size>=8?Math.max(11,size):size}px "Trebuchet MS", sans-serif`;
    g.textAlign='center';g.textBaseline='alphabetic';g.strokeStyle='#101820';g.lineWidth=2;g.lineJoin='round';
    g.strokeText(s,Math.round(x),Math.round(y));g.fillStyle=c===C.light?'#f0f2e7':c===C.yellow?'#e4c397':c;
    g.fillText(s,Math.round(x),Math.round(y));g.restore();
  }
  function panel(x,y,w,h,c=C.steel){
    rect(x+4,y+4,w,h,'#101d1855');rect(x,y,w,h,C.ink);rect(x+1,y+1,w-2,h-2,c);
    rect(x+2,y+2,w-4,2,C.light);rect(x+w-4,y+3,2,h-5,C.shade);rect(x+2,y+h-3,w-4,2,C.edge);
    for(const xx of [x+3,x+w-5])for(const yy of [y+4,y+h-5])rect(xx,yy,2,1,C.ink);
  }
  function wear(x,y,w,h,seed=1){
    for(let i=0;i<w*h/60;i++)rect(x+(i*71+seed*17)%w,y+(i*43+seed*13)%h,i%5?1:3,1,i%3?'#d4d8c912':'#14251b25');
  }
  function shadow(x,y,w,h){
    for(let i=4;i>0;i--)rect(x+i*3,y+i*2,w,h,'#17241b0c');rect(x+3,y+3,w,h,'#17241b38');
  }
  function cable(points,c=C.copper,w=3){
    for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[xx,yy]=points[i];line(x+2,y+3,xx+2,yy+3,'#10201944',w+2);line(x,y,xx,yy,C.ink,w+2);line(x+1,y+1,xx+1,yy+1,c,w);line(x+1,y+1,xx+1,yy+1,'#e3cf9d55');}
  }
  function warning(x,y,s=16){
    for(let j=0;j<s;j++){const half=Math.floor(j*.57);rect(x-half,y+j,half*2+1,1,j>s-3?C.ink:C.yellow);}
    line(x+1,y+4,x-2,y+9,C.ink,2);line(x-2,y+9,x+2,y+9,C.ink,2);line(x+2,y+9,x-1,y+s-4,C.ink,2);
  }
  function stripes(x,y,w){
    rect(x,y,w,5,C.ink);for(let n=0;n<w-5;n+=14){line(x+n,y+4,x+n+5,y,C.yellow,2);line(x+n+3,y+4,x+n+8,y,C.yellow,2);}
  }
  function mat(x,y,w,h){
    shadow(x,y,w,h);rect(x,y,w,h,'#28382f');rect(x+2,y+2,w-4,h-4,'#35443a');
    for(let i=4;i<h-3;i+=3)rect(x+4,y+i,w-8,1,'#26392e');
  }
  function grille(x,y,w,h){
    panel(x,y,w,h,C.shade);rect(x+3,y+3,w-6,h-6,C.ink);
    for(let i=5;i<h-3;i+=4){rect(x+4,y+i,w-8,1,C.edge);rect(x+4,y+i+1,w-8,1,'#71867b');}
  }
  function tray(x,y,w){
    rect(x,y,w,13,C.ink);rect(x,y+1,w,2,C.edge);rect(x,y+11,w,2,C.steel);
    for(let j=0;j<3;j++)rect(x,y+4+j*2,w,1,[C.copper,'#aba78a','#525b4c'][j]);
    for(let n=5;n<w;n+=19){rect(x+n,y,2,13,C.shade);rect(x+n,y+1,1,11,C.light);}
  }
  function fence(x,y,w){
    shadow(x,y+29,w,4);
    for(let n=0;n<w;n+=7){line(x+n,y+2,Math.min(x+w,x+n+24),y+27,'#788268',1);line(x+n,y+27,Math.min(x+w,x+n+24),y+2,'#69745b',1);}
    for(const yy of [y,y+29]){rect(x,yy,w,3,C.ink);rect(x,yy,w,1,C.yellow);}
    for(let n=0;n<=w;n+=w/2){panel(x+n-2,y-5,5,40,C.yellow);rect(x+n-5,y+34,11,3,C.shade);}
  }
  function reel(x,y,r=17){
    shadow(x-r,y+8,r*2,9);disc(x+5,y,r,C.ink);disc(x+5,y,r-2,C.shade);
    rect(x-r+4,y-r+3,10,r*2-6,C.copper);
    for(let n=0;n<8;n++)rect(x-r+5+n,y-r+4,1,r*2-8,n%2?'#654a31':'#b18c5a');
    disc(x-4,y,r,C.ink);disc(x-4,y,r-2,'#9b8e63');disc(x-4,y,r-5,'#786f4e');
    disc(x-4,y,4,C.ink);for(let n=0;n<4;n++){const a=n*Math.PI/2;rect(x-5+Math.cos(a)*10,y+Math.sin(a)*10,2,2,C.light);}
  }
  function drawer(x,y,w){panel(x,y,w,12,C.edge);rect(x+6,y+4,w-12,2,C.light);rect(x+7,y+6,w-14,1,C.ink);}
  function bench(x,y,w){
    shadow(x,y+24,w,14);rect(x+4,y+4,w-8,26,C.ink);
    for(const xx of [x+3,x+w-36]){drawer(xx,y+6,32);drawer(xx,y+19,32);rect(xx+3,y+31,4,4,C.ink);rect(xx+25,y+31,4,4,C.ink);}
    rect(x+37,y+26,w-74,3,C.edge);panel(x-2,y,w+4,7,'#adab94');rect(x,y+2,w,2,'#d0cdb6');wear(x,y,w,4,3);
  }
  function meter(x,y,w=23,h=33){
    panel(x,y,w,h,C.yellow);rect(x+4,y+4,w-8,10,C.ink);rect(x+5,y+5,w-10,8,'#a4b596');
    disc(x+w/2,y+23,6,C.ink);disc(x+w/2,y+23,4,C.edge);line(x+w/2,y+23,x+w/2+2,y+20,C.light);
    for(const xx of [x+5,x+w-7])disc(xx,y+h-5,2,C.ink);
  }
  function gauge(x,y){disc(x,y,11,C.ink);disc(x,y,9,C.steel);disc(x,y,7,'#dbd9bc');for(let i=0;i<5;i++){const a=3.5+i*.6;rect(x+Math.cos(a)*5,y+Math.sin(a)*5,1,1,C.ink);}}
  function needle(x,y,now,phase=0){const a=-1.4+Math.sin(now*.0008+phase)*.24;line(x,y,x+Math.cos(a)*6,y+Math.sin(a)*6,C.red);disc(x,y,1,C.ink);}
  function motor(x,y,w=57){
    panel(x-9,y+33,w+32,7,C.edge);
    for(const xx of [x+6,x+w-13]){rect(xx,y+25,8,8,C.steel);rect(xx+2,y+34,2,2,C.ink);}
    panel(x,y,w,29,'#668078');
    for(let n=6;n<w-3;n+=4){rect(x+n,y+4,1,21,'#b4c0ac');rect(x+n+1,y+5,2,20,'#3f5b50');}
    panel(x+17,y-8,21,10,C.edge);rect(x+20,y-5,14,2,C.steel);
    disc(x,y+14,16,C.ink);disc(x,y+14,14,C.steel);disc(x,y+14,11,C.shade);
    disc(x,y+14,8,C.ink);disc(x,y+14,3,C.edge);
    rect(x+w,y+12,15,5,C.ink);rect(x+w,y+12,15,2,C.steel);
    panel(x+w+7,y+6,12,26,C.yellow);rect(x+w+10,y+9,1,19,C.ink);rect(x+w+14,y+9,1,19,C.ink);
  }
  function fan(x,y,r,now){
    for(let n=0;n<4;n++){const a=now*.0016+n*Math.PI/2;line(x+Math.cos(a)*3,y+Math.sin(a)*3,x+Math.cos(a)*r,y+Math.sin(a)*r,C.steel,2);}
    disc(x,y,2,C.ink);
  }
  function cabinet(x,y,w,h,open=false){
    panel(x,y,w,h,C.steel);rect(x+5,y+7,w-10,16,C.shade);
    for(let i=0;i<3;i++){rect(x+8+i*12,y+11,8,7,C.ink);rect(x+10+i*12,y+13,4,3,i===1?C.copper:C.green);}
    rect(x+5,y+29,w-10,h-39,open?C.deep:'#88998f');
    if(open){
      for(let j=0;j<3;j++){
        rect(x+7,y+35+j*18,w-14,2,C.steel);
        for(let i=0;i<4;i++){panel(x+9+i*9,y+31+j*18,7,14,'#c8cab8');rect(x+11+i*9,y+35+j*18,3,5,C.ink);}
      }
      for(let i=0;i<4;i++)cable([[x+11+i*9,y+h-35],[x+11+i*9,y+h-18],[x+w-7,y+h-18]],i%2?C.copper:'#7f8e57',1);
    }else{
      warning(x+w/2,y+40);rect(x+w-10,y+52,3,17,C.ink);rect(x+w-10,y+53,2,14,C.light);
      grille(x+9,y+h-24,w-18,12);
    }
    stripes(x+3,y+h-7,w-6);rect(x+4,y+h,6,5,C.ink);rect(x+w-10,y+h,6,5,C.ink);
  }
  function toolboard(x,y,w,h){
    panel(x,y,w,h,C.edge);rect(x+4,y+4,w-8,h-8,C.deep);
    for(let yy=y+7;yy<y+h-5;yy+=6)for(let xx=x+7;xx<x+w-5;xx+=6)rect(xx,yy,1,1,'#65766b');
    for(let i=0;i<8;i++){
      const xx=x+11+i*12;rect(xx,y+8,2,2,C.copper);line(xx,y+12,xx,y+31,C.steel,2);
      if(i<4){disc(xx,y+13,3,C.light);disc(xx,y+13,1,C.deep);rect(xx-1,y+28,4,11,i%2?C.red:C.yellow);}
      else {rect(xx-2,y+11,6,4,C.steel);rect(xx-1,y+28,4,8,C.copper);}
    }
  }
  function extinguisher(x,y){
    panel(x-3,y-3,20,43,C.shade);disc(x+6,y+7,6,C.red);rect(x,y+7,13,26,C.red);rect(x+2,y+17,9,7,'#d5ccb2');
    rect(x+3,y,6,3,C.ink);cable([[x+8,y+1],[x+15,y+4],[x+15,y+17]],C.rubber,1);rect(x+3,y+10,2,5,'#ce8664');
  }
  function lamp(x,y,w=85){panel(x,y,w,7,C.edge);rect(x+4,y+3,w-8,3,'#e7e4c9');for(let n=0;n<5;n++)rect(x-5-n*6,y+8+n*7,w+10+n*12,7,'#fff5cd04');}
  function buildRoom(){
    const canvas=document.createElement('canvas');canvas.width=1012;canvas.height=660;g=canvas.getContext('2d');
    rect(0,0,1012,660,C.wall);
    // Broad poured-concrete bays, with fine deterministic wear rather than glowing tiles.
    for(let y=88;y<620;y+=88)for(let x=44;x<968;x+=88){
      rect(x,y,87,87,['#777e70','#7c8174','#737c70'][(x/44+y/44)%3]);
      rect(x,y,87,1,'#a4aa8b33');rect(x+87,y,1,88,'#40524466');wear(x+2,y+3,83,82,x+y);
      if((x+y)%176===44){line(x+17,y+61,x+26,y+63,'#4e605055');line(x+26,y+63,x+29,y+69,'#4e605055');}
    }
    // Rear service wall, steel posts and an overhead load-bearing beam.
    for(let x=44;x<968;x+=46){rect(x,79,45,73,(x/46)%2?C.wall:'#3e4e43');rect(x+2,82,42,1,'#8e9b7d33');wear(x+3,86,39,62,x);}
    rect(0,142,1012,12,C.deep);rect(0,143,1012,2,C.edge);
    for(const x of [38,347,728,960]){
      panel(x,70,13,87,C.shade);rect(x+4,73,4,79,C.deep);rect(x+3,150,20,6,C.edge);
      for(let y=77;y<145;y+=20)rect(x+3,y,2,2,C.light);
    }
    tray(45,76,915);tray(969,93,26);
    for(const x of [78,327,710,934])cable([[x,90],[x,139],[x+13,150]],C.copper,3);
    for(const x of [140,455,766])lamp(x,86);
    // Continuous technical routes avoid all five station footprints.
    mat(118,285,150,27);mat(450,204,186,22);mat(731,420,155,27);mat(163,552,157,25);
    // West substation feed and clothing lockers sit behind the switchgear.
    for(let i=0;i<3;i++){
      panel(65+i*32,93,29,59,'#6b7b68');for(let n=0;n<3;n++)rect(71+i*32,101+n*3,15,1,C.deep);
      rect(86+i*32,120,2,10,C.light);rect(72+i*32,132,11,4,'#a8b399');
    }
    // Storage alcove in the northeast, clear of the existing exit at (21,6).
    panel(802,112,119,76,C.edge);
    for(let y=125;y<183;y+=22){rect(807,y,109,3,C.ink);for(let i=0;i<5;i++)panel(811+i*21,y-10,16,10,i%2?C.copper:'#8d947c');}
    reel(716,215,19);reel(768,217,14);extinguisher(932,157);
    panel(928,113,22,22,C.light);text('ОП',939,128,8,C.red);
    // Cable spools, service cart and test leads occupy mapped edge bays.
    reel(83,564,20);cable([[87,579],[103,589],[117,586]],C.rubber,2);
    g.save();g.translate(0,24);
    panel(838,535,64,43,C.red);panel(833,528,74,7,C.steel);
    for(let i=0;i<3;i++)drawer(843,540+i*11,54);
    for(const x of [845,891]){disc(x,582,4,C.ink);disc(x,582,2,C.edge);}
    meter(847,499,21,28);rect(875,520,22,5,C.copper);
    cable([[902,534],[915,534],[915,553]],C.edge,2);
    g.restore();
    // Trench covers and quiet direction stencils fill the working circulation space.
    for(const [x,y]of [[347,541],[696,535],[331,346]])grille(x,y,34,22);
    text('ЭЛЕКТРОУЧАСТОК',526,583,13,'#ddd4ad');stripes(435,594,180);
    warning(526,554,12);text('БЕЗОПАСНОСТЬ ПРЕЖДЕ ВСЕГО',526,613,7,C.deep);
    for(const x of [0,968]){rect(x,88,44,528,C.wall);rect(x+(x?1:39),88,4,528,C.edge);}
    for(const y of [103,343,557]){panel(966,y,17,54,C.edge);rect(971,y+3,5,48,C.deep);stripes(967,y+37,16);}
    // A projecting service riser makes the eastern wall step inward below the exit.
    shadow(917,489,51,127);rect(924,484,44,132,C.wall);
    panel(921,481,47,10,C.shade);rect(924,490,4,126,C.edge);
    tray(934,494,23);cable([[950,510],[950,594]],C.copper,3);
    panel(934,527,24,36,C.steel);warning(946,534,15);
    stripes(924,602,43);
    rect(0,616,1012,44,C.deep);rect(0,616,1012,4,C.steel);rect(0,622,1012,2,C.ink);
    for(let x=12;x<1012;x+=42){rect(x,618,2,2,C.ink);rect(x,628,28,2,C.shade);}
    // A restrained neutral sign leaves the game's original logo and SOTA exit artwork intact.
    panel(211,8,590,54,C.edge);rect(216,13,580,44,C.ink);
    text('СОТА · ЛАБОРАТОРИЯ ЭЛЕКТРИКОВ',506,34,19,'#e0e3d2');
    text('13.02.13  /  ЭЛЕКТРООБОРУДОВАНИЕ И ЭЛЕКТРОХОЗЯЙСТВО',506,51,9,C.yellow);
    panel(816,13,136,47,C.shade);rect(821,18,126,37,C.deep);text('АСУ ТП',885,34,13,C.light);text('●  СИСТЕМА В НОРМЕ',885,49,8,C.green);
    panel(76,14,46,46,C.edge);disc(99,37,18,C.ink);disc(99,37,15,C.shade);grille(140,23,48,30);
    rect(0,66,1012,10,C.deep);rect(0,66,1012,2,C.steel);rect(0,74,1012,2,C.ink);
    for(let x=18;x<1012;x+=37){rect(x,69,2,2,C.light);rect(x+9,69,2,2,C.ink);}
    return canvas;
  }
  function buildStation(type){
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=228;g=canvas.getContext('2d');g.translate(160,172);
    if(type===0){
      shadow(-102,1,202,18);panel(-101,-10,203,18,C.edge);
      cabinet(-97,-122,61,113);cabinet(-33,-122,61,113,true);cabinet(31,-122,61,113);
      tray(-102,-137,201);cable([[-80,-138],[-80,-154],[-48,-154]],C.copper,4);
      extinguisher(-126,-69);
    }else if(type===1){
      bench(-92,-7,184);toolboard(-94,-91,117,63);
      panel(30,-89,58,66,C.edge);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const x=35+i*25,y=-80+j*26;panel(x,y,20,21,C.light);disc(x+10,y+11,6,C.edge);disc(x+7,y+11,1,C.ink);disc(x+13,y+11,1,C.ink);
      }
      cable([[-70,-29],[-70,-16],[-26,-16],[-26,-7]],C.copper,2);
      cable([[44,-30],[50,-15],[11,-15],[11,-7]],'#788652',2);
      rect(-77,-8,63,2,C.rubber);meter(37,-41,22,33);
      reel(111,4,15);disc(-13,-10,11,C.ink);disc(-13,-10,8,C.copper);disc(-13,-10,6,'#afac92');
      rect(-52,-15,21,4,C.red);rect(-32,-14,9,2,C.light);panel(68,-19,20,12,C.shade);
      text('L   N   PE',59,-31,6,C.ink);
    }else if(type===2){
      bench(-103,-7,206);panel(-94,-84,90,64,C.edge);rect(-89,-79,80,49,'#213d33');
      for(let x=-85;x<-12;x+=9)rect(x,-76,1,42,'#4c6a4b');for(let y=-72;y<-32;y+=8)rect(-86,y,74,1,'#4c6a4b');
      rect(-56,-20,9,10,C.edge);rect(-70,-11,36,3,C.ink);
      panel(1,-72,55,64,C.steel);gauge(17,-55);gauge(42,-55);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){rect(8+i*14,-33+j*7,8,4,C.ink);rect(9+i*14,-32+j*7,4,2,i===1?C.copper:C.green);}
      meter(66,-47,27,40);panel(-84,-29,22,20,C.steel);
      cable([[74,-8],[74,3],[53,3],[53,-8]],C.red,1);cable([[87,-8],[87,9],[30,9],[30,-7]],C.ink,1);
      rect(-37,-6,37,3,C.rubber);
    }else if(type===3){
      shadow(-111,10,224,17);panel(-111,-7,224,26,C.edge);stripes(-107,13,216);
      motor(-87,-48,54);motor(48,-48,39);
      panel(-20,-94,54,75,C.steel);rect(-15,-88,44,18,C.deep);gauge(7,-79);
      for(let i=0;i<3;i++){disc(-10+i*16,-56,4,C.ink);disc(-10+i*16,-56,2,i===2?C.red:C.green);}
      warning(7,-46,19);rect(-15,-24,44,3,C.ink);
      cable([[-37,-55],[-37,-68],[-21,-68]],C.rubber,4);cable([[34,-68],[69,-68],[69,-57]],C.rubber,4);
      for(const x of [-104,102]){panel(x,-71,7,62,C.yellow);rect(x+2,-65,2,42,C.ink);}
    }else{
      // The assembly station is a real cabinet beside a transformer, within one protected bay.
      shadow(-125,5,254,24);panel(-123,-12,249,27,C.edge);stripes(-119,10,241);
      panel(-104,-102,137,86,C.shade);panel(-99,-98,127,7,C.steel);
      for(let i=0;i<3;i++){
        const x=-84+i*36;panel(x-9,-84,28,56,C.deep);
        for(let j=0;j<13;j++){rect(x-6,-81+j*4,22,2,C.copper);rect(x-5,-81+j*4,20,1,'#d1a26d');}
        rect(x+1,-85,7,62,C.steel);rect(x+2,-84,2,60,C.light);
      }
      for(let i=0;i<4;i++){
        const x=-91+i*34;rect(x,-131,4,29,C.ink);
        for(let j=0;j<4;j++){rect(x-3,-126+j*6,10,3,C.copper);rect(x-1,-126+j*6,6,1,'#d1a88b');}
        rect(x,-135,4,5,C.steel);
      }
      cable([[-102,-105],[-112,-105],[-112,-35]],C.copper,4);
      cabinet(46,-101,60,90,true);warning(15,-110,16);
      rect(-95,-21,115,3,C.ink);text('ТМ · 100 / 10',-37,-13,7,C.light);
      fence(-127,-20,74);fence(48,-20,80);
      panel(-130,-76,5,57,C.yellow);line(-128,-73,-128,-24,C.light);
      panel(125,-76,5,57,C.yellow);line(127,-73,127,-24,C.light);
      panel(-51,-20,94,29,C.deep);warning(-37,-15,16);text('10 кВ',4,-3,9,C.yellow);
    }
    return canvas;
  }
  // These existing specialty hooks run before the shared engine creates the level.
  setupEMap = map => {
    for(let y=2;y<14;y++)for(let x=1;x<22;x++)map[y][x]=0;
    const block=(x,y,w,h)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)map[yy][xx]=1;};
    block(2,3,5,3);             // west switchgear
    block(9,2,7,3);             // fenced transformer and assembly cabinet
    block(9,7,5,2);             // central motor bed
    block(16,7,5,2);            // east installation bench
    block(3,10,5,2);            // diagnostic instruments
    block(18,2,3,3);            // northeast shelving and cable drums
    block(15,4,3,2);           // separate cable drums from the SOTA building
    block(1,12,2,1);block(19,12,2,2); // spool and tool trolley
    block(21,11,1,3);           // projecting eastern service riser
    for(const station of E_STATIONS)map[station.y][station.x]=0;
  };
  drawEFloor=()=>{};
  drawEWall=()=>{};
  drawEBackWall=()=>{};
  drawEProps=now=>{
    if(!background)background=buildRoom();
    g=window.ctx;g.save();g.imageSmoothingEnabled=false;g.drawImage(background,0,0);
    fan(99,37,11,now);rect(830,44,3,3,Math.sin(now*.001)>-.3?C.green:C.shade);g.restore();
  };
  window.STATION_RENDERERS.e=(type,done,hard,now)=>{
    if(!art.has(type))art.set(type,buildStation(type));
    g=window.ctx;g.save();g.imageSmoothingEnabled=false;
    // Keep bench widths close to the programming room's 124px desks.
    const scale=124/[203,184,206,224,249][type];
    g.scale(scale,scale);
    g.drawImage(art.get(type),-160,-172);
    if(type===0){
      for(let i=0;i<3;i++)rect(-87+i*64,-107,3,3,Math.sin(now*.001+i*2)>-.55?C.green:C.shade);
    }else if(type===1){text('230',48,-31,7,C.ink);}
    else if(type===2){
      needle(17,-55,now);needle(42,-55,now,2);text((229+Math.sin(now*.0007)*1.4).toFixed(1),79,-30,6,C.ink);
      for(let x=0;x<73;x++)rect(-85+x,-54+Math.sin(x*.25-now*.001)*10,1,1,'#9fb58a');
    }else if(type===3){
      fan(-87,-34,6,now);fan(48,-34,6,now);needle(7,-79,now);
      for(let i=0;i<2;i++)rect(-12+i*16,-58,3,3,Math.sin(now*.0012+i)>-.8?C.green:C.shade);
    }else{rect(56,-88,3,3,Math.sin(now*.0009)>-.5?C.green:C.shade);}
    if(done){rect(-52,21,104,2,C.green);}
    g.restore();
  };
})();
