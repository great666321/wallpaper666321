export async function onRequest({request}){
const u=new URL(request.url),q=u.searchParams.get('q')||'landscape';
const ok=['landscape','anime','woman','car','video games','nature','city','animals','space','abstract','food'];
if(!ok.includes(q))return Response.json({data:[]},{status:400});
const c=q=='anime'?'010':q=='video games'?'111':'100';
const page=Math.min(100,Math.max(1,parseInt(u.searchParams.get('page')||'1')));
let t='https://wallhaven.cc/api/v1/search?q='+encodeURIComponent(q)+'&categories='+c+'&purity=100&sorting=toplist&order=desc&page='+page;
const ratio=u.searchParams.get('ratio');if(ratio=='portrait'||ratio=='landscape')t+='&ratios='+ratio;
const r=await fetch(t,{headers:{'User-Agent':'wallpaper666321'}});
return new Response(await r.text(),{status:r.status,headers:{'content-type':'application/json','cache-control':'public,max-age=3600'}});
}
