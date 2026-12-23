import { DATA } from './data/scenes.js';
import { extraHTML, worksHTML } from './components/extras.js';

const N=DATA.length;

"use strict";
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var stage=document.getElementById('stage');


var scenes=DATA.map(function(d,i){
  var s=document.createElement('section');
  s.className='scene side-'+d.side+(d.dark?' dark':'')+(d.red?' red':'')+(d.works?' works':'')+
    (['door','wave','hold','voice','final'].indexOf(d.extra)>-1?' has-ctrl':'');
  s.dataset.cursor=d.cursor;
  var panel=d.works?'':
    '<div class="panel-wrap"><div class="panel" role="img" aria-label="'+d.alt+'">'+
    '<img src="'+d.img+'" alt="" '+(i===0?'fetchpriority="high"':'loading="lazy"')+'>'+
    '<span class="frame-no">FRAME '+('0'+(i+1)).slice(-2)+'</span>'+
    '<span class="dark-veil"></span><span class="door-light"></span><span class="shine"></span></div></div>';
  var works=d.works?'<div class="works-slot"></div>':'';
  s.innerHTML=
    '<div class="bg"><img src="'+d.img+'" alt="" '+(i===0?'fetchpriority="high"':'loading="lazy"')+'></div>'+
    '<div class="fg-kanji" aria-hidden="true">'+d.kanji+'</div>'+panel+works+
    '<div class="act"><span class="no">'+d.no+'</span><span class="name">'+d.name+'</span><span class="en">'+d.en+'</span></div>'+
    '<div class="headline"><div class="meta">'+d.meta+'</div><h2>'+d.title+'</h2>'+(d.sub?'<p>'+d.sub+'</p>':'')+'<div class="extra-slot"></div></div>'+
    '<div class="caption"><p>'+d.cap+'</p></div>'+
    (i===0?'<div class="drag-hint">← 横拖也能翻页 →</div>':'');
  stage.appendChild(s);
  return {el:s,bg:s.querySelector('.bg'),bgImg:s.querySelector('.bg img'),
    wrap:s.querySelector('.panel-wrap'),panel:s.querySelector('.panel'),
    pImg:s.querySelector('.panel img'),kanji:s.querySelector('.fg-kanji'),
    act:s.querySelector('.act'),head:s.querySelector('.headline'),
    cap:s.querySelector('.caption'),works:null,mounted:false,
    slot:s.querySelector('.extra-slot'),worksSlot:s.querySelector('.works-slot')};
});
/* 第捌幕初始全暗，长按才亮 */
scenes[7].panel.querySelector('.dark-veil').style.opacity=0.82;
scenes[7].bgImg.style.filter='brightness(.45)';

var chapNow=document.getElementById('chapNow'),progFill=document.getElementById('progFill');
var pill=document.getElementById('pill'),pillStory=document.getElementById('pillStory'),pillWorks=document.getElementById('pillWorks');
var cursor=document.getElementById('cursor'),cursorText=document.getElementById('cursorText');
var speedEl=document.getElementById('speed');
var cur=0,target=0,active=-1;
var mx=0,my=0,smx=0,smy=0; /* 鼠标视差 -1..1 */

function maxScroll(){return document.documentElement.scrollHeight-window.innerHeight;}

function goTo(i){i=Math.max(0,Math.min(N-1,i));
  window.scrollTo({top:maxScroll()*i/(N-1),behavior:reduced?'auto':'smooth'});}

/* 幕内控件状态（控件滚到附近才挂载，状态跨挂载保留） */
var bars=[],volAmp=0.72,doorVal=0,volVal=-12,doorDone=false;
var holdVal=0,lit=false,holding=false,holdStart=0;
var accentSel=0,filterSel='all',pickedCat=null;

function render(now){
  target=maxScroll()>0?(window.scrollY/maxScroll())*(N-1):0;
  var prev=cur;
  cur=reduced?target:cur+(target-cur)*0.075;
  if(Math.abs(target-cur)<0.0004)cur=target;
  var vel=reduced?0:(cur-prev)*60; /* 滚动速度，驱动镜头倾斜与速度线 */
  smx+=(mx-smx)*0.055;smy+=(my-smy)*0.055;
  var mobile=window.innerWidth<=760;
  var px=reduced?0:smx*(mobile?0.35:1),py=reduced?0:smy*(mobile?0.5:1);

  for(var i=0;i<N;i++){
    var d=cur-i,ad=Math.abs(d),sc=scenes[i];
    if(ad<0.9&&!sc.mounted)mountExtra(i);
    if(ad>1.25){if(sc.mounted)unmountExtra(i);
      sc.el.style.opacity=0;sc.el.style.visibility='hidden';continue;}
    var op=Math.max(0,1-ad*1.3);
    sc.el.style.opacity=op;
    sc.el.style.visibility=op>0.01?'visible':'hidden';
    sc.el.style.pointerEvents=ad<0.45?'auto':'none';
    sc.el.style.zIndex=String(20-Math.round(ad*10));
    /* 背景层：最慢、景深模糊 */
    sc.bg.style.transform='translate3d('+(px*-16+d*-34)+'px,'+(py*-10+d*52)+'px,-160px) scale('+(1.16+ad*0.05)+')';
    sc.bg.style.filter='blur('+(2.5+ad*7)+'px) saturate('+(1-ad*0.25)+')';
    /* 中景漫画格：镜头推进（退出时放大掠过）、随滚动速度倾斜、鼠标 3D 倾斜 */
    if(sc.wrap){
      var push=Math.max(0,-d)*0.22;               /* 退出幕向镜头扑来 */
      var scale=1-ad*0.10+push;
      var tx=(mobile?0:(DATA[i].side==='r'?1:-1)*d*-120)+px*22;
      var ty=d*110+py*14;
      var base=mobile?'translate(-50%,0) ':'translateY(-50%) ';
      sc.wrap.style.transform=base+'translate3d('+tx+'px,'+ty+'px,'+(-ad*190+push*260)+'px)'+
        ' rotateY('+(d*24+px*7)+'deg) rotateX('+(-py*5+Math.max(-7,Math.min(7,vel*-2.2)))+'deg)'+
        ' rotateZ('+(d*1.6)+'deg) scale('+scale+')';
      sc.wrap.style.filter='blur('+(ad*ad*3.2)+'px)';
      /* 格内图反向慢移，框与图错速 */
      sc.pImg.style.transform='translate3d('+(px*-12)+'px,'+(d*-30+py*-9)+'px,0) scale(1.06)';
      sc.panel.style.setProperty('--shine',(-70+px*90+ad*40)+'%');
    }
    if(sc.works)sc.works.style.transform='translate(-50%,-50%) translate3d('+(px*14)+'px,'+(d*90+py*10)+'px,'+(-ad*160)+'px) rotateY('+(d*14+px*4)+'deg) scale('+(1-ad*0.08)+')';
    /* 前景巨字：最快，掠过镜头 */
    sc.kanji.style.transform='translate3d('+(px*-46+d*-210)+'px,'+(py*-30+d*-70)+'px,120px) scale('+(1+Math.max(0,-d)*0.35)+')';
    sc.kanji.style.filter='blur('+(ad*2.4)+'px)';
    /* 文字层：中速，各自错峰 */
    sc.act.style.transform='translate3d('+(px*10+d*46)+'px,'+(py*6)+'px,60px)';
    sc.head.style.transform=mobile
      ? 'translate3d('+(px*10+d*70)+'px,'+(py*6)+'px,40px)'
      : 'translate3d('+(px*16+d*86)+'px,calc(-50% + '+(py*10)+'px),40px)';
    sc.cap.style.transform='translate3d('+(px*26+d*140)+'px,'+(py*16)+'px,90px) rotate('+(DATA[i].side==='r'?-0.7:0.7)+'deg)';
  }

  var a=Math.round(cur);
  if(a!==active){
    active=a;
    chapNow.textContent=('0'+(a+1)).slice(-2);
    cursorText.textContent=DATA[a].cursor;
    var works=a>=10;
    pill.classList.toggle('works',works);
    pillStory.classList.toggle('on',!works);
    pillWorks.classList.toggle('on',works);
    document.body.classList.toggle('dark-ui',!!(DATA[a].dark||DATA[a].red));
    railBtns.forEach(function(b,j){b.classList.toggle('on',j===a);});
  }
  progFill.style.width=(cur/(N-1)*100)+'%';
  speedEl.style.opacity=reduced?0:Math.min(0.85,Math.abs(vel)*0.55);
  speedEl.style.transform='rotate('+(cur*7)+'deg) scale('+(1+Math.min(.25,Math.abs(vel)*.12))+')';

  if(active===5&&!reduced){
    var t=now/400;
    for(var j=0;j<bars.length;j++){
      var base=parseFloat(bars[j].dataset.h);
      bars[j].style.height=Math.max(5,base*volAmp*(0.7+0.42*Math.sin(t+j*.55)))+'px';
    }
  }
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

pillStory.addEventListener('click',function(){goTo(0);});
pillWorks.addEventListener('click',function(){goTo(10);});

/* 侧边索引 */
var rail=document.getElementById('indexRail'),railBtns=[];
DATA.forEach(function(d,i){
  var b=document.createElement('button');
  b.setAttribute('aria-label','跳到第'+(i+1)+'幕 '+d.name);
  b.innerHTML='<span class="lbl">'+d.name+'</span><span>'+('0'+(i+1)).slice(-2)+'</span><span class="tick"></span>';
  b.addEventListener('click',function(){goTo(i);});
  rail.appendChild(b);railBtns.push(b);
});

/* 鼠标视差 + 光标圆标签 */
var cx=innerWidth/2,cy=innerHeight/2,tx2=cx,ty2=cy;
addEventListener('pointermove',function(e){
  tx2=e.clientX;ty2=e.clientY;
  mx=(e.clientX/innerWidth-0.5)*2;my=(e.clientY/innerHeight-0.5)*2;
},{passive:true});
(function follow(){
  cx+=(tx2-cx)*0.16;cy+=(ty2-cy)*0.16;
  cursor.style.transform='translate('+(cx-39)+'px,'+(cy-39)+'px)';
  requestAnimationFrame(follow);
})();

/* 横拖翻页（避开按钮/滑杆/卡片） */
var dragX=null,dragY=null,dragged=false;
stage.addEventListener('pointerdown',function(e){
  if(e.target.closest('button,input,.card,.filters'))return;
  dragX=e.clientX;dragY=e.clientY;dragged=false;
});
stage.addEventListener('pointermove',function(e){
  if(dragX===null||dragged)return;
  var dx=e.clientX-dragX,dy=e.clientY-dragY;
  if(Math.abs(dx)>72&&Math.abs(dx)>Math.abs(dy)*1.4){
    dragged=true;goTo(active+(dx<0?1:-1));
    cursorText.textContent=dx<0?'下一幕':'上一幕';
  }
},{passive:true});
addEventListener('pointerup',function(){dragX=null;});

/* 点漫画格：墨点迸溅 + 格子弹一下 */
stage.addEventListener('click',function(e){
  var panel=e.target.closest('.panel');
  if(!panel||dragged)return;
  panel.classList.remove('pulse');void panel.offsetWidth;panel.classList.add('pulse');
  var r=panel.getBoundingClientRect();
  for(var k=0;k<14;k++){
    var dot=document.createElement('span');dot.className='ink-dot';
    var sz=3+Math.random()*7;
    dot.style.cssText='left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px;width:'+sz+'px;height:'+sz+'px;'+
      'background:'+(k%4===0?'var(--accent)':'#171310');
    panel.appendChild(dot);
    var ang=Math.random()*Math.PI*2,dist=34+Math.random()*78;
    dot.animate([
      {transform:'translate(-50%,-50%) scale(1)',opacity:1},
      {transform:'translate(calc(-50% + '+(Math.cos(ang)*dist)+'px),calc(-50% + '+(Math.sin(ang)*dist+26)+'px)) scale(.2)',opacity:0}
    ],{duration:520+Math.random()*320,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=(function(el){return function(){el.remove();};})(dot);
  }
  cursorText.textContent='好格子';
  setTimeout(function(){if(DATA[active])cursorText.textContent=DATA[active].cursor;},1100);
});

/* ---------- 幕内控件：滚到附近挂载，离开卸载 ---------- */
function setLit(v){
  scenes[7].panel.querySelector('.dark-veil').style.opacity=0.82*(1-v);
  scenes[7].bgImg.style.filter='brightness('+(0.45+0.55*v)+')';
  var hb=document.getElementById('holdBtn');
  if(hb)hb.style.setProperty('--hold',v);
}
function holdLoop(){
  if(holding&&!lit){
    holdVal=Math.min(1,(performance.now()-holdStart)/1600);
    setLit(holdVal);
    if(holdVal>=1){lit=true;holding=false;
      var hb=document.getElementById('holdBtn');if(hb)hb.textContent='亮了';
      scenes[7].cap.innerHTML='<p>灯亮了，接下来只剩<span class="red">声音</span>。</p>';
      cursorText.textContent='继续滚动';
      setTimeout(function(){if(active===7)goTo(8);},900);
    }else requestAnimationFrame(holdLoop);
  }
}
function holdBegin(e){if(lit)return;e.preventDefault();holding=true;
  holdStart=performance.now()-holdVal*1600;requestAnimationFrame(holdLoop);}
function holdEnd(){if(lit||!holding)return;holding=false;
  var decay=setInterval(function(){
    if(holding){clearInterval(decay);return;}
    holdVal=Math.max(0,holdVal-0.05);setLit(holdVal);
    if(holdVal<=0)clearInterval(decay);
  },30);}
addEventListener('pointerup',holdEnd);

function mountExtra(i){
  var sc=scenes[i],d=DATA[i];sc.mounted=true;
  if(d.works){sc.worksSlot.innerHTML=worksHTML();sc.works=sc.worksSlot.querySelector('.works-wrap');}
  else if(d.extra)sc.slot.innerHTML=extraHTML(d,i);
  else return;
  var root=sc.el;
  /* 叁 推门滑杆 */
  var doorRange=root.querySelector('#doorRange');
  if(doorRange){
    var doorOut=root.querySelector('#doorOut');
    var doorLight=sc.panel.querySelector('.door-light');
    doorRange.value=doorVal;doorOut.textContent=doorVal+'%';
    doorLight.style.width=(doorVal*0.55)+'%';
    doorRange.addEventListener('input',function(){
      doorVal=+doorRange.value;doorOut.textContent=doorVal+'%';
      doorLight.style.width=(doorVal*0.55)+'%';
      sc.pImg.style.filter='brightness('+(1+doorVal/260)+')';
      if(doorVal>=96&&!doorDone){doorDone=true;cursorText.textContent='门开了';
        setTimeout(function(){if(active===2)goTo(3);},650);}
      if(doorVal<60)doorDone=false;
    });
  }
  /* 陆 声波 + 音量推子 */
  var waveEl=root.querySelector('#wave');
  if(waveEl){
    bars=[];
    for(var bi=0;bi<34;bi++){
      var bb=document.createElement('i');
      bb.dataset.h=14+Math.abs(Math.sin(bi*.45))*78+Math.sin(bi*1.6)*9;
      bb.style.height=(+bb.dataset.h*volAmp)+'px';
      if(bi>12&&bi<22)bb.className='hot';
      waveEl.appendChild(bb);bars.push(bb);
    }
    var volRange=root.querySelector('#volRange'),volOut=root.querySelector('#volOut');
    volRange.value=volVal;volOut.textContent=volVal+' dB';
    volRange.addEventListener('input',function(){
      volVal=+volRange.value;volOut.textContent=volVal+' dB';
      volAmp=0.18+((volVal+36)/36)*1.05;
      cursorText.textContent=volVal>-6?'太响了':(volVal<-24?'太轻了':'刚刚好');
    });
  }
  /* 捌 长按点亮 */
  var holdBtn=root.querySelector('#holdBtn');
  if(holdBtn){
    if(lit)holdBtn.textContent='亮了';
    setLit(lit?1:holdVal);
    holdBtn.addEventListener('pointerdown',holdBegin);
    holdBtn.addEventListener('pointerleave',holdEnd);
    holdBtn.addEventListener('keydown',function(e){if((e.code==='Space'||e.code==='Enter')&&!e.repeat)holdBegin(e);});
    holdBtn.addEventListener('keyup',function(e){if(e.code==='Space'||e.code==='Enter')holdEnd();});
  }
  /* 玖 选声线颜色 */
  var choices=[].slice.call(root.querySelectorAll('.choice'));
  choices.forEach(function(btn,ci){
    btn.setAttribute('aria-pressed',ci===accentSel?'true':'false');
    btn.addEventListener('click',function(){
      accentSel=ci;
      choices.forEach(function(b){b.setAttribute('aria-pressed','false');});
      btn.setAttribute('aria-pressed','true');
      document.documentElement.style.setProperty('--accent',btn.dataset.accent);
      document.documentElement.style.setProperty('--accent-dark',btn.dataset.dark);
      cursorText.textContent='就它了';
      setTimeout(function(){if(active===8)goTo(9);},1000);
    });
  });
  /* 拾壹 作品：筛选 + 点选 + 3D 倾斜 */
  var cards=[].slice.call(root.querySelectorAll('.card'));
  cards.forEach(function(card){
    if(card.dataset.cat===pickedCat)card.classList.add('picked');
    card.classList.toggle('dim',filterSel!=='all'&&card.dataset.cat!==filterSel);
    card.addEventListener('click',function(){
      pickedCat=card.dataset.cat;
      cards.forEach(function(c){c.classList.remove('picked');});
      card.classList.add('picked');cursorText.textContent='已选中';
    });
    if(!reduced){
      card.addEventListener('pointermove',function(e){
        var r=card.getBoundingClientRect();
        var rx=((e.clientY-r.top)/r.height-0.5)*-10;
        var ry=((e.clientX-r.left)/r.width-0.5)*12;
        card.style.transform='translateY(-10px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
      });
      card.addEventListener('pointerleave',function(){card.style.transform='';});
    }
  });
  var fBtns=[].slice.call(root.querySelectorAll('.filters button'));
  fBtns.forEach(function(fb){
    fb.classList.toggle('on',fb.dataset.filter===filterSel);
    fb.addEventListener('click',function(){
      filterSel=fb.dataset.filter;
      fBtns.forEach(function(x){x.classList.remove('on');});
      fb.classList.add('on');
      cards.forEach(function(c){c.classList.toggle('dim',filterSel!=='all'&&c.dataset.cat!==filterSel);});
      cursorText.textContent=filterSel==='all'?'全部作品':'只看这一类';
    });
  });
  /* 拾贰 再走一遍 */
  var restart=root.querySelector('#restart');
  if(restart)restart.addEventListener('click',function(){goTo(0);});
}
function unmountExtra(i){
  var sc=scenes[i];sc.mounted=false;sc.works=null;
  if(sc.slot)sc.slot.innerHTML='';
  if(sc.worksSlot)sc.worksSlot.innerHTML='';
  if(i===5)bars=[];
}

/* 前景墨尘 / 花瓣：不同大小 = 不同景深 */
var cv=document.getElementById('dust'),ctx=cv.getContext('2d');
var W=0,H=0,parts=[];
function sizeCv(){W=cv.width=innerWidth*devicePixelRatio;H=cv.height=innerHeight*devicePixelRatio;
  cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';}
sizeCv();addEventListener('resize',sizeCv);
for(var p=0;p<52;p++)parts.push({x:Math.random(),y:Math.random(),z:Math.random(),
  s:0.00012+Math.random()*0.0004,ph:Math.random()*6.28,red:Math.random()<0.22});
function dustLoop(now){
  var dpr=devicePixelRatio;
  ctx.clearRect(0,0,W,H);ctx.save();ctx.scale(dpr,dpr);
  for(var i=0;i<parts.length;i++){
    var pt=parts[i];
    if(!reduced){pt.y-=pt.s*(0.4+pt.z);pt.x+=Math.sin(now/2400+pt.ph)*0.00016;
      if(pt.y<-0.02){pt.y=1.02;pt.x=Math.random();}}
    var r=0.8+pt.z*3.4;
    var x=pt.x*innerWidth+(reduced?0:smx*-(6+pt.z*44));
    var y=pt.y*innerHeight+(reduced?0:smy*-(4+pt.z*30));
    ctx.beginPath();ctx.arc(x,y,r,0,6.283);
    ctx.fillStyle=pt.red?'rgba(193,39,31,'+(0.16+pt.z*0.4)+')':'rgba(23,19,16,'+(0.10+pt.z*0.30)+')';
    ctx.fill();
  }
  ctx.restore();
  if(!reduced)requestAnimationFrame(dustLoop);
}
requestAnimationFrame(dustLoop);
