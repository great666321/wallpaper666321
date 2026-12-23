const OK=['landscape','anime','woman','car','video games','nature','city','animals','space','abstract','food'];
const MIN={'1080':1920,'2k':2560,'4k':3840};
const ATLEAST={landscape:{'1080':'1920x1080','2k':'2560x1440','4k':'3840x2160'},portrait:{'1080':'1080x1920','2k':'1440x2560','4k':'2160x3840'}};
const WQ={woman:'woman portrait',anime:'anime illustration','video games':'video game',car:'sports car',space:'nebula galaxy'};
function pass(w,h,res,ratio){if(!w||!h)return false;if(ratio==='portrait'&&h<=w)return false;if(ratio==='landscape'&&w<=h)return false;return Math.max(w,h)>=(MIN[res]||0);}
function item(src,thumb,path,w,h){return{thumbs:{large:thumb},path,resolution:w+'x'+h,dimension_x:w,dimension_y:h,source:src};}
async function getJSON(url){const r=await fetch(url,{headers:{'User-Agent':'wallpaper666321'},signal:AbortSignal.timeout(9000)});if(!r.ok)throw new Error(r.status);return r.json();}
async function wallhaven(q,page,res,ratio){const c=q==='anime'?'010':q==='video games'?'111':'100';let t='https://wallhaven.cc/api/v1/search?q='+encodeURIComponent(q)+'&categories='+c+'&purity=100&sorting=toplist&order=desc&page='+page;if(ratio)t+='&ratios='+ratio;if(MIN[res])t+='&atleast='+(ATLEAST[ratio]||ATLEAST.landscape)[res];const j=await getJSON(t);return (j.data||[]).filter(x=>pass(x.dimension_x,x.dimension_y,res,ratio)).map(x=>item('Wallhaven',x.thumbs&&x.thumbs.large,x.path,x.dimension_x,x.dimension_y));}
async function wikimedia(q,page,res,ratio){const s=encodeURIComponent((WQ[q]||q)+' filetype:bitmap');const t='https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch='+s+'&gsrnamespace=6&gsrlimit=50&gsroffset='+((page-1)*50)+'&prop=imageinfo&iiprop=url%7Csize%7Cmime&iiurlwidth=800';const j=await getJSON(t);const pages=Object.values((j.query&&j.query.pages)||{}).sort((a,b)=>(a.index||0)-(b.index||0));const out=[];for(const p of pages){const i=p.imageinfo&&p.imageinfo[0];if(!i||!/image\/(jpeg|png|webp)/.test(i.mime||''))continue;if(!pass(i.width,i.height,res,ratio))continue;out.push(item('Wikimedia',(i.thumburl||i.url).split('?')[0],i.url.split('?')[0],i.width,i.height));}return out;}
async function nasa(q,page,res,ratio){const t='https://images-api.nasa.gov/search?q='+encodeURIComponent(q==='space'?'nebula':q)+'&media_type=image&page_size=50&page='+page;const j=await getJSON(t);const out=[];for(const it of ((j.collection&&j.collection.items)||[])){const links=it.links||[];const orig=links.find(l=>l.rel==='canonical')||links.slice().sort((a,b)=>(b.width||0)-(a.width||0))[0];const thumb=links.find(l=>l.rel==='preview')||links[0];if(!orig||!thumb)continue;if(!pass(orig.width,orig.height,res,ratio))continue;out.push(item('NASA',thumb.href,orig.href,orig.width,orig.height));}return out;}
export async function onRequest({request}){
const u=new URL(request.url),q=u.searchParams.get('q')||'landscape';
if(!OK.includes(q))return Response.json({data:[]},{status:400});
const page=Math.min(100,Math.max(1,parseInt(u.searchParams.get('page')||'1')));
const res=(u.searchParams.get('res')||'').toLowerCase(),ratio=u.searchParams.get('ratio')||'',src=(u.searchParams.get('src')||'all').toLowerCase();
const jobs=[];
if(src==='all'||src==='wallhaven')jobs.push(wallhaven(q,page,res,ratio));
if(src==='all'||src==='wikimedia')jobs.push(wikimedia(q,page,res,ratio));
if(src==='nasa'||(src==='all'&&q==='space'))jobs.push(nasa(q,page,res,ratio));
const settled=await Promise.allSettled(jobs);
const lists=settled.map(s=>s.status==='fulfilled'?s.value:[]);
const data=[];for(let i=0;lists.some(l=>i<l.length);i++)for(const l of lists)if(l[i])data.push(l[i]);
return Response.json({data,meta:{page,res:res||'all',src,sources:lists.map(l=>l.length)}},{headers:{'cache-control':'public,max-age=3600'}});
}
