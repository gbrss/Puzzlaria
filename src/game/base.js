// Ilustraciones originales dibujadas por código en un lienzo de 1600×1000.
// Cada una es draw(g, t): con t = 0 es la imagen que se arma; con t en segundos, cobra vida.
import { W, H, rng } from "../../shared/rules.js";

const TAU = Math.PI * 2;
export const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
export const poly=(g,c,p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
export const sky=(g,y0,y1,stops)=>{const G=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>G.addColorStop(i/(stops.length-1),c));g.fillStyle=G;g.fillRect(0,y0,W,y1-y0)};
export const ridge=(g,y,amp,c,seed)=>{const R=rng(seed),p=[0,H];for(let x=0;x<=W+80;x+=80)p.push(x,y-R()*amp);p.push(W,H);poly(g,c,p)};
export function cloud(g,x,y,s,c){for(const[a,b,r]of[[0,0,34],[38,-14,44],[84,2,32],[42,12,38]])disc(g,x+a*s,y+b*s,r*s,c)}
export function bird(g,x,y,s,f,c){g.strokeStyle=c;g.lineWidth=4*s;g.lineCap="round";g.beginPath();g.moveTo(x-20*s,y-f*10*s);g.quadraticCurveTo(x-9*s,y-8*s,x,y);g.quadraticCurveTo(x+9*s,y-8*s,x+20*s,y-f*10*s);g.stroke()}

export function cordillera(g,t){
  sky(g,0,H,["#0b0c2a","#23245c","#6a4c8c","#d98a7a"]);
  let R=rng(7);for(let i=0;i<420;i++){const x=R()*W,y=R()*520,r=R()*2.4+.6;g.globalAlpha=.55+.45*Math.sin(t*2+i);disc(g,x,y,r,"#fff")}g.globalAlpha=1;
  for(let k=0;k<3;k++){g.strokeStyle=["#4ff0b5","#6fc3ff","#c58bff"][k];g.lineCap="round";for(let x=0;x<W;x+=22){const y=110+k*70+Math.sin(x/190+k*2+t*.6)*55;g.globalAlpha=.13+.07*Math.sin(x/47+t+k);g.lineWidth=15;g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y+90+Math.sin(x/63+k)*40);g.stroke()}}g.globalAlpha=1;
  disc(g,1290,170,74,"#fff3cf");disc(g,1265,150,14,"#efdcab");disc(g,1315,195,20,"#efdcab");disc(g,1318,142,9,"#efdcab");
  for(const[x,y,w]of[[180,330,330],[560,240,420],[1010,300,380],[1420,370,300]]){poly(g,"#3b3a70",[x-w,690,x,y,x+w,690]);poly(g,"#56518c",[x,y,x+w,690,x+w*.25,690]);poly(g,"#eef0ff",[x,y,x+w*.28,y+(690-y)*.28,x+w*.1,y+(690-y)*.22,x,y+(690-y)*.34,x-w*.11,y+(690-y)*.2,x-w*.28,y+(690-y)*.28])}
  ridge(g,690,70,"#20345a",3);
  sky(g,700,H,["#3c4f86","#1c2450"]);
  R=rng(11);g.lineCap="round";for(let i=0;i<170;i++){const y=710+R()*280,x=(R()*W+t*(8+R()*14))%W;g.strokeStyle=["#8fd8d0","#f4c6a8","#b7b3ef","#fff3cf"][i%4];g.globalAlpha=.3+R()*.4;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+14+R()*46,y);g.stroke()}g.globalAlpha=1;
  poly(g,"#132a33",[0,860,260,790,620,850,760,H,0,H]);poly(g,"#10242e",[900,H,1130,820,1380,780,W,830,W,H]);
  R=rng(5);for(let i=0;i<46;i++){const left=i<22,x=left?R()*600:980+R()*620,y=(left?850:830)+R()*150,h=60+R()*110,s=Math.sin(t*1.4+i)*3,c=["#1f5a4c","#2b7360","#174238"][i%3];for(let k=0;k<3;k++)poly(g,c,[x+s,y-h+k*h*.22,x+h*.2+k*7,y-h*.4+k*h*.22,x-h*.2-k*7,y-h*.4+k*h*.22])}
  g.fillStyle="#7b4a35";g.fillRect(250,790,190,110);poly(g,"#c2533f",[225,795,345,705,465,795]);g.fillStyle="#3a2118";g.fillRect(322,835,44,65);
  for(const x of[268,386]){g.fillStyle="#ffd36b";g.fillRect(x,818,38,38);g.fillStyle="#7b4a35";g.fillRect(x+17,818,4,38);g.fillRect(x,835,38,4)}
  g.fillStyle="#5c3526";g.fillRect(400,722,28,50);for(let i=0;i<5;i++){const p=(t*.25+i/5)%1;g.globalAlpha=.6*(1-p);disc(g,414+p*70+Math.sin(p*6)*14,715-p*170,14+p*30,"#d8d5ee")}g.globalAlpha=1;
  for(let i=0;i<26;i++){const x=600+(i*137)%420+Math.sin(t+i)*16,y=880+(i*53)%100+Math.cos(t*1.3+i)*12;g.globalAlpha=.25;disc(g,x,y,10,"#ffe98a");g.globalAlpha=1;disc(g,x,y,3.5,"#fff5b8")}
}

export function desierto(g,t){
  sky(g,0,600,["#2f7fc4","#86c8e4","#ffe3b0"]);
  g.save();g.translate(1240,190);g.rotate(t*.1);for(let i=0;i<16;i++){g.rotate(TAU/16);poly(g,i%2?"#ffd45c":"#ffb84a",[-13,-108,0,i%2?-170:-200,13,-108])}g.restore();disc(g,1240,190,98,"#ffd45c");disc(g,1240,190,72,"#ffe891");
  let R=rng(21);for(let i=0;i<9;i++){const x=((R()*1900+t*(10+i))%1900)-150;cloud(g,x,70+R()*230,.6+R()*.9,i%2?"#ffffff":"#fde9d6")}
  for(let i=0;i<9;i++)bird(g,(300+i*83+t*40)%1700-50,190+(i%3)*42+i*6,1,Math.sin(t*6+i),"#4a3550");
  poly(g,"#8d5a78",[60,560,470,210,540,210,960,560]);poly(g,"#f6eef2",[470,210,540,210,625,281,575,272,540,300,505,262,470,292,392,276]);
  poly(g,"#a96a70",[700,560,1130,300,1600,560]);poly(g,"#c4806a",[1130,300,1600,560,1240,560]);
  ridge(g,540,70,"#d9925c",9);ridge(g,640,60,"#e3a85e",13);ridge(g,780,55,"#c98a4e",17);ridge(g,900,40,"#a96d46",19);
  R=rng(33);for(const[x,y,s]of[[130,700,1.2],[560,620,.6],[1010,680,.85],[1450,740,1.35],[760,590,.45]]){g.strokeStyle="#2f7a55";g.lineCap="round";g.lineWidth=44*s;g.beginPath();g.moveTo(x,y+90*s);g.lineTo(x,y-110*s);g.moveTo(x,y);g.quadraticCurveTo(x-70*s,y,x-66*s,y-66*s);g.moveTo(x,y+34*s);g.quadraticCurveTo(x+74*s,y+36*s,x+70*s,y-38*s);g.stroke();g.strokeStyle="#5ab57c";g.lineWidth=5*s;g.beginPath();g.moveTo(x,y+80*s);g.lineTo(x,y-112*s);g.stroke();disc(g,x,y-134*s,15*s,"#ff6f91");disc(g,x,y-134*s,6*s,"#ffe891")}
  for(let i=0;i<520;i++){const y=600+Math.pow(R(),.75)*395,s=.35+(y-600)/390,x=R()*W+Math.sin(t*1.6+i)*5*s,c=["#e84d8a","#b354c9","#ffd84a","#ff7a3c","#fff1f6","#7f67e0"][(Math.floor(x/270)+Math.floor(y/130)+(R()<.3?1:0))%6];g.strokeStyle="#4d7a3c";g.lineWidth=3*s;g.beginPath();g.moveTo(x,y+22*s);g.lineTo(x,y);g.stroke();for(let k=0;k<5;k++)disc(g,x+Math.cos(k*TAU/5)*9*s,y+Math.sin(k*TAU/5)*9*s,7*s,c);disc(g,x,y,5*s,"#7a3b1f")}
  for(let i=0;i<8;i++){const x=180+i*190+Math.sin(t*.9+i*2)*60,y=600+(i*97)%300+Math.cos(t*1.3+i)*34,f=.45+.55*Math.abs(Math.sin(t*9+i)),c=["#38d0d6","#ff5d5d","#ffe14d","#8f7bff"][i%4];for(const d of[-1,1]){g.save();g.translate(x,y);g.scale(d*f,1);disc(g,18,-10,19,c);disc(g,14,13,12,c);disc(g,20,-11,7,"#fff");g.restore()}g.fillStyle="#3a2430";g.fillRect(x-3,y-20,6,42)}
}

export function puerto(g,t){
  sky(g,0,765,["#4a63b8","#e58fae","#ffd29a"]);
  disc(g,300,330,88,"#fff0b8");let R=rng(41);for(let i=0;i<8;i++)cloud(g,((R()*1900+t*(8+i))%1900)-150,50+R()*190,.6+R(),i%2?"#ffd9d0":"#f6b9c6");
  for(let i=0;i<10;i++)bird(g,(i*190+t*55)%1700-50,120+(i*67)%230+Math.sin(t+i)*12,1.1,Math.sin(t*5+i),"#fff");
  poly(g,"#6c5d8e",[0,520,240,330,520,470,800,250,1120,430,1360,300,1600,450,1600,700,0,700]);
  const col=["#e4574b","#f0a33c","#f4d35e","#57b894","#3f9fc4","#8c6fc2","#ee7fa6","#f3efe2"];
  R=rng(52);for(let row=0;row<6;row++){const base=430+row*55;for(let x=-20+(row%2)*40;x<W;){const w=62+R()*70,h=52+R()*62,y=base+Math.sin(x/230+row)*30,c=col[Math.floor(R()*8)];x+=0;g.fillStyle=c;g.fillRect(x,y-h,w,h+40);if(R()<.55)poly(g,col[Math.floor(R()*8)],[x-6,y-h,x+w/2,y-h-30-R()*16,x+w+6,y-h]);else{g.fillStyle="#3d3457";g.fillRect(x-4,y-h-9,w+8,11)}for(let i=12;i<w-18;i+=26){g.fillStyle=R()<.3+.15*Math.sin(t*.7+x+i)?"#ffe58a":"#2f3560";g.fillRect(x+i,y-h+14,14,19);g.fillStyle="#fff";g.fillRect(x+i,y-h+23,14,2)}x+=w+4}}
  g.strokeStyle="#3d3457";g.lineWidth=9;g.beginPath();g.moveTo(1010,760);g.lineTo(1300,400);g.stroke();const p=(Math.sin(t*.4)+1)/2;for(const[q,c]of[[.15+p*.6,"#e4574b"],[.85-p*.6,"#3f9fc4"]]){const x=1010+290*q,y=760-360*q;g.fillStyle=c;g.fillRect(x-32,y-46,64,48);g.fillStyle="#fff3c4";g.fillRect(x-24,y-36,19,18);g.fillRect(x+5,y-36,19,18)}
  sky(g,760,H,["#2f7ea6","#163a68"]);g.fillStyle="#3d3457";g.fillRect(0,752,W,18);
  R=rng(63);g.lineCap="round";for(let i=0;i<230;i++){const y=785+R()*210,x=(R()*W+Math.sin(t+i)*14+W)%W;g.strokeStyle=col[(Math.floor(x/200)+i%2)%8];g.globalAlpha=.55;g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+R()*34,y);g.stroke()}g.globalAlpha=1;
  for(const[x0,y,s,c,v]of[[180,860,1.25,"#e4574b",14],[650,930,1,"#f4d35e",-10],[1100,850,.9,"#57b894",18],[1430,935,1.1,"#8c6fc2",-13]]){const x=((x0+t*v)%1800+1800)%1800-100,b=Math.sin(t*2+x0)*6;g.save();g.translate(x,y+b);g.scale(s,s);poly(g,c,[-110,0,110,0,76,44,-80,44]);g.fillStyle="#fff";g.fillRect(-92,12,180,8);g.fillStyle="#3d3457";g.fillRect(-4,-130,8,130);poly(g,"#fff8ea",[8,-126,8,-14,92,-14]);poly(g,col[(Math.abs(v))%8],[-10,-110,-10,-14,-74,-14]);poly(g,c,[4,-130,4,-154,44,-142]);g.restore()}
}
