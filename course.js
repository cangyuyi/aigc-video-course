const $=id=>document.getElementById(id)
let current=0
const done=new Set()
try{for(const id of JSON.parse(localStorage.getItem('shanhai-images-v1')||'[]'))done.add(id)}catch{}
const cards=(arr,k=-1)=>'<div class="grid">'+arr.map((i,j)=>'<button onclick="picture('+i+')"><img loading="lazy" src="media/'+i+'.png" alt="'+titleOf(i)+'"><span>'+(k>=0?'<b>图片 '+(j+1)+'　←　图 '+pad(i+1)+'</b><br>'+titleOf(i)+'<small>'+slot(k,j)+'</small>':'<b>图 '+pad(i+1)+'</b>　'+titleOf(i)+'<small>第 '+(sourceLesson(i)+1)+' 课 · '+(recipes[i][0].length?'参考生图':'文生图')+'</small>')+'</span></button>').join('')+'</div>'
function box(title,text){return '<div class="panel"><div class="row"><strong>'+title+'</strong><button onclick="copyText(this)">复制提示词</button></div><p>'+text+'</p></div>'}
async function copyText(el){let p=el.parentNode.nextElementSibling;try{await navigator.clipboard.writeText(p.innerText);el.textContent='已复制'}catch{getSelection().selectAllChildren(p);el.textContent=document.execCommand('copy')?'已复制':'已选中，请手动复制'}setTimeout(()=>el.textContent='复制提示词',1800)}
function pop(title,html){$('heading').textContent=title;$('body').innerHTML=html;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;document.querySelector('section video')?.pause()}
$('modal').onclose=()=>$('body').innerHTML=''
function save(i){return '<a download="'+label(i)+'.png" href="media/'+i+'.png">下载示例原图 ↓</a>'}
function inputs(i){
 const refs=recipes[i][0]
 if(!refs.length)return '<b>文生图 · 不用上传图片</b><p>新建一个图片节点，参考区留空。选横版 16:9，复制下方整段提示词，先生成 1 张。</p>'
 return '<b>参考生图 · 先接入 '+refs.length+' 张图</b><div class="inputList">'+refs.map((id,j)=>'<button onclick="picture('+id+')"><img src="media/'+id+'.png" alt=""><span>参考图 '+(j+1)+' ← '+label(id)+'<br><small>第 '+(sourceLesson(id)+1)+' 课 · 查看原图</small></span></button>').join('')+'</div><p class="hint">新建图片节点，按上面的顺序接入已做好的图，核对缩略图。选 16:9，粘贴提示词，先生成 1 张。</p>'
}
function review(i){
 return '<div class="verify"><div><b>这样就能用</b><p>'+recipes[i][2]+'</p></div><div><b>不对时怎么改</b><p>'+recipes[i][3]+'</p></div></div>'
}
function picture(i){
 const k=sourceLesson(i)
 pop(label(i),'<img src="media/'+i+'.png" alt="'+titleOf(i)+'"><div class="meta">'+save(i)+'<button onclick="jumpToImage('+i+')">回到第 '+(k+1)+' 课跟做</button></div>'+inputs(i)+box('生图提示词 · 反推版',imagePrompt(i))+review(i)+'<p class="hint">'+reuseTip(i)+'</p>')
}
function jumpToImage(i){
 $('modal').close()
 const k=sourceLesson(i)
 show(k,false)
 if(batches[k].includes(i))step(i,true)
 else{$('optional').open=true;$('optional').scrollIntoView()}
}
function ticks(i,checked){
 checked?done.add(i):done.delete(i)
 try{localStorage.setItem('shanhai-images-v1',JSON.stringify([...done]))}catch{}
 drawSteps(i)
}
function drawSteps(i){
 const batch=batches[current]
 $('steps').innerHTML=batch.map((id,n)=>'<button class="'+(id===i?'active ':'')+(done.has(id)?'ready':'')+'" aria-pressed="'+(id===i)+'" onclick="step('+id+')">'+(done.has(id)?'✓ ':'')+(n+1)+'　'+titleOf(id)+'</button>').join('')
 $('count').textContent='已准备 '+batch.filter(id=>done.has(id)).length+' / '+batch.length+' 张'
}
function step(i,scroll=false){
 const batch=batches[current],pos=batch.indexOf(i)
 drawSteps(i)
 $('work').innerHTML='<div class="numbers">第 '+(pos+1)+' / '+batch.length+' 步　·　横版 16:9</div><h3>'+label(i)+'</h3>'+
 '<div class="pair"><div><button class="zoom" onclick="picture('+i+')" aria-label="放大示例图"><img src="media/'+i+'.png" alt="'+titleOf(i)+'"></button><div class="meta">示例成图 · 点图放大'+save(i)+'</div></div><div>'+inputs(i)+'<p class="hint"><strong>生成后保存为「图 '+pad(i+1)+'」</strong><br>'+reuseTip(i)+'</p></div></div>'+
 box('生图提示词 · 反推版',imagePrompt(i))+explain(i)+review(i)+
 '<div class="actions"><label><input type="checkbox" onchange="ticks('+i+',this.checked)" '+(done.has(i)?'checked':'')+'>这张图已准备好</label><div class="row">'+
 (pos?'<button onclick="step('+batch[pos-1]+',true)">← 上一张</button>':'')+
 (pos+1<batch.length?'<button class="solid" onclick="step('+batch[pos+1]+',true)">下一张 · 图 '+pad(1+batch[pos+1])+' →</button>':'<button class="solid" onclick="document.getElementById(\'videoStep\').scrollIntoView()">去接视频参考图 ↓</button>')+'</div></div>'
 if(scroll)$('imageStep').scrollIntoView()
}
function lessonPage(k){
 const [title,sub,ids,refs,,,more]=lessons[k]
 const old=prior(k)
 const previous=old.length?'<h3>先取出 '+old.length+' 张旧图 <span>不用重画</span></h3>'+cards(old)+'<p class="hint">如果从这里开始学，点图可以下载示例，或跳回对应课程从头画。</p>':''
 const optional=more?'<details id="optional"><summary>选做 · '+more.length+' 张备选图，不接入本课视频</summary><p>点图查看生图步骤和提示词。</p>'+cards(more)+'</details>':''
 const note=k===8?'画布原文没有直接点名图片 4 和图片 8。这两张是建议的相框与箱体角度辅助图。想省去它们，请按实际缩略图重新绑定后续引用，别照抄编号。':k===2?'注意，奶奶在上一课是图片 4。本课把菜放在图片 4，奶奶改为图片 5，爷爷和孙子也顺延一位。':'这里的「图片 1」从每个视频节点重新数。切换镜头版本时，按当前提示词重新核对引用。'
 $('lesson').innerHTML='<small>第 '+pad(k+1)+' 课　/　'+title+'</small><h2>'+sub+'</h2><p class="intro">'+introductions[k]+'</p>'+
 '<div class="stepway"><a href="#imageStep">新画 '+batches[k].length+' 张 ↓</a><a href="#videoStep">视频接入 '+refs.length+' 张 ↓</a><a href="#watch">看分镜 ↓</a></div>'+previous+
 '<div id="imageStep"><h3>01　按顺序生图　<span id="count"></span></h3><p class="hint">按步骤从左往右做。「图 01」这类编号是全片的素材名，方便跨课复用。</p><div class="chips" id="steps"></div><div class="sheet" id="work"></div>'+optional+'</div>'+
 '<div id="videoStep" class="block"><h3>02　把这 '+refs.length+' 张图接到视频节点</h3><p>所有图准备好后，添加视频节点，选择 MAGI-2 的「全能参考」。按下方顺序逐张接入，只接这一组。接图顺序根据原文与画面推定。</p>'+cards(refs,k)+'<p class="hint">'+note+'</p></div>'+
 '<div class="block"><h3>03　复制视频提示词，检查动作</h3><div class="screen" id="watch"></div><div id="words"></div>'+
 '<ol><li>先选上面的分镜版本，对照画幅和时长设置视频参数，时长按模型可选值就近调整。</li><li>粘贴原文，逐处把「图片 1」等文字替换成 @ 菜单里的对应素材。同一角色每次都要选同一张。比如本课的「图片 1」对应「'+label(refs[0])+'」。</li><li>核对引用和积分消耗后再生成。回放检查，通过后下载视频。若只错一个动作，保留图和其他设置，仅改那一句再试。</li></ol></div>'
 step(batches[k][0]);clip(ids[0])
}
function demo(){pop('教学示范剪辑 · 无声版','<video controls autoplay playsinline src="media/demo.mp4"></video>用画布分镜重新剪辑，供练习镜头顺序。<button onclick="modal.close();show(11)">查看剪辑时间表</button>')}
function clip(i){let [title,sub,ids,refs,guide,check,extra]=lessons[current]
$('watch').innerHTML='<video controls playsinline preload="none" poster="media/v'+i+'.jpg" src="media/v'+i+'.mp4"></video><div><div class="row">'+ids.map(x=>'<button class="'+(i===x?'active':'')+'" onclick="clip('+x+')">节点 '+(x||1)+(x===0?' · 横版':x===1?' · 竖版':'')+'</button>').join('')+'</div><p><small>MAGI-2　/　全能参考　/　'+(i?'9:16':'16:9')+'　/　1080P　/　约 '+Number(videos[i].d)+' 秒</small></p><strong>跟着做</strong><p>'+guide+'</p><strong>回放时看什么</strong><p>'+check+'</p><a class="btn" download href="media/v'+i+'.mp4">保存这段视频 ↓</a></div>'
$('words').innerHTML=box('视频节点 '+(i||1)+' · 画布原文',videos[i].p)+'<small>保留画布用词和笔误，已合并换行。复制后须重新绑定图片引用。</small>'}
const chapters=lessons.map(x=>x[0]).concat(['全部原图','剪辑与导出'])
function show(k,scroll=true){current=k;$('nav').innerHTML=chapters.map((n,j)=>'<button class="'+(k===j?'active':'')+'" onclick="show('+j+')"><em>'+pad(j+1)+'</em>'+n+'</button>').join('')
let s=$('lesson')
if(k<10)lessonPage(k)
if(k===10)s.innerHTML='<h2>49 张图的生图方法</h2><p>44 张主线素材，另有 5 张选做图。点图可以看参考图、完整提示词和修改建议。</p><a class="btn" href="生图跟练手册.txt" download>下载完整图单和提示词 ↓</a>'+batches.map((ids,j)=>'<h3>第 '+(j+1)+' 课 · '+chapters[j]+'</h3>'+cards(ids)+(lessons[j][6]?'<p>选做练习</p>'+cards(lessons[j][6]):'')).join('')
if(k===11)s.innerHTML='<h2>把分镜剪成一条短片</h2><button class="solid" onclick="demo()">▶　回看示范</button>　<a download href="media/demo.mp4">下载示范 ↓</a><p>在剪辑器新建 9:16 项目，导入选中的竖版视频。按下表截取每段原片，首尾相接。示范为重新编排的 88 秒无声粗剪，采用 540 × 960 预览尺寸。</p><ol>'+['2　取 0–6 秒，跟随炊烟入村','3　取 2–8 秒，交代灶边站位','7　取 4–10 秒，奶奶夹菜','8　取 2–8 秒，接到下一代厨房','9　取 3–9 秒，除夕团聚','10　取 2–7 秒，聚焦腊肉','11　取 9–12 秒，补人物反应','12　取 0–11 秒，采摘','13　取 0–12 秒，装箱','16　取 0–15 秒，开门收货','17　取 0–12 秒，家宴与片尾'].map(x=>'<li>节点 '+x+'</li>').join('')+'</ol><h3>导出前检查</h3><p>先静音看一遍，确认动作没有重复、品牌字清楚、画面没有黑边。再按需要加灶火、炒菜、门铃等环境声，最后用原分镜导出 1080 × 1920 的 MP4。手机全屏回放，检查声音和结尾停留时间。</p>'
s.insertAdjacentHTML('beforeend','<div id="foot">'+(k?'<button onclick="show('+(k-1)+')">← 上一节</button>':'<span></span>')+'<button class="solid" onclick="show('+(k===11?0:k+1)+')">'+chapters[(k+1)%12]+'　→</button></div>')
if(scroll)s.scrollIntoView()}
show(0,false)

function explain(i){
 const why={
  0:'<b>第一张图的提示词怎么写？</b><ol><li>先说地点和时间。「赣南丘陵村庄、夕阳」让模型知道要画什么、光从哪里来。</li><li>再定镜头。「俯看、中间偏下」让屋顶露出来，也给上方的烟留出空间。下一步要做竖屏视频，所以别把烟囱放到画面边上。</li><li>然后写动作的起点。「一根烟囱、细白烟」给镜头一个明确目标。只写「炊烟袅袅」，模型可能把整座山都画成雾。</li><li>最后定质感。想保留老照片的感觉，就把「低饱和暖褐色、轻微胶片颗粒」留给下一张灶房图。</li></ol>',
  1:'<b>为什么要把村景接进来？</b><p>镜头从屋顶钻进厨房，时间只过去几秒。让两张图共用黄昏光和土墙颜色，剪到室内才像同一户人家。模型如果照搬了村庄，先强调只参考色调，再按下方建议重试。</p>',
  2:'<b>什么是反打？</b><p>想象自己站在灶房门口看灶台，接着走到灶台旁回头看门。物件没搬动，换的是摄影师的位置。拿两张图对照，门和灶台应当能彼此看见。</p>',
  4:'<b>三视图要生成几次？</b><p>一位角色先生成一张横图，图里并排放正面、侧面、背面三个角度。给视频节点接入这整张图。换到爷爷时新建图片节点，参考区留空，避免把奶奶的造型带过去。</p>',
  41:'<b>两张参考图怎么分工？</b><p>先接粉衣奶奶，再接蓝衣爷爷。只借用各自的长相和服装，合影里各出现一次。年轻父母和孩子由文字描述，不必再找三张照片。</p>'
 }
 return why[i]?'<div class="explanation">'+why[i]+'</div>':''
}
