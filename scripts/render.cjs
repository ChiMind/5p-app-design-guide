const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const {chromium}=require('playwright'), sharp=require('sharp');
const formats={
 wechat:['公众号首图',564,240,4],
 cover:['课程封面_弧线',375,256,4],
 outline:['课程大纲',750,1000,2],
 mentor:['导师介绍',375,812,4],
 detail:['课程详情长图',375,812,4],
 poster:['手机海报_标准',375,667,4],
 posterB:['手机海报_标准B',375,667,4],
 calendar:['活动日历封面',108,164,8],
 square:['微信小店封面_展示字_1x1',375,375,3.2]
};
async function launch(){
 let error;
 for(const opts of process.env.CHROME_PATH?[{executablePath:process.env.CHROME_PATH}]:[{channel:'chrome'},{channel:'msedge'},{}]){
  try{return await chromium.launch({headless:true,...opts})}catch(e){error=e}
 }
 throw error
}
async function main(){
 const [src,dst,selection]=process.argv.slice(2);
 const list=selection?selection.split(','):Object.keys(formats);
 if(list.includes('cover')&&!list.includes('wechat'))list.splice(list.indexOf('cover')+1,0,'wechat');
 if(list.includes('appOnly'))list[list.indexOf('appOnly')]='cover';
 if(!src||!dst||list.some(k=>!Object.hasOwn(formats,k))) throw Error('node scripts/render.cjs <课程目录> <新输出目录> [cover,wechat,appOnly,detail,poster,posterB,calendar,square,mentor,outline]');
 if(fs.existsSync(dst)) throw Error('输出目录已存在，请换新目录');
 const browser=await launch();
 try{
 fs.mkdirSync(dst);
 for(const key of new Set(list)){
  const poster=key==='poster'||key==='posterB';
  for(const long of (poster?[false,true]:[false])){
  const leaf=key==='calendar' && fs.readFileSync(path.join(src,'活动日历封面.html'),'utf8').includes('leaf-text-v1');
  const [base,width,normalHeight,scale]=leaf?['活动日历封面',864,1312,1]:formats[key];
  const name=long?base.replace('标准','加长'):base;
  const height=long?812:normalHeight;
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,180)));
  await page.goto(pathToFileURL(path.resolve(src,name+'.html')).href);
  await page.waitForFunction(()=>/^(done$|H=\d+$|error)/.test(document.title),null,{timeout:12000}).catch(e=>{throw Error(errors.join('\n')||e.message)});
  const title=await page.title();
  if(title.startsWith('error'))throw Error(title);
  if(['detail','mentor','outline'].includes(key))await page.setViewportSize({width,height:Number(title.slice(2))});
  await page.evaluate(async()=>{
   await document.fonts.ready;
   await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode()));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  if(errors.length)throw Error(errors.join('\n'));
  if(poster){
   const reason=await page.evaluate(isB=>{
    const el=q=>document.querySelector(q), box=q=>el(q).getBoundingClientRect();
    const pairs=isB?[['#tc','#s1'],['#s1','#s2'],['#s2','#corner'],['#cta','#foot']]:
     [['#title','#hook'],['#hook','#tc'],['#tc','#stats'],['#stats','#toc'],['#toc','#cta .corner'],['#cta','#note']];
    for(const [a,b] of pairs)if(box(a).bottom>box(b).top+0.5)return a+' 与 '+b+' 间距不足';
    for(const q of (isB?['#title','#title2','#foot']:['#title','#note'])){
     const r=box(q);
     if(r.right>375||r.bottom>innerHeight||el(q).scrollWidth>el(q).clientWidth+1)return q+' 超出画板';
    }
    if(isB){
     if(box('#cards').height>90||[...el('#cards').children].some(x=>x.scrollHeight>x.clientHeight))return '卡片内容过多';
     if(box('.c1').bottom>box('.c2').top||box('.c2').bottom>box('#cta').bottom)return '底栏文案过长';
    }else if(box('.qt').bottom>box('#cta').bottom)return '底栏文案过长';
    return '';
   },key==='posterB');
   if(reason){
    await page.close();
    if(long)throw Error(key+' 加长版仍放不下，请调整文案或排版：'+reason);
    console.log(key,'切换到加长版',reason);
    continue;
   }
  }
  const png=await page.screenshot({path:path.join(dst,name+'.png'),animations:'disabled'});
  const info=await (key==='wechat'?sharp(png).resize(940,400):sharp(png)).flatten({background:'#fff'}).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(path.join(dst,name+'.jpg'));
  console.log(key,info.width,info.height);
  await page.close();
  break;
  }
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message); process.exitCode=1});
