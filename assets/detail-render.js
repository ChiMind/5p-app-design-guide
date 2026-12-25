const D=window.DATA||{},d=D.detail||{},i=Number(D.c)||1,p=PALETTE[i-1]||PALETTE[0]
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const arr=v=>Array.isArray(v)?v:typeof v==='string'?v.split('\n').filter(Boolean):[]
const ps=v=>arr(v).map(x=>'<p>'+esc(x)+'</p>').join('')
const mix=h=>'#'+h.match(/../g).map(n=>Math.round(parseInt(n,16)*.12+255*.88).toString(16).padStart(2,'0')).join('')
Object.entries({'--main':'#'+p[1],'--accent':'#'+p[2],'--ink':'#'+p[3],'--light':mix(p[1]),'--accentlight':mix(p[2]),'--petal':'url("素材/详情花瓣/'+i+'.png")'}).forEach(([k,v])=>document.documentElement.style.setProperty(k,v))
function sec(title,html,cls=''){return html?'<section class="'+cls+'"><h2>'+esc(title)+'</h2>'+html+'</section>':''}
function person(T){if(!T||!(T.name||T.cn||T.img||T.bio||T.bullets))return '';let name=T.name||T.cn||'',bio=T.bio||[T.en,T.title,...arr(T.bullets)].filter(Boolean);return name||T.img||arr(bio).length?'<div class="guest"><div>'+(T.img?'<div class="head"><img class="fit" src="'+esc(T.img)+'" alt="'+esc(name)+'"></div>':'')+'<div class="who"><small>'+esc(T.label||'主讲导师')+'</small><strong>'+esc(name)+'</strong></div></div>'+ps(bio)+'</div>':''}
if(Object.hasOwn(d,'sourceBlocks')){
  const tags={brand:'span',title:'h1',subtitle:'b',heading:'h2',subheading:'h3',intro:'p',paragraph:'p',note:'p',closing:'strong'}
  try{
    if(!Array.isArray(d.sourceBlocks)||!d.sourceBlocks.length)throw Error('详情原稿为空')
    let group=null,zone=''
    for(const block of d.sourceBlocks){
      const {type,text,img}=block
      const next=['brand','title','subtitle'].includes(type)?'header':type==='closing'?'footer':'section'
      if(zone!==next||type==='heading'){
        group=document.createElement(next);app.append(group);zone=next
      }
      if(type==='image'){
        if(!img)throw Error('缺少图片路径')
        const el=new Image();el.src=img;el.alt='';el.style.cssText='display:block;max-width:100%;max-height:210px;margin:14px auto'
        group.append(el);continue
      }
      if(!Object.hasOwn(tags,type)||typeof text!=='string')throw Error('请核对原稿字段 '+type)
      const el=document.createElement(tags[type]);el.textContent=text;el.style.whiteSpace='pre-wrap'
      if(type==='intro'||type==='note')el.className='intro'
      group.append(el)
    }
    if(app.textContent!==d.sourceBlocks.map(b=>b.type==='image'?'':b.text).join(''))throw Error('原稿与页面文字不一致')
  }catch(e){document.title='error '+e.message;throw e}
}else{
const lessons=d.lessons||D.lessons||arr(D.toc).map(t=>({title:t[0],outline:arr(t[1])}))
let outline=lessons.map((g,n)=>'<article><div class="row"><b>第 '+(n+1)+' 讲</b><small>'+esc(g.when)+'</small></div><h3>'+esc(g.title)+'</h3>'+person(g)+(arr(g.outline).length?'<div class="outline"><h4>本讲大纲</h4><ol>'+arr(g.outline).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></div>':'')+'</article>').join('')
let people=lessons.some(g=>g.name||g.img)?'':(D.teachers?.length?D.teachers:[D.teacher]).map(person).join('')
app.innerHTML='<header><span>'+esc(d.brand||'5P医学')+'</span><h1>'+esc(D.title).replaceAll('|','<br>')+'</h1><b>'+esc(D.sub)+'</b>'+(d.hook||d.accent?'<div>'+esc(d.hook)+'<em>'+esc(d.accent)+'</em></div>':'')+'</header>'+sec('课程介绍',(D.lead?'<div class="intro"><p>'+esc(D.lead)+'</p></div>':'')+ps(D.intro))+sec('课程内容',ps(d.content))+sec('你能带走什么？',arr(D.gains).length?'<ul>'+D.gains.map(g=>'<li>'+esc(Array.isArray(g)?g.join(' — '):g)+'</li>').join('')+'</ul>':'','pink')+sec('课程大纲',outline,'purple')+sec('授课导师',people)+sec('适合谁来？',ps(d.audience||(D.showAudience?D.aud:[])))+sec('学习须知',ps(d.notice))+(d.close?'<footer><strong>'+esc(d.close)+'</strong></footer>':'')
}
Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>document.title='H='+Math.ceil(app.getBoundingClientRect().bottom)).catch(e=>document.title='error '+e.message)

