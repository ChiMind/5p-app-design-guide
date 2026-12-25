/* 原图保留在素材目录。把原图的青、粉两个通道映射到课程主色和辅助色。 */
function mountPoster(element,c) {
  const pairs=['4F8CF7 FFE08A','4CCFB0 FFC2A8','9D8CF5 C8F08F','FF8FA8 8EDCF5','FFA86B A9B8FF','5CC8F0 FFB3C7','8CD47E D2B6F7','FFD15C 9CCBFF','6332D6 D7F247','6C47A0 5FBD73','C04E99 81D348'];
  const pair=pairs[Number(c)-1];
  if(!pair)throw Error('课程色号须为1–11');
  const [main,accent]=pair.split(' ').map(hex=>hex.match(/../g).map(x=>parseInt(x,16)/255));
  const matrix=main.map((m,i)=>{
    const a=(1-m)*1.24,b=(1-accent[i])*1.38;
    return [a-.22*b,b,.25,0,.75-a-.78*b].join(' ');
  }).join(' ')+' 0 0 0 1 0';
  element.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute"><defs><filter id="courseInk'+c+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+matrix+'"/></filter></defs></svg>';
  const bg=new Image();
  bg.alt='';
  bg.style.cssText='display:block;width:100%;height:100%;object-fit:fill';
  if(Number(c)!==6)bg.style.filter='url(#courseInk'+c+')';
  bg.src='素材/海报通用背景图.jpg';
  element.appendChild(bg);
  return bg.decode();
}

