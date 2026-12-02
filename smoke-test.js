const {JSDOM}=require("jsdom");
const fs=require("fs");
const html=fs.readFileSync("/home/user/Azz_Routine/index.html","utf8");
const errors=[];
const vc=new (require("jsdom").VirtualConsole)();
vc.on("jsdomError",e=>{ if(String(e.message).indexOf("getContext")>=0) return; errors.push("JSDOM: "+e.message); });
vc.on("error",(...a)=>errors.push("console.error: "+a.join(" ")));
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://arbazx1407.github.io/azzroutine/",virtualConsole:vc});
const w=dom.window,d=w.document;
w.addEventListener("error",e=>errors.push("window.onerror: "+e.message));
setTimeout(()=>{
  try{
    const q=s=>d.querySelector(s);
    const click=el=>{if(!el){errors.push("MISSING element");return;}el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));};
    // boot checks
    ["ringpct","stToday","ptgrid","chips","slots","review","moodrow","greet"].forEach(id=>{
      const el=q("#"+id);
      if(!el)errors.push("missing #"+id);
      else if(!el.innerHTML&&!el.textContent)errors.push("empty #"+id);
    });
    console.log("BOOT habits rendered:", d.querySelectorAll(".hab").length);
    console.log("BOOT chips:", d.querySelectorAll(".chip").length, "pts:", d.querySelectorAll(".pt").length);
    // tap first tick
    const tk=q(".tick"); click(tk);
    console.log("after tick, done cards:", d.querySelectorAll(".hab.done").length);
    // chip filter
    click(d.querySelectorAll(".chip")[1]);
    console.log("after deen chip, habits:", d.querySelectorAll(".hab").length);
    click(d.querySelectorAll(".chip")[0]);
    // tasbih tap
    const before=q("#tasbtn").textContent; click(q("#tasbtn"));
    console.log("tasbih:", before, "->", q("#tasbtn").textContent);
    // calendar cycle
    click(q("#wtog")); click(q("#wtog")); console.log("year cells:", d.querySelectorAll(".ycell").length, "labels:", d.querySelectorAll(".ylabs span").length);
    click(q("#wtog"));
    // dark cycle
    click(q("#darkbtn")); console.log("dark class:", d.body.className.includes("dark"));
    click(q("#darkbtn")); click(q("#darkbtn"));
    // fullscreen open/close
    click(q("#qloadbtn"));
    click(q("#hloadbtn"));
    click(q("#hback"));
    click(q("#hprev"));
    click(q("#hnext"));
    console.log("hadees btns: survived");

    click(q("#qtog"));
    click(q("#qtog"));
    console.log("quran btns: survived");
    click(q("#tasfsbtn")); console.log("fs open:", !q("#tasfs").hidden);
    click(q("#fsclose")); console.log("fs closed:", q("#tasfs").hidden);
    // history sheet + badges
    click(q(".hab .nm")); console.log("sheet open:", !q("#sheet").hidden);
    console.log("sheet badges:", q("#shstats").innerHTML.indexOf("bprog")>=0 || q("#shstats").innerHTML.indexOf("bchip")>=0);
    click(q("#shclose")); console.log("sheet closed:", q("#sheet").hidden);
    // prayer ticks: tap all 5 -> MashAllah + h1 auto-done
    const ptks=()=>d.querySelectorAll(".ptk");
    console.log("prayer tick btns:", ptks().length);
    for(let i=0;i<5;i++){ click(ptks()[i]); }
    console.log("after 5 ticks, on:", d.querySelectorAll(".ptk.on").length, "prline:", q("#prline").textContent.trim());
    console.log("h1 auto-done:", d.querySelectorAll(".hab.done").length>=1);
    click(ptks()[0]); // untick one
    console.log("after untick, on:", d.querySelectorAll(".ptk.on").length);
    click(ptks()[0]); // re-tick
    // storage manager
    click(q("#stbtn")); console.log("storage open:", !q("#sheet").hidden, q("#shgrid").textContent.indexOf("Measuring")>=0);
    click(q("#shclose")); console.log("storage closed:", q("#sheet").hidden);
    // monthly report
    click(q("#repbtn")); console.log("report open:", !q("#sheet").hidden && q("#shgrid").innerHTML.indexOf("repnav")>=0);
    click(q("#reppv")); console.log("report prev:", q("#shgrid").innerHTML.indexOf("rm")>=0);
    click(q("#sheetbg")); console.log("report closed:", q("#sheet").hidden);
    console.log("bshelf:", !!q("#bshelf"), "hidden:", q("#bshelf")?q("#bshelf").hidden:"?");
    // add form open
    click(q("#addbtn")); console.log("form open:", q("#addf").className.includes("on"));
    click(q("#addcancel"));
    // voice btn (no SR in jsdom -> toast path)
    click(q("#micbtn"));
    console.log("ERRORS:", errors.length? errors.slice(0,8): "none");
  }catch(e){console.log("TEST CRASH:", e.message);}
  process.exit(0);
},600);
