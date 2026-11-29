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
    g.font=`bold ${size}px "Trebuchet MS", sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=color;g.fillText(value,x,y);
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
    panel(327,10,374,54);text('СОТА · ЛАБОРАТОРИЯ КИПиА',514,35,18);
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
    panel(61,101,76,83);text('БИБЛИОТЕКА',99,97,8);
    for(let r=0;r<2;r++)for(let i=0;i<10;i++){
      const x=67+i*6,y=110+r*33;
      box(x,y,4,25,['#34b4dc','#d56e6d','#d1ae55','#75ad6c'][i%4]);box(x,y+4,4,2,'#dae5d6');
    }
    panel(889,107,80,56);
    for(let i=0;i<5;i++){
      const x=899+i*13;line([[x,118],[x,151]],steel,3);circle(x,119,3,'#142c3a',steel);box(x-2,140,4,10,i%2?gold:'#36b5dc');
    }
    for(let i=0;i<2;i++){box(891,174+i*17,47,15,'#4b6576','#8aa1ad');box(911,179+i*17,10,2,'#152a39');}
    plant(76,414);plant(972,532);plant(535,599);
    // Two seats and a restart console, as in the reference's lower left corner.
    for(let i=0;i<2;i++){
      box(43,568+i*34,83,28,'#162838','#667f90');box(48,570+i*34,73,10,'#526c82');
      for(let j=0;j<2;j++)box(50+j*35,583+i*34,32,10,'#3c576e','#738d9f');
    }
    box(142,596,62,13,'#6c899c','#b8d1db');monitor(161,570,25,22,false);text('ПЕРЕЗАПУСК',174,628,8);
    // Ground markings surround the same cells used by station interaction.
    for(const [x,y] of [[198,198],[506,198],[814,198],[198,462],[814,462]]){
      g.save();g.setLineDash([10,4]);g.lineJoin='round';
      line([[x-105,y+4],[x-105,y+80],[x+105,y+80],[x+105,y+4]],gold,3);g.restore();
    }
    panel(408,515,196,40);text('КИПиА',506,543,25,'#c7d4dd');
    for(const x of [416,565])for(let i=0;i<3;i++)line([[x+i*10,549],[x+18+i*10,522]],gold,5);
    box(0,0,7,660,'#506f83');box(1005,0,7,660,'#506f83');box(0,654,1012,6,'#536e80');
    return c;
  }
  window.setupKipMap = map => {for(let x=10;x<=12;x++)map[8][x]=0;};
  window.drawKipRoom = () => {
    if(!background)background=backgroundLayer();
    window.ctx.drawImage(background,0,0);
  };
  window.registerStationRenderer('kip',(type,done,hard,now)=>{
    g=window.ctx;g.save();
    const phase=now*.003;
    bench(type===4?180:172);
    if(type===0){
      panel(-63,-91,132,48);box(-59,-87,124,40,'#b9b4a5');
      for(let r=0;r<3;r++){
        line([[-49,-78+r*11],[47,-78+r*11]],'#52616b',1);
        for(let c=0;c<5;c++)box(-42+c*20,-81+r*11,4,6,'#ccc8b8','#52616b');
      }
      line([[-20,-82],[-20,-53],[35,-53],[35,-82]],'#52616b',1);
      monitor(-75,-34,52,29,false,phase);
      panel(-17,-31,49,28);monitor(-13,-27,28,18,false,phase);
      for(let i=0;i<3;i++){circle(24,-22+i*7,2,'#9faeba');}
      panel(40,-30,29,27);box(44,-25,20,8,'#08202a');text('20.00',54,-19,5,cyan);gauge(54,-10,4);
    }else if(type===1){
      pipe([[-73,-6],[-73,-44],[-30,-44],[-30,-8]]);
      gauge(-30,-68,10);pipe([[-30,-55],[-30,-8]]);
      const glass=g.createLinearGradient(-9,0,24,0);glass.addColorStop(0,'#37586a');glass.addColorStop(.25,'#123d4c');glass.addColorStop(.65,'#20738b');glass.addColorStop(1,'#071e2a');
      box(-9,-57,33,49,glass,'#a0c6d4');box(-6,-38,27,27,'#12b9db');
      box(-5,-54,3,41,'#ddfaff88');box(19,-53,1,40,'#98eaff');
      box(-6,-36,27,2,'#95f5ff');box(-13,-63,41,8,steel,'#d5e3e9');box(-12,-12,39,7,'#3a5969','#9ab1bd');
      for(let i=0;i<4;i++)circle(1+i*5,-21+Math.sin(phase+i)*8,1.5,'#96efff');
      pipe([[26,-9],[40,-9],[40,-33],[68,-33],[68,-9]]);
      box(35,-49,38,16,'#f6b514','#75560a');box(41,-46,26,3,'#ffdc6b');
      panel(78,-79,35,85);monitor(82,-70,27,25,true);
      for(let r=0;r<4;r++)for(let c=0;c<2;c++)box(85+c*13,-31+r*8,5,5,(r+c)%2?'#6cbc55':gold);
    }else if(type===2){
      pipe([[-72,-5],[-72,-59],[47,-59]]);
      const motor=g.createLinearGradient(0,-43,0,-10);motor.addColorStop(0,'#69d3f7');motor.addColorStop(.3,'#078dcc');motor.addColorStop(1,'#03426c');
      box(-62,-41,55,31,motor,'#65c5e7');box(-58,-45,47,5,'#50c0e7');
      for(let x=-55;x<-12;x+=6)box(x,-39,2,26,'#034b79');circle(-64,-25,12,'#0e5b91','#54abc5');
      box(-4,-35,26,30,'#28618a','#769cb3');circle(9,-24,8,'#124e74','#86a6b7');
      box(-5,-45,22,12,gold,'#795708');
      monitor(27,-76,55,31,false,phase);box(36,-30,35,22,'#476377','#9ab1bf');circle(54,-18,9,'#24475d',steel);
    }else if(type===3){
      pipe([[-70,-10],[32,-10]]);
      for(const x of [-61,-23,15]){
        pipe([[x,-10],[x,-39]]);circle(x,-48,12,'#096b9f','#8cb9ce');circle(x,-48,8,'#0c3851','#48b3da');
        box(x-5,-51,10,5,'#0b1d2c');text('12.0',x,-47,4,cyan);box(x-6,-20,12,5,'#a48b3d');
      }
      monitor(38,-64,43,39,true);
      for(let i=0;i<5;i++)box(45+i*6,-41,3,8+i%3*4,'#46d8db');
      box(42,-14,35,12,gold,'#8b6410');circle(52,-8,3,'#1b3c45');
    }else{
      monitor(-79,-66,69,43,true);monitor(-6,-66,69,43,true);
      box(-68,9,42,31,'#395567','#7994a5');box(24,9,42,31,'#395567','#7994a5');
      for(const x of [-62,30])for(let y=15;y<35;y+=10)box(x,y,17,2,'#c3d3dc');
      panel(71,-65,40,91);for(let i=0;i<5;i++){box(77,-56+i*15,28,10,'#233c4f',steel);box(81,-53+i*15,18,3,gold);circle(101,-51+i*15,1,'#71e99f');}
      box(-13,4,25,23,'#182e40','#6e8b9d');box(-16,26,31,6,'#3f5b70');line([[0,32],[0,43]],steel,3);line([[-12,44],[12,44]],steel,3);
    }
    if(done){g.fillStyle='#34d399';g.fillRect(-72,8,144,2);}
    g.restore();
  });
})();
