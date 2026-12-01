/* KIP laboratory. World coordinates match the five existing interactive stations. */
(() => {
  'use strict';
  const steel = '#7d98aa', cyan = '#67e8f9', gold = '#fbbf24';
  let g, background;
  function box(x,y,w,h,color,edge) {
    g.fillStyle=color; g.fillRect(x,y,w,h);
    if(edge){g.strokeStyle=edge;g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);}
  }
  function line(points,color,width=2){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  }
  function text(value,x,y,size=10,color='#e2edf5'){
    g.save();g.font=`bold ${size>=8?Math.max(11,size):size}px "Trebuchet MS", sans-serif`;
    g.textAlign='center';g.textBaseline='alphabetic';
    g.strokeStyle='#101820';g.lineWidth=2;g.lineJoin='round';g.strokeText(value,Math.round(x),Math.round(y));
    g.fillStyle=color;g.fillText(value,Math.round(x),Math.round(y));g.restore();
  }
  function circle(x,y,r,color,edge){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=1.5;g.stroke();}
  }
  function panel(x,y,w,h){
    box(x+3,y+4,w,h,'#07131e88');box(x,y,w,h,'#243b4d','#668396');
    box(x+3,y+3,w-6,h-6,'#0a1825','#314f64');
    for(const px of [x+3,x+w-4])for(const py of [y+3,y+h-4])box(px,py,1,1,'#d2e0e9');
  }
  function pipe(points,yellow=false){
    line(points,'#07101a',12);line(points,yellow?'#92600c':'#385367',9);
    line(points,yellow?'#e8a80d':'#849dac',6);line(points.map(([x,y])=>[x,y-2]),yellow?'#ffdc63':'#c6d9df',1.5);
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i];box(x-3,y-6,6,12,'#344b59','#a1b6bf');
    }
  }
  function vent(x,y,w=35,h=27){
    panel(x,y,w,h);for(let n=5;n<h-3;n+=4)box(x+5,y+n,w-10,1,'#7590a2');
  }
  function plant(x,y){
    box(x-10,y+3,20,22,'#536d7f','#a2bac7');box(x-12,y,24,5,'#a0b5c2');
    line([[x,y],[x,y-40]],'#528d2f',2);
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,ly=y-8-i*5;
      line([[x,ly+8],[x+side*9,ly]],'#54892b',2);
      g.fillStyle=i%3?'#76b837':'#b2d64c';g.beginPath();g.ellipse(x+side*10,ly,7,3,side*.8,0,Math.PI*2);g.fill();
    }
  }
  function monitor(x,y,w=43,h=29,scheme=false,phase=0){
    panel(x,y,w,h);box(x+4,y+4,w-8,h-8,'#031924');
    if(scheme){
      for(let r=0;r<3;r++){
        const sy=y+8+r*6;line([[x+8,sy],[x+w-8,sy]],cyan,.8);
        for(let c=0;c<3;c++){box(x+12+c*10,sy-2,3,4,'#143647',cyan);}
      }
      line([[x+w/2,y+6],[x+w/2,y+h-6]],'#30b9cf',1);
    }else{
      g.strokeStyle='#1c3941';g.lineWidth=.5;
      for(let i=8;i<w-4;i+=7)line([[x+i,y+5],[x+i,y+h-5]],'#173d41',.5);
      const points=[];for(let i=0;i<w-10;i++)points.push([x+5+i,y+h/2+Math.sin(i*.5+phase)*h*.23]);
      line(points,'#6ae77c',1);
    }
    box(x+w/2-2,y+h,4,6,steel);box(x+w/2-10,y+h+5,20,3,'#233c50','#617a8b');
  }
  function gauge(x,y,r=9){
    circle(x,y,r+2,'#334f60','#93abb9');circle(x,y,r,'#edf3e6','#132a3b');
    for(let i=0;i<7;i++){
      const a=Math.PI*.75+i*Math.PI*.25;
      line([[x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7],[x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9]],'#425564',.7);
    }
    line([[x,y],[x+r*.45,y-r*.55]],'#d83139',1.4);circle(x,y,1.3,'#172a35');
  }
  function bench(w=172){
    g.fillStyle='#030b1377';g.beginPath();g.ellipse(5,39,w*.57,11,0,0,Math.PI*2);g.fill();
    box(-w/2+4,8,w-8,32,'#101f2d','#3a5567');
    for(const x of [-w/2+5,w/2-12]){box(x,4,7,35,'#49667a','#8aa1ad');box(x,17,7,5,gold);}
    box(-w/2,-3,w,10,'#59768c','#b1c6d2');box(-w/2+2,-3,w-4,3,'#c0d2dc');
    for(const x of [-w/2+13,w/2-42])for(let i=0;i<2;i++){
      const y=12+i*12,shade=g.createLinearGradient(0,y,0,y+10);
      shade.addColorStop(0,'#8394a2');shade.addColorStop(.2,'#516878');shade.addColorStop(1,'#293c4d');
      box(x,y,29,10,shade,'#8297a6');box(x+10,y+3,11,2,'#e1e8ec');box(x+10,y+5,11,1,'#172733');
    }
    for(const x of [-w/2+5,w/2-12])for(let y=12;y<34;y+=9)line([[x,y+4],[x+6,y]],gold,3);
  }
  function backgroundLayer(){
    const c=document.createElement('canvas');c.width=1012;c.height=660;g=c.getContext('2d');
    box(0,0,1012,660,'#0b1b29');
    for(let y=0;y<660;y+=44)for(let x=0;x<1012;x+=44){
      const shade=(x/44+y/44)%3;
      box(x+1,y+1,42,42,['#1a3041','#1e3547','#20394b'][shade]);
      line([[x+1,y+42],[x+1,y+1],[x+42,y+1]],'#45617655',1);
    }
    const light=g.createLinearGradient(0,70,1012,660);light.addColorStop(0,'#20597844');light.addColorStop(1,'#07111c66');
    box(0,0,1012,660,light);
    box(0,0,1012,82,'#101f2de6');box(0,77,1012,7,'#3b5669','#0a1723');
    pipe([[32,102],[32,30],[127,30],[127,6]],true);
    pipe([[865,6],[865,30],[982,30],[982,125]],true);
    pipe([[285,644],[285,633],[960,633],[960,612],[1004,612]],true);
    pipe([[853,0],[853,48],[964,48]],false);
    vent(184,17);vent(233,17);vent(364,105);vent(356,566);vent(846,566);
    panel(327,10,374,54);text('СОТА · ЛАБОРАТОРИЯ КИП',514,35,18);
    text('15.01.37 / НАЛАДКА ПРИБОРОВ И АВТОМАТИКИ',514,53,8,cyan);
    panel(720,12,111,48);text('АСУ ТП',775,32,13,cyan);text('● SCADA',775,49,10,'#89e6a0');
    for(const x of [166,474,782]){
      const pool=g.createRadialGradient(x+32,82,5,x+32,120,135);
      pool.addColorStop(0,'#ffd48a24');pool.addColorStop(1,'#ffd48a00');box(x-105,80,274,190,pool);
      box(x-4,76,72,6,'#193749','#79b9d0');
      g.shadowColor='#ffc64e';g.shadowBlur=18;box(x,77,64,3,'#fff4b0');g.shadowBlur=0;
    }
    // Window wall, bookcase and maintenance equipment stay outside the main aisle.
    box(5,97,29,488,'#102636','#6e8e9f');
    for(let y=106;y<570;y+=67){box(9,y,20,59,'#3594bc','#80dcf7');box(11,y+2,4,54,'#83daf066');}
    g.save();g.translate(-14,0);
    panel(61,101,76,83);text('БИБЛИОТЕКА',99,97,8);
    for(let r=0;r<2;r++)for(let i=0;i<10;i++){
      const x=67+i*6,y=110+r*33;
      box(x,y,4,25,['#34b4dc','#d56e6d','#d1ae55','#75ad6c'][i%4]);box(x,y+4,4,2,'#dae5d6');
    }
    g.restore();
    panel(889,107,80,56);
    for(let i=0;i<5;i++){
      const x=899+i*13;line([[x,118],[x,151]],steel,3);circle(x,119,3,'#142c3a',steel);box(x-2,140,4,10,i%2?gold:'#36b5dc');
    }
    for(let i=0;i<2;i++){box(891,174+i*17,47,15,'#4b6576','#8aa1ad');box(911,179+i*17,10,2,'#152a39');}
    plant(76,414);plant(972,532);plant(535,599);
    // Keep the lounge in the gap between station rows, clear of their nameplates.
    for(let i=0;i<2;i++){
      box(43,292+i*34,83,28,'#162838','#667f90');box(48,294+i*34,73,10,'#526c82');
      for(let j=0;j<2;j++)box(50+j*35,307+i*34,32,10,'#3c576e','#738d9f');
    }
    box(142,320,62,13,'#6c899c','#b8d1db');monitor(161,294,25,22,false);text('ПЕРЕЗАПУСК',174,352,8);
    panel(408,515,196,40);text('КИП',506,543,25,'#c7d4dd');
    for(const x of [416,565])for(let i=0;i<3;i++)line([[x+i*10,549],[x+18+i*10,522]],gold,5);
    box(0,0,7,660,'#506f83');box(1005,0,7,660,'#506f83');box(0,654,1012,6,'#536e80');
    return c;
  }
  window.setupKipMap = map => {for(let x=10;x<=12;x++)map[8][x]=0;};
  window.drawKipRoom = () => {
    if(!background)background=backgroundLayer();
    window.ctx.drawImage(background,0,0);
  };
  // Metal instrument cases use a lit top, shaded side and recessed front panel.
  function instrument(x,y,w,h,face='#c0c6c5'){
    box(x+3,y+4,w,h,'#030a1155');
    box(x+4,y-4,w-2,4,'#d7dfdc');box(x+w,y-2,5,h+2,'#3b4e59');
    box(x,y,w,h,face,'#172a36');box(x+2,y+2,w-4,2,'#eef2e466');
    box(x+2,y+h-3,w-4,2,'#566975');
    for(const xx of [x+3,x+w-4])for(const yy of [y+5,y+h-6]){
      circle(xx,yy,1.1,'#465662');line([[xx-.7,yy],[xx+.7,yy]],'#d2dcd9',.6);
    }
    box(x+5,y+h,5,3,'#101b25');box(x+w-10,y+h,5,3,'#101b25');
  }
  function lead(points,color){
    g.save();g.lineJoin='round';g.lineCap='round';
    line(points,'#09131d',3);line(points,color,1.5);
    for(const [x,y]of [points[0],points[points.length-1]])circle(x,y,1.8,color,'#14222b');
    g.restore();
  }
  function dialKnob(x,y,r=3){
    circle(x+1,y+1,r+1,'#283842');circle(x,y,r,'#b7c3c4','#465b66');
    line([[x,y-r+1],[x,y-1]],'#263741',1);
  }
  function scopeUnit(x,y,w=62,h=38,phase=0){
    instrument(x,y,w,h);
    const sw=w*.61,sh=h-12;
    box(x+6,y+5,sw,sh,'#263941','#52656c');box(x+8,y+7,sw-4,sh-4,'#101e23');
    for(let xx=12;xx<sw;xx+=6)line([[x+xx,y+8],[x+xx,y+sh+2]],'#294342',.5);
    for(let yy=11;yy<sh+3;yy+=5)line([[x+9,y+yy],[x+sw+3,y+yy]],'#294342',.5);
    const points=[];for(let i=0;i<sw-7;i++)points.push([x+9+i,y+7+(sh-4)/2+Math.sin(i*.32+phase)*sh*.25]);
    line(points,'#a4d48a',1);
    for(const dx of [w-13,w-6]){dialKnob(x+dx,y+12,2.4);dialKnob(x+dx,y+24,2.2);}
    for(let i=0;i<3;i++){circle(x+10+i*12,y+h-4,2,'#111d26','#93a5a9');}
    box(x+w-17,y+4,11,2,'#344e5a');box(x+8,y+h-2,13,1,'#5d7983');
  }
  function terminalStrip(x,y,count){
    box(x-2,y-2,count*5+4,11,'#627b84','#bac8c5');
    for(let i=0;i<count;i++){
      box(x+i*5,y,4,7,i%3===0?'#ada57c':'#86968e','#3c535b');
      circle(x+i*5+2,y+2,1,'#263945');box(x+i*5+1,y+5,2,1,'#dae3d0');
    }
  }
  function valveWheel(x,y){
    circle(x,y,5,'#233c47','#ab6050');circle(x,y,3,'#263f4a');
    line([[x-4,y],[x+4,y]],'#d48462',1);line([[x,y-4],[x,y+4]],'#d48462',1);circle(x,y,1.5,'#b7b7a0');
  }
  window.registerStationRenderer('kip',(type,done,hard,now)=>{
    g=window.ctx;g.save();
    const scale=124/(type===4?180:172);
    g.scale(scale,scale);
    const phase=now*.0015;
    bench(type===4?180:172);
    // Brushed steel worktop, inset rubber mat and grounded frame.
    box(-83,-6,166,5,'#b2c2c6','#4f6772');box(-79,-4,158,1,'#e1e9e3');
    box(-73,-7,146,2,'#263d42');
    for(const x of [-76,73]){circle(x,2,1.3,'#d7ddd4');box(x-1,12,2,22,'#647985');}
    for(let i=0;i<5;i++)box(-19+i*7,15,4,1,'#314955');
    if(type===0){
      // Bench oscilloscope, regulated power supply and handheld multimeter.
      instrument(-64,-94,124,39,'#798b8d');
      box(-58,-89,112,27,'#b7b9aa','#425d65');
      for(let row=0;row<3;row++){
        line([[-51,-82+row*8],[46,-82+row*8]],'#687b78',.7);
        for(let i=0;i<5;i++)box(-43+i*20,-84+row*8,6,4,'#d4d7c6','#536c70');
      }
      box(-56,-54,5,45,'#536976');box(50,-54,5,45,'#536976');
      scopeUnit(-76,-48,66,39,phase);
      instrument(-4,-43,43,34,'#a4b0b0');
      box(2,-37,24,12,'#172a2c','#657976');text('24.00',14,-28,6,'#b3d89c');
      box(2,-22,23,2,'#536b72');dialKnob(8,-16,3);dialKnob(21,-16,3);
      for(let i=0;i<4;i++)box(30,-36+i*5,4,1,'#3e5660');
      circle(30,-15,2,'#a65242');circle(36,-15,2,'#1b2b35');
      instrument(49,-44,27,36,'#ba9b57');box(53,-39,19,10,'#bac8ac','#465952');
      text('20.00',62,-32,5,'#233c3c');dialKnob(62,-20,6);circle(56,-12,1.5,'#172735');circle(67,-12,1.5,'#a34e40');
      lead([[30,-15],[34,-3],[47,0],[56,-12]],'#ab5145');
      lead([[67,-12],[72,4],[33,7],[-25,-9]],'#334a58');
      lead([[-54,-13],[-63,-1],[-45,3],[-37,-9]],'#758b91');
    }else if(type===1){
      // A pressure/flow test loop with flanges, shutoff valves and a PLC panel.
      box(-77,-8,143,6,'#536b76','#b7c8ca');
      pipe([[-65,-10],[-65,-48],[-26,-48],[-26,-10]]);
      for(const x of [-65,-26]){box(x-5,-31,10,5,'#a7b3b0','#45616b');valveWheel(x,-36);}
      pipe([[-26,-52],[-26,-63]]);gauge(-26,-74,10);
      const glass=g.createLinearGradient(-7,0,23,0);
      glass.addColorStop(0,'#415b65');glass.addColorStop(.25,'#adc0bd');glass.addColorStop(.4,'#49666c');glass.addColorStop(1,'#1e3741');
      box(-7,-64,30,51,glass,'#b3c9c8');box(-4,-46,24,30,'#337e8b');
      box(-3,-61,2,45,'#c8e5df88');box(16,-59,1,39,'#b0d7d2');
      for(let i=0;i<6;i++)box(6,-56+i*6,7,1,'#cfddd3');
      for(const y of [-68,-16]){box(-12,y,40,6,'#8fa2a8','#d1d9d3');for(const x of [-9,22])circle(x,y+3,1,'#304955');}
      pipe([[24,-11],[46,-11],[46,-32],[65,-32]]);valveWheel(46,-26);
      instrument(35,-52,32,17,'#788c91');box(41,-47,19,7,'#162a2f');text('1.60',50,-42,5,'#bed2a8');
      instrument(76,-89,34,89,'#a3afad');box(80,-83,26,24,'#243f49');
      box(83,-80,20,17,'#13282e');text('PLC',93,-70,5,'#a1cfb8');
      for(let i=0;i<3;i++){box(81,-52+i*12,24,9,'#51676d','#344e58');for(let j=0;j<4;j++)circle(84+j*5,-48+i*12,.8,j===i?'#86b78d':'#b4b8a4');}
      terminalStrip(82,-11,4);lead([[83,-7],[72,4],[29,2],[23,-11]],'#647c7f');
    }else if(type===2){
      // Ribbed motor, fan guard, shaft coupling, gearbox and variable-frequency drive.
      box(-77,-9,152,7,'#6c818c','#b2c0c3');
      const metal=g.createLinearGradient(0,-47,0,-13);metal.addColorStop(0,'#809daa');metal.addColorStop(.3,'#537d92');metal.addColorStop(1,'#234453');
      box(-61,-47,56,33,metal,'#183541');
      for(let x=-55;x<-10;x+=5){box(x,-44,2,27,'#1e4557');box(x+2,-44,1,26,'#7c9fae');}
      circle(-62,-30,17,'#405f6e','#a2b7bc');circle(-62,-30,13,'#203946','#6f929e');
      for(let i=-8;i<=8;i+=4)line([[-70,-30+i],[-54,-30+i]],'#82969c',1);
      circle(-62,-30,3,'#a4b4b4');instrument(-44,-58,22,10,'#6b8590');
      for(const x of [-54,-14]){box(x,-14,8,7,'#385562','#9bb1b6');circle(x+4,-10,1.4,'#c1c9c3');}
      box(-5,-33,21,6,'#b1b8ae','#3e5964');box(0,-35,7,10,'#8a8067','#c1b695');
      instrument(17,-44,27,31,'#637d88');circle(30,-30,10,'#34535e','#a3b7b9');circle(30,-30,4,'#b0b8ad','#4a626c');
      for(const x of [21,39])for(const y of [-39,-18])circle(x,y,1,'#c2cac2');
      instrument(55,-79,27,66,'#b5beb8');box(59,-73,19,13,'#192e33');text('50.0',69,-64,5,'#b7d2a4');
      for(let i=0;i<4;i++)box(59,-42+i*5,18,2,'#435c62');
      for(const x of [61,69,76])circle(x,-52,2,x===61?'#a45648':'#56766c');
      lead([[58,-14],[50,3],[-30,4],[-34,-49]],'#273b48');
      // Transparent coupling guard with a fine mesh.
      box(-7,-42,25,29,'#bfd0c51a','#9caeaa');for(let x=-4;x<16;x+=5)line([[x,-40],[x,-15]],'#90a3a455',.6);
    }else if(type===3){
      // Different sensor bodies: analog pressure, smart transmitter and temperature probe.
      pipe([[-72,-10],[34,-10]]);
      pipe([[-57,-10],[-57,-41]]);gauge(-57,-56,14);valveWheel(-57,-26);
      box(-64,-17,14,5,'#948263','#c7bfa0');
      pipe([[-18,-10],[-18,-30]]);instrument(-32,-61,28,29,'#8da0a6');
      circle(-18,-47,10,'#587481','#bbc8c6');box(-25,-51,14,8,'#b6c8ac');text('1.60',-18,-45,5,'#213d3d');
      box(-28,-31,20,9,'#536f7a','#a7b7ba');box(-14,-67,6,5,'#526c76');
      pipe([[23,-10],[23,-46]]);instrument(12,-65,22,17,'#879c9f');circle(23,-56,5,'#3c5a62','#b5c5c2');
      line([[23,-47],[23,-17]],'#cbd3c9',2);box(17,-24,12,5,'#a18c64');
      instrument(45,-65,34,49,'#b5bfbb');box(49,-60,26,18,'#152c31');
      text('128.4',62,-49,6,'#b4d2a4');dialKnob(62,-30,4);circle(53,-22,2,'#a25647');circle(72,-22,2,'#273b45');
      terminalStrip(42,-10,7);
      lead([[-8,-63],[1,-74],[38,-74],[48,-14]],'#788f94');
      lead([[30,-57],[39,-53],[38,-19],[57,-8]],'#ae7052');
    }else{
      // Open automation cabinet: DIN rails, breakers, PLC, contactors and wiring ducts.
      instrument(-77,-91,152,83,'#a4b0ac');box(-71,-85,139,70,'#435b62','#d1d9d2');
      for(const x of [-67,56]){box(x,-81,9,62,'#9baba7');for(let y=-78;y<-23;y+=5)box(x+2,y,5,2,'#4e656a');}
      for(const y of [-69,-42]){box(-56,y,111,3,'#b8c5c0','#6c868c');}
      for(let i=0;i<4;i++){instrument(-52+i*14,-80,11,18,'#c2c5b7');box(-49+i*14,-74,5,7,'#283e46');box(-49+i*14,-80,5,3,i===0?'#ab5c47':'#859c91');}
      instrument(9,-79,42,22,'#5c797e');box(13,-75,20,13,'#203a40');text('RUN',23,-67,5,'#a4cb9d');
      for(let i=0;i<3;i++){box(37+i*4,-74,2,10,'#a9b59f');circle(38+i*4,-77,.8,'#82bc8f');}
      for(const x of [-50,-18,14]){instrument(x,-48,24,20,'#81928f');box(x+5,-43,14,9,'#263e46');box(x+8,-40,8,3,'#b4bba7');}
      terminalStrip(-51,-24,20);
      for(let i=0;i<5;i++)lead([[-48+i*21,-20],[-48+i*21,-13],[-61+i*26,-13]],i%2?'#627f93':'#aa8054');
      for(let i=0;i<3;i++)lead([[-45+i*33,-58],[-45+i*33,-53],[-39+i*33,-49]],['#ac6550','#5b879a','#b3a16c'][i]);
      // Narrow hinged door, handle and mounting holes.
      box(80,-88,13,78,'#718b92','#b7c8c6');box(83,-84,6,70,'#3c5762');box(87,-53,3,14,'#c1cac3');
      for(const y of [-80,-22])box(73,y,9,4,'#c1ccc8','#465e68');
    }
    if(done){g.fillStyle='#82c4a4';g.fillRect(-72,8,144,2);}
    g.restore();
  });
})();
