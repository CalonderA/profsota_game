/* Integer-pixel thermal laboratory. Architecture and equipment are cached separately. */
(() => {
  'use strict';
  const P={ink:'#171e24',dark:'#273239',edge:'#526169',steel:'#859296',light:'#b7c0ba',paper:'#c7c2ac',copper:'#ab7953',orange:'#bd914a',red:'#a55043',blue:'#4b7184',green:'#8ca381'};
  const layout=[
    {type:0,x:5,y:11,title:'Контрольно-измерительные приборы и автоматика'},
    {type:1,x:18,y:4,title:'Теплоснабжение и тепловые сети'},
    {type:2,x:11,y:4,title:'Котельные установки и оборудование'},
    {type:3,x:4,y:4,title:'Теплотехнические расчёты и схемы'},
    {type:4,x:17,y:12,title:'Эксплуатация и обслуживание теплотехнического оборудования'}
  ];
  let g,background;const sprites=new Map();
  // Continuous projection between the lower floor (430) and the gallery (286).
  // Its inverse keeps mouse and touch destinations on the displayed floor.
  window.projectTsY=y=>y-24*Math.max(0,Math.min(1,(430-y)/144));
  window.unprojectTsY=y=>y<=262?y+24:y>=430?y:(y+430/6)/(7/6);
  function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function line(x,y,xx,yy,c,w=1){x=Math.round(x);y=Math.round(y);xx=Math.round(xx);yy=Math.round(yy);const dx=Math.abs(xx-x),dy=-Math.abs(yy-y),sx=x<xx?1:-1,sy=y<yy?1:-1;let e=dx+dy;for(;;){r(x,y,w,w,c);if(x===xx&&y===yy)break;const n=e*2;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}}
  function disc(x,y,n,c){for(let yy=-n;yy<=n;yy++){const xx=Math.floor(Math.sqrt(n*n-yy*yy));r(x-xx,y+yy,xx*2+1,1,c);}}
  function frame(x,y,w,h,c=P.steel){r(x+3,y+4,w,h,'#0c141b55');r(x+2,y+2,w,h,P.dark);r(x,y,w,h,P.ink);r(x+1,y+1,w-2,h-2,c);r(x+2,y+2,w-4,1,P.light);r(x+2,y+h-3,w-4,2,P.edge);for(const xx of [x+3,x+w-4])for(const yy of [y+3,y+h-4])r(xx,yy,1,1,P.ink);}
  function label(s,x,y,n=9,c=P.paper){
    g.save();g.font=`bold ${n>=8?Math.max(11,n):n}px "Trebuchet MS", sans-serif`;
    g.textAlign='center';g.textBaseline='alphabetic';
    g.strokeStyle='#101820';g.lineWidth=2;g.lineJoin='round';
    g.strokeText(s,Math.round(x),Math.round(y));
    g.fillStyle=c===P.paper?'#f0f2e7':c===P.copper?'#e4c397':c;
    g.fillText(s,Math.round(x),Math.round(y));g.restore();
  }
  function grain(x,y,w,h,seed=1){for(let i=0;i<w*h/42;i++){r(x+(i*73+seed*31)%w,y+(i*37+seed*19)%h,i%4===0?3:1,1,i%2?'#c7c7b818':'#0e151d2b');}}
  function shadow(x,y,w,h){r(x+5,y+3,w,h,'#10161c22');r(x+2,y+1,w-4,h-2,'#10161c44');r(x+6,y,w-12,h-3,'#0d141b55');}
  function pipe(points,color=P.red,w=7){for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[xx,yy]=points[i];line(x+2,y+3,xx+2,yy+3,'#10192055',w+3);line(x,y,xx,yy,P.ink,w+2);line(x+1,y+1,xx+1,yy+1,color,w);line(x+2,y+2,xx+2,yy+2,'#d7c9b655');const mx=Math.round((x+xx)/2),my=Math.round((y+yy)/2);if(x===xx)frame(mx-2,my,w+6,5,P.edge);else frame(mx,my-2,5,w+6,P.edge);}}
  function valve(x,y){disc(x,y,7,P.ink);disc(x,y,5,P.copper);disc(x,y,3,P.dark);line(x-5,y,x+5,y,P.copper);line(x,y-5,x,y+5,P.copper);r(x,y,2,2,P.light);}
  function vent(x,y,w=36,h=25){frame(x,y,w,h,P.edge);r(x+3,y+3,w-6,h-6,P.ink);for(let n=5;n<h-3;n+=4){r(x+4,y+n,w-8,1,P.steel);r(x+4,y+n+1,w-8,1,P.dark);}}
  function drawer(x,y,w=28){frame(x,y,w,11,P.edge);r(x+8,y+3,w-16,2,P.light);r(x+8,y+5,w-16,1,P.ink);}
  function desk(x,y,w){shadow(x,y+26,w,15);r(x+4,y+3,w-8,27,P.ink);for(const xx of [x+4,x+w-34]){drawer(xx,y+7);drawer(xx,y+19);r(xx+2,y+31,4,5,P.dark);}frame(x,y,w,7,P.light);r(x+2,y+3,w-4,2,'#929a98');grain(x+2,y+1,w-4,3,7);}
  function monitor(x,y,w=42,h=29){frame(x,y,w,h,P.edge);r(x+3,y+3,w-6,h-6,'#18292c');r(x+4,y+4,w-8,1,'#465652');r(x+w/2-2,y+h,4,5,P.steel);r(x+w/2-9,y+h+4,18,2,P.dark);}
  function graph(x,y,w,h,now,seed=0){for(let i=0;i<w;i++)r(x+i,y+h/2+Math.sin(i*.45+now*.0015+seed)*h*.22,1,1,'#9db99a');for(let xx=3;xx<w;xx+=8)r(x+xx,y+h-2,1,1,'#52685e');}
  function scheme(x,y,w,h){for(let n=0;n<3;n++){const yy=y+4+n*(h-8)/3;line(x+2,yy,x+w-3,yy,'#8ba5a1');for(let c=0;c<3;c++){const xx=x+5+c*(w-10)/3;r(xx,yy-2,4,5,'#527273');r(xx+1,yy-1,2,3,'#afbfac');}}line(x+w/2,y+1,x+w/2,y+h-3,'#6a918d');}
  function dial(x,y,now=0,seed=0){disc(x,y,10,P.ink);disc(x,y-1,8,P.steel);disc(x,y-2,6,'#d0cdbb');for(let i=0;i<6;i++){const a=2.5+i*.7;r(x+Math.cos(a)*5,y-2+Math.sin(a)*5,1,1,P.edge);}const a=-1+Math.sin(now*.0009+seed)*.14;line(x,y-2,x+Math.cos(a)*4,y-2+Math.sin(a)*4,P.red);r(x,y-2,1,1,P.ink);}
  function motor(x,y,open=false){shadow(x-4,y+24,51,9);frame(x,y,37,25,P.blue);for(let n=4;n<34;n+=4){r(x+n,y+3,1,19,'#203e51');r(x+n+1,y+3,1,17,'#7b9ca9');}frame(x+7,y-5,18,6,P.edge);disc(x,y+13,12,P.ink);disc(x,y+12,10,P.edge);disc(x,y+11,7,open?P.dark:P.blue);if(open){disc(x,y+11,4,P.copper);for(let i=0;i<4;i++)r(x-5+i*3,y+8,2,2,P.steel);}r(x+36,y+10,10,4,P.steel);frame(x-4,y+26,48,5,P.edge);}
  function plant(x,y){frame(x-8,y,17,17,P.edge);r(x-6,y+3,13,2,P.light);line(x,y,x,y-26,'#5d6e43',2);for(let i=0;i<6;i++){const side=i%2?1:-1;r(x+side*4-4,y-5-i*4,8,3,i%2?'#788851':'#4d6246');r(x+side*6-2,y-7-i*4,4,2,'#8e9b60');}}
  function rail(x,y,w){shadow(x,y+27,w,5);line(x,y,x+w,y,P.dark,3);line(x,y+1,x+w,y+1,P.orange,2);line(x,y+14,x+w,y+14,'#9d763e',2);for(let n=0;n<=w;n+=22){line(x+n,y,x+n,y+31,P.orange,2);r(x+n-2,y+29,7,3,P.edge);}}
  function lamp(x,y,w=68){frame(x,y,w,7,P.dark);r(x+4,y+4,w-8,2,'#e9ddbd');r(x+5,y+6,w-10,1,'#b5986a');for(let n=0;n<4;n++)r(x-9-n*7,y+9+n*7,w+18+n*14,7,'#e6b77304');}
  function fire(now){
    const t=now*.005;
    r(-20,-9,40,5,'#8f3b23');r(-19,-8,38,3,'#c5652b');
    for(let i=0;i<5;i++){
      const center=-14+i*7,height=16+Math.floor(6*Math.sin(t+i*1.7));
      // Tapered, bending silhouettes merge at the base into a continuous flame bed.
      for(let row=0;row<height;row++){
        const u=row/height,sway=Math.round(Math.sin(t*.8+i+u*3)*u*3);
        const half=Math.max(0,Math.floor(5*(1-u)));
        const x=center+sway,y=-7-row;
        r(x-half,y,half*2+1,1,'#bd5429');
        if(row<height-2){const hot=Math.max(0,half-1);r(x-hot,y,hot*2+1,1,'#e79a3d');}
        if(u<.52){const core=Math.max(0,Math.floor(2*(1-u/.52)));r(x-core,y,core*2+1,1,'#f0ce78');}
      }
    }
    for(let i=0;i<6;i++)r(-17+i*6,-6,3,1,(Math.floor(t)+i)%3?'#e4a34b':'#f1cc7b');
  }
  function buildBackground(){
    const canvas=document.createElement('canvas');canvas.width=1012;canvas.height=660;g=canvas.getContext('2d');r(0,0,1012,660,P.ink);
    for(let y=0;y<660;y+=22)for(let x=-44;x<1012;x+=44){const xx=x+(y/22%2)*22,wall=y<285,index=(x+44)/44%3;r(xx+1,y+1,43,21,wall?['#303a40','#343e43','#2d373d'][index]:['#454b4b','#4c504e','#424a4c'][index]);r(xx+2,y+2,40,1,wall?'#424b4e':'#626561');grain(xx+2,y+3,39,17,(x+44)/44+y);if(!wall&&(x+y)%88===0){line(xx+18,y+9,xx+25,y+10,'#252f3544');r(xx+27,y+10,4,1,'#89908633');}}
    r(0,0,1012,79,'#202a33');frame(0,76,1012,8,P.edge);frame(294,8,412,54,P.edge);r(298,12,404,46,'#18232b');label('СОТА · ЛАБОРАТОРИЯ ТС',500,35,20,'#d1d3cb');label('13.02.02 / ТЕПЛОСНАБЖЕНИЕ И ТЕПЛОТЕХНИКА',500,53,8,P.copper);
    frame(723,12,109,47,P.edge);r(727,16,101,39,P.dark);label('АСУ ТП',778,34,13,'#8eaaa9');label('SCADA',778,50,10,P.paper);
    // One continuous upper storey, with a thick front edge and supporting columns.
    shadow(44,285,924,69);
    r(44,164,924,121,'#505b5b');
    for(let y=166;y<284;y+=15)for(let x=46;x<966;x+=33){
      r(x,y,31,13,(x+y)%3?'#505b5b':'#56605e');
      r(x,y,31,1,'#727c752d');grain(x+2,y+2,27,9,x+y);
    }
    for(const [x,w]of [[132,308],[572,396]]){
      frame(x,282,w,10,P.edge);r(x+2,293,w-4,44,'#202d36');r(x+3,294,w-6,3,'#101b24');
      r(x+3,334,w-6,3,'#667379');
      for(let xx=x+16;xx<x+w-10;xx+=68){r(xx,297,4,35,'#35464f');r(xx+1,298,1,32,'#65767b');}
    }
    for(const x of [144,371,629,936]){frame(x,338,12,47,P.edge);r(x+3,341,5,40,'#293b45');}
    pipe([[856,5],[856,29],[975,29],[975,176]],P.red);pipe([[997,91],[947,91],[947,271]],P.blue);pipe([[123,3],[123,39],[108,39]],P.copper);pipe([[386,85],[386,112],[557,112],[557,137]],P.red);
    r(904,4,5,302,P.ink);r(905,4,2,302,P.edge);for(let y=12;y<300;y+=25)r(902,y,8,2,P.steel);
    vent(335,304);vent(642,304);
    // Central technical stair joins the same gallery as the narrow left stair.
    // Landings remain wide enough for the existing walking grid.
    r(438,289,136,137,P.ink);
    for(let i=0;i<9;i++){
      const y=291+i*15;
      r(440,y,132,11,i%2?'#56615e':'#515c5b');grain(442,y+2,128,7,i+8);
      r(440,y,132,2,P.steel);r(440,y+11,132,4,'#28373f');
    }
    line(438,291,438,425,P.orange,2);line(574,291,574,425,P.orange,2);
    frame(126,103,120,72,P.edge);r(130,107,112,64,'#26343b');r(132,109,108,1,P.steel);r(119,103,5,157,P.dark);r(120,105,1,154,P.light);
    for(let row=0;row<2;row++)for(let i=0;i<10;i++){const x=61+i*5,y=126+row*25;r(x,y,4,21,[P.paper,P.blue,P.copper][i%3]);r(x+1,y+4,2,4,P.dark);}frame(55,118,61,5,P.edge);frame(55,171,61,5,P.edge);
    // Extend the interior into the former window recess instead of adding a wall strip.
    for(let y=87;y<614;y+=22){
      const color=y<164?'#343e43':y<285?'#505b5b':'#4c504e';
      r(7,y,37,21,color);r(8,y+1,35,1,'#727c752d');grain(9,y+3,32,16,y);
    }
    // The full-width left stair reaches a generous first-floor landing.
    r(8,281,122,156,P.ink);
    for(let i=0;i<12;i++){
      frame(11,281+i*13,114,10,P.edge);r(13,283+i*13,110,2,P.light);
      r(13,290+i*13,110,3,'#18232c');grain(15,285+i*13,105,4,i+20);
    }
    for(const x of [8,127]){line(x,266,x,438,P.dark,4);line(x+1,265,x+1,437,P.orange,2);for(let y=269;y<438;y+=26)r(x-1,y,5,2,P.light);}
    for(let y=436;y<560;y+=22)for(let x=8;x<133;x+=31){
      r(x,y,29,20,(x+y)%3?'#4c5351':'#454d4e');r(x+1,y+1,27,1,'#79807633');grain(x+2,y+3,25,15,x+y);
    }
    r(10,436,118,2,P.steel);r(10,439,118,2,P.dark);
    label('1 ЭТАЖ',70,531,9,P.paper);
    line(58,541,70,547,P.orange,2);line(70,547,82,541,P.orange,2);
    vent(181,18,43,39);vent(237,24,39,25);
    for(const [x,y,w]of [[132,91,70],[460,91,83],[773,97,66],[190,352,66],[758,393,66]])lamp(x,y,w);
    pipe([[920,351],[944,351],[944,560]],P.red);pipe([[931,364],[956,364],[956,584]],P.blue);valve(942,385);
    // Service notices, conduit and storage stay against the walls.
    frame(675,353,37,26,P.edge);r(678,356,31,20,P.paper);label('ТО',693,366,8,P.dark);r(682,371,21,1,P.edge);
    frame(882,414,27,51,P.edge);r(886,420,19,36,P.dark);for(let i=0;i<3;i++){r(889,425+i*10,13,6,P.copper);r(893,426+i*10,5,2,P.paper);}
    line(680,340,680,378,P.ink,4);line(681,340,681,378,P.edge,2);
    for(const x of [349,900])vent(x,612,83,25);for(const [x,y]of [[70,490],[374,576],[635,610],[956,584]])plant(x,y);
    frame(47,578,90,36,P.edge);r(52,583,80,12,P.dark);r(52,599,38,10,'#3d4d57');r(94,599,38,10,'#3d4d57');
    label('К СОТЕ',506,471,10,P.copper);
    for(let i=0;i<3;i++){line(495,477+i*5,506,483+i*5,P.orange,2);line(506,483+i*5,517,477+i*5,P.orange,2);}
    r(4,0,3,660,P.edge);r(1005,0,5,660,P.edge);return canvas;
  }
  function stationArt(type){
    const canvas=document.createElement('canvas');canvas.width=260;canvas.height=198;g=canvas.getContext('2d');g.translate(130,145);
    if(type===2){
      shadow(-100,13,210,24);frame(-91,11,187,12,P.edge);rail(-76,-88,131);
      pipe([[-56,-64],[-56,-80],[-76,-85]],P.edge,12);frame(-78,-85,19,3,P.steel);
      const bands=['#58656e','#7c8990','#a0aaa9','#8c989b','#78858b','#65747c','#4d5d68'];r(-88,-72,150,78,P.ink);r(-92,-62,158,58,P.ink);for(let i=0;i<bands.length;i++){const inset=i===0||i===6?8:2;r(-90+inset,-70+i*11,154-inset*2,11,bands[i]);}
      for(const x of [-70,42]){r(x,-69,6,73,P.edge);r(x+1,-69,1,73,P.light);for(let y=-66;y<2;y+=10)r(x+3,y,2,2,P.ink);}grain(-77,-66,110,66,7);frame(-28,-46,56,50,P.dark);r(-22,-40,44,37,'#302723');r(-20,-38,40,2,'#906844');
      pipe([[-44,-37],[-44,5]],P.red,4);frame(69,-77,31,89,P.edge);r(73,-72,23,25,'#142527');scheme(75,-70,19,21);for(let n=0;n<4;n++){frame(75,-38+n*10,6,6,P.orange);frame(87,-38+n*10,6,6,P.dark);}motor(44,-18);r(47,-21,31,3,P.red);rail(-102,-77,13);for(let y=-73;y<12;y+=10)r(-101,y,11,2,P.steel);label('КВ-02',-48,-50,6,P.dark);
    }else if(type===1){
      shadow(-80,12,177,21);frame(-83,14,178,9,P.edge);pipe([[-76,-8],[-76,-67],[25,-67],[25,-5]],P.red);pipe([[78,-5],[78,-48],[41,-48]],P.blue);frame(8,-91,37,100,P.edge);r(13,-86,27,87,'#35576b');for(let y=-84;y<0;y+=4){r(14,y,25,1,'#849da7');r(15,y+2,24,1,'#213a4d');}for(const x of [8,41])for(const y of [-88,-1])r(x,y,3,3,P.copper);motor(-64,-21);pipe([[-54,-26],[-54,-45]],P.copper,4);valve(-74,-49);valve(76,-23);frame(-30,-15,29,24,P.edge);r(-26,-11,21,4,P.ink);label('Н-01',-15,3,6,P.paper);
    }else if(type===3){
      desk(-68,-3,140);monitor(-66,-51,43,32);monitor(-17,-48,45,29);frame(-63,-91,127,33,P.edge);r(-59,-87,119,25,'#bdbaa5');scheme(-55,-85,109,21);r(-26,4,41,6,P.dark);for(let i=0;i<10;i++)r(-23+i*4,5,2,1,P.steel);for(let i=0;i<4;i++){r(35+i*2,-5-i*2,21,11,P.paper);r(38+i*2,-3-i*2,13,1,'#7b8275');}frame(77,-69,22,84,P.edge);for(let i=0;i<5;i++){r(80,-64+i*14,16,11,P.dark);r(82,-62+i*14,3,8,[P.copper,P.paper,P.blue][i%3]);}r(-10,11,25,17,P.ink);frame(-12,8,29,14,P.edge);r(-2,23,4,10,P.steel);r(-14,32,29,2,P.ink);
    }else if(type===0){
      desk(-71,-2,142);frame(-65,-80,81,70,P.edge);r(-61,-76,73,62,'#414e54');pipe([[-52,-24],[1,-24]],P.edge,4);for(const x of [-50,-25,0]){pipe([[x,-24],[x,-52]],x===-25?P.red:P.edge,3);frame(x-3,-38,8,8,P.copper);}monitor(22,-54,42,29);frame(27,-15,35,13,P.edge);r(31,-12,19,5,'#263a3b');frame(-99,-61,20,74,P.edge);for(let i=0;i<4;i++){r(-96,-56+i*16,14,12,P.dark);r(-94,-52+i*16,8,3,P.copper);}frame(77,-51,21,64,P.edge);for(let i=0;i<3;i++){r(81,-46+i*17,13,12,'#cec7b0');r(86,-43+i*17,3,6,P.red);}label('4–20 mA',-24,-68,6,P.paper);
    }else{
      // Maintenance bench: every part rests on a support or hangs from the board.
      shadow(-108,28,216,13);
      frame(-108,-76,27,108,P.edge);r(-104,-72,19,98,'#35454d');
      for(let i=0;i<6;i++)r(-102,-68+i*4,15,1,P.steel);
      line(-86,-35,-86,-19,P.light,2);r(-103,20,17,2,P.dark);
      frame(-75,-83,145,48,P.edge);r(-71,-79,137,40,'#283b3e');
      for(let y=-75;y<-40;y+=7)for(let x=-67;x<64;x+=8)r(x,y,1,1,'#506366');
      for(let i=0;i<5;i++){
        const x=-62+i*13,top=-71+(i%2)*3;
        r(x-1,top-4,3,2,P.copper);line(x,top,x,top+22,P.steel,2);
        disc(x,top,3,P.light);disc(x,top,1,P.dark);
        r(x-2,top+20,5,5,P.light);r(x-1,top+23,3,3,'#283b3e');
      }
      r(7,-73,1,31,P.edge);frame(16,-73,44,29,P.dark);
      r(20,-69,36,21,'#142d31');scheme(22,-67,32,17);
      r(21,-40,15,2,P.light);r(42,-40,12,2,P.copper);
      // Heavy worktop and two aligned drawer pedestals.
      r(-75,4,151,27,P.ink);
      for(const x of [-73,42]){
        frame(x,5,32,26,P.edge);drawer(x+2,7,28);drawer(x+2,19,28);
        r(x+3,31,5,4,P.ink);r(x+24,31,5,4,P.ink);
      }
      r(-40,25,81,4,P.dark);r(-39,25,79,1,P.steel);
      frame(-78,-3,157,8,P.steel);r(-76,-2,153,2,'#c4c9bd');
      r(-76,3,153,2,P.dark);
      // Motor on bolted feet, with a guarded coupling and shaft bearing.
      frame(-62,-9,88,6,P.edge);r(-55,-13,7,5,P.steel);r(-27,-13,7,5,P.steel);
      frame(-56,-34,40,23,P.blue);
      for(let x=-51;x<-20;x+=4){r(x,-31,1,17,'#90aab0');r(x+1,-30,1,17,'#294a59');}
      frame(-46,-40,19,7,P.edge);r(-43,-38,12,2,P.steel);
      disc(-56,-23,12,P.ink);disc(-56,-24,10,P.edge);
      disc(-56,-24,7,P.blue);disc(-56,-24,4,P.dark);disc(-56,-24,2,P.steel);
      r(-15,-25,27,5,P.ink);r(-15,-24,27,2,P.light);
      frame(-10,-30,15,15,P.copper);
      for(let x=-7;x<3;x+=3)r(x,-28,1,10,'#604633');
      frame(11,-30,11,20,P.edge);disc(16,-23,5,P.ink);disc(16,-23,3,P.steel);
      for(const x of [-58,-23,15])r(x,-7,2,2,P.light);
      // Sloped control console remains separate from the mechanical assembly.
      frame(34,-26,34,22,P.edge);r(37,-23,28,16,P.dark);
      r(39,-21,14,6,'#183b3a');r(41,-19,9,2,P.green);
      disc(59,-18,3,P.ink);disc(59,-18,2,P.red);
      for(const x of [41,48,57]){r(x,-11,4,3,P.ink);r(x,-11,3,2,x===57?P.copper:P.light);}
      frame(85,-35,23,67,P.edge);
      for(let i=0;i<5;i++)drawer(87,-31+i*12,19);
      r(88,32,4,3,P.ink);r(101,32,4,3,P.ink);
    }
    // Small abrasions and edge wear are baked into the equipment, never randomized per frame.
    grain(-65,-28,128,26,type+2);
    for(let i=0;i<6;i++)r(-51+i*19,-1,3,1,'#d1c8ac55');
    return canvas;
  }
  window.setupTsMap=map=>{
    for(let x=10;x<=12;x++)map[8][x]=0;
    for(let y=4;y<=13;y++)map[y][0]=0;
    // The rear masonry is solid across the gaps between all three upper stations.
    for(let y=2;y<=3;y++)for(let x=1;x<map[y].length-1;x++)map[y][x]=1;
    for(const station of WORKSTATION_DEFS.ts){
      Object.assign(station,layout.find(s=>s.type===station.type));
      // Equipment bodies fill five tiles behind the accessible front interaction tile.
      for(let dx=-2;dx<=2;dx++)map[station.y-1][station.x+dx]=1;
    }
    // Gallery fascia: stairs at the left and a wide open central approach.
    for(let x=3;x<=9;x++)map[7][x]=1;for(let x=13;x<=21;x++)map[7][x]=1;
    // Both stair flights connect only through their top and bottom landings.
    for(let y=7;y<=9;y++){
      // Left stair spans columns 0–2; the room boundary is its outer side guard.
      map[y][0]=0;
      for(const x of [3,9,13])map[y][x]=1;
    }
  };
  window.drawTsRoom=now=>{
    if(!background)background=buildBackground();g=window.ctx;g.save();g.imageSmoothingEnabled=false;g.drawImage(background,0,0);disc(201,37,15,P.ink);disc(201,37,13,P.edge);disc(201,37,10,P.dark);for(let i=0;i<4;i++){const a=now*.00065+i*Math.PI/2;line(201,37,201+Math.cos(a)*9,37+Math.sin(a)*9,P.steel,3);}disc(201,37,3,P.light);r(739,44,3,3,Math.sin(now*.001)>0?P.green:'#4b5f50');g.restore();
  };
  // Foreground rails occlude the feet on the gallery edge, strengthening the height cue.
  window.drawTsForeground=()=>{
    g=window.ctx;g.save();
    for(const [x,w]of [[132,308],[572,396]]){
      rail(x,291,w);
      r(x,318,w,4,P.dark);r(x,318,w,1,P.steel);
      for(let xx=x+7;xx<x+w-4;xx+=11){r(xx,296,1,20,'#987d4e');r(xx+1,296,1,20,'#222d32');}
      // Steel kickplate at the bottom of each fence section.
      r(x+2,313,w-3,5,'#53615f');r(x+2,313,w-3,1,'#889187');
    }
    // Close the right-hand gallery edge beside the vertical service pipes.
    line(968,164,968,291,P.dark,4);line(969,164,969,291,P.orange,2);
    line(954,164,954,291,'#9d763e',2);
    for(let y=164;y<=291;y+=21){
      line(954,y,970,y,P.dark,3);line(955,y,969,y,P.orange,1);
      r(965,y-2,7,5,P.edge);r(966,y-1,5,1,P.light);
    }
    // Continuous side guards prevent a visual gap along either staircase.
    for(const x of [8,128,438,574]){
      const bottom=x<132?438:428;
      line(x,287,x,bottom,P.dark,4);line(x+1,286,x+1,bottom-1,P.orange,2);
      for(let y=291;y<bottom-9;y+=22){r(x-1,y,5,10,P.edge);r(x,y,1,9,P.light);}
      r(x-2,bottom-3,8,4,P.edge);r(x-1,bottom-3,6,1,P.light);
    }
    g.restore();
  };
  window.registerStationRenderer('ts',(type,done,hard,now)=>{
    if(!sprites.has(type))sprites.set(type,stationArt(type));g=window.ctx;g.save();g.scale(0.62,0.62);g.imageSmoothingEnabled=false;g.drawImage(sprites.get(type),-130,-145);
    if(type===2){fire(now);dial(-45,-51,now,2);r(89,-37,3,3,Math.sin(now*.0015)>0?P.green:P.dark);}
    else if(type===1){dial(-56,-56,now,1);dial(-29,-56,now,4);}else if(type===0){for(const [i,x]of [-50,-25,0].entries())dial(x,-52,now,i);graph(26,-50,34,21,now);}else if(type===3){graph(-62,-47,35,24,now);graph(-13,-44,37,21,now,2);}else r(60,-47,2,2,Math.sin(now*.0012)>0?P.green:P.dark);
    if(done)r(-48,25,96,2,P.green);g.restore();
  });
})();
