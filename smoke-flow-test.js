/* Full-flow test: stub fetch -> serve from deploy dir; walk Hadees UI end-to-end */
const {JSDOM,VirtualConsole}=require("jsdom");
const fs=require("fs");const path=require("path");
const ROOT="/home/user/Azz_Routine/deploy";
const html=fs.readFileSync("/home/user/Azz_Routine/index.html","utf8");
const errors=[];
const vc=new VirtualConsole();
vc.on("jsdomError",e=>errors.push("JSDOM: "+e.message));
vc.on("error",(...a)=>errors.push("console.error: "+a.join(" ")));
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,
  url:"https://arbazx1407.github.io/azzroutine/",virtualConsole:vc});
const w=dom.window,d=w.document;
w.addEventListener("error",e=>errors.push("window.onerror: "+e.message));
/* fetch stub: relative url -> file under ROOT */
let fetchCount=0,fetch404=0;
w.fetch=function(u){
  fetchCount++;
  const p=path.join(ROOT,decodeURIComponent(String(u).split("?")[0]));
  return new Promise(function(res,rej){
    fs.readFile(p,function(err,buf){
      if(err){fetch404++;rej(new Error("404 "+u));return;}
      res({ok:true,status:200,json:function(){return Promise.resolve(JSON.parse(buf.toString("utf8")));}});
    });
  });
};
const $=s=>d.querySelector(s);
const click=el=>{if(!el){errors.push("MISSING "+el);return;}el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await wait(150);
  /* ---- Quran flow ---- */
  click($("#qloadbtn"));
  await wait(400);
  console.log("quran ayahs rendered:",d.querySelectorAll("#qlist .qay").length);
  console.log("quran aod:",$("#qaod").textContent.indexOf("AYAH OF THE DAY")>=0);
  /* voice buttons (jsdom has no speechSynthesis -> toast path, must not crash) */
  click($("#qaodspk"));
  click($("#qlist .qay .spk"));
  console.log("quran speak btns:", d.querySelectorAll("#qlist .spk").length);
  click($("#qtog")); /* switch to nastaliq (loads 2nd file) */
  await wait(400);
  console.log("quran toggle ok:",$("#qtog").textContent);
  click($("#qtog"));
  await wait(200);
  /* ---- Hadees flow ---- */
  click($("#hloadbtn"));
  await wait(400);
  const books=d.querySelectorAll("#hlist .hbk").length;
  console.log("hadees books:",books);
  console.log("hadees aod:",$("#haod").textContent.indexOf("HADEES OF THE DAY")>=0);
  click(d.querySelectorAll("#hlist .hbk")[0]); /* bukhari */
  await wait(500);
  console.log("bukhari sections:",d.querySelectorAll("#hlist .hsec").length);
  click(d.querySelectorAll("#hlist .hsec")[1]); /* section: Revelation */
  await wait(500);
  const hs=d.querySelectorAll("#hlist .qay");
  console.log("hadith entries:",hs.length);
  if(hs.length){
    console.log("first ref:",hs[0].querySelector(".href").textContent.trim().slice(0,40));
    console.log("first ar len:",hs[0].querySelector(".ar").textContent.length);
    console.log("first ru len:",hs[0].querySelector(".ur").textContent.length);
  }
  click($("#haodspk"));
  click($("#hlist .qay .spk"));
  console.log("hadees speak btns:", d.querySelectorAll("#hlist .spk").length);
  click($("#hnext")); /* next section */
  await wait(500);
  console.log("after next, entries:",d.querySelectorAll("#hlist .qay").length,"meta:",$("#hmeta").textContent);
  click($("#hback"));
  await wait(200);
  console.log("back to sections:",d.querySelectorAll("#hlist .hsec").length>0);
  click($("#hback"));
  await wait(200);
  console.log("back to books:",d.querySelectorAll("#hlist .hbk").length===books);
  console.log("fetch calls:",fetchCount,"fetch 404s:",fetch404);
  console.log("ERRORS:",errors.length?errors.join(" | "):"none");
})();
