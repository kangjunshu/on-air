// 每幕附加控件与作品陈列组件
export function extraHTML(d,i){
  if(d.extra==='onair')return '<div class="onair"><i></i>ON AIR</div><div class="scrollcue">滚动</div>';
  if(d.extra==='door')return '<div class="ctrl"><label for="doorRange">推开门<output id="doorOut">0%</output></label>'+
    '<input type="range" id="doorRange" min="0" max="100" value="0" aria-label="拖动推开演播室的门"></div>';
  if(d.extra==='wave')return '<div class="ctrl"><div class="wave" id="wave" aria-hidden="true"></div>'+
    '<label for="volRange" style="margin-top:12px">音量推子<output id="volOut">-12 dB</output></label>'+
    '<input type="range" id="volRange" min="-36" max="0" value="-12" aria-label="拖动调整音量"></div>';
  if(d.extra==='hold')return '<button id="holdBtn" aria-label="按住点亮演播室">按住</button>';
  if(d.extra==='voice')return '<div class="choices" role="group" aria-label="选择声线颜色">'+
    '<button class="choice" data-accent="#c1271f" data-dark="#5c1a16" aria-pressed="true"><span class="ball" style="background:#c1271f"></span><span class="cname">石榴红</span><span class="cdesc">热烈 · 现场</span></button>'+
    '<button class="choice" data-accent="#1d4e89" data-dark="#12263a" aria-pressed="false"><span class="ball" style="background:#1d4e89"></span><span class="cname">深海蓝</span><span class="cdesc">沉稳 · 新闻</span></button>'+
    '<button class="choice" data-accent="#4a7a5b" data-dark="#22392b" aria-pressed="false"><span class="ball" style="background:#4a7a5b"></span><span class="cname">鼠尾草</span><span class="cdesc">清新 · 访谈</span></button></div>';
  if(d.extra==='final')return '<div class="credits">北海艺术设计学院 · 播音与主持艺术<br>普通话一级乙等 <b>93.1</b> 分<br>感受是入口，标准是尺度，鉴赏是理解</div>'+
    '<button id="restart">再走一遍</button>';
  return '';
}

export function worksHTML(){
  return '<div class="works-wrap"><div class="filters" role="group" aria-label="按类型筛选作品">'+
    '<button data-filter="all" class="on">全部</button><button data-filter="live">出镜</button><button data-filter="voice">声音</button><button data-filter="film">影像</button></div>'+
    '<div class="cards">'+
    '<button class="card" data-cat="live"><span class="pick">✓</span><span class="face"><img src="assets/scene-01.svg" alt="演播室主播台动漫插画" loading="lazy"><span class="idx">NO.01</span><span class="glyph">镜</span></span><span class="txt"><h3>新闻出镜</h3><p>站在现场，把事实说清楚，也把人带到现场。</p></span></button>'+
    '<button class="card" data-cat="voice"><span class="pick">✓</span><span class="face"><img src="assets/scene-08.svg" alt="舞台聚光灯动漫插画" loading="lazy"><span class="idx">NO.02</span><span class="glyph">声</span></span><span class="txt"><h3>朗诵主持</h3><p>停顿留得准，情感自己就出来，不喊不煽。</p></span></button>'+
    '<button class="card" data-cat="film"><span class="pick">✓</span><span class="face"><img src="assets/scene-11.svg" alt="摄像与剪辑动漫插画" loading="lazy"><span class="idx">NO.03</span><span class="glyph">影</span></span><span class="txt"><h3>影像叙事</h3><p>拍摄、剪辑、海报，校园融媒体的完整一课。</p></span></button>'+
    '</div></div>';
}

