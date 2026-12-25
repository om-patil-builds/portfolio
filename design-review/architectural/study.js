/* Isolated interaction study. All paths are relative to index.html. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const narrow = matchMedia("(max-width:720px)");
const motion = matchMedia("(prefers-reduced-motion:no-preference)");
const root = document.documentElement;
const key = "op-study-theme";
function theme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  $("#theme").setAttribute("aria-pressed", dark);
  $("#theme use").setAttribute("href", dark ? "#sun" : "#moon");
}
try { theme(localStorage.getItem(key) === "dark"); } catch { theme(false); }
$("#theme").onclick = () => {
  theme(root.dataset.theme !== "dark");
  try { localStorage.setItem(key,root.dataset.theme); } catch { /* private mode */ }
};
for (const host of $$(".meta .socials,#contact .socials")) {
  host.innerHTML = '<a href="https://github.com/om-patil-builds"><img class="glyph" src="assets/github.svg" alt="">GitHub</a><a href="https://www.linkedin.com/in/om-patil-6500ab31a"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M2 1h20q1 0 1 1v20q0 1-1 1H2q-1 0-1-1V2q0-1 1-1ZM4 9h3v11H4zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9v11h3v-6c0-3.1 4-3.4 4 0v6h3v-7c0-5-5-5-7-2.6V9Z"/></svg>LinkedIn</a>';
}
const pages = $$("main>section");
const menuLinks = $$("nav a,.utilities a");
function position() {
  const current = window.innerHeight + scrollY >= document.body.offsetHeight-1 ? pages.at(-1)
    : pages.filter(s=>s.getBoundingClientRect().top < innerHeight*.32).at(-1);
  menuLinks.forEach(a=>{
    if(a.hash === "#"+current?.id) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll",position,{passive:true});
position();
const observer = new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting) return;
  e.target.classList.add("enter");
  observer.unobserve(e.target);
}));
$$(".head,.quote,.career li,.pair article,.award,#contact h2").forEach(el=>observer.observe(el));

// The fragment pattern is deterministic so the same crop can be judged at every size.
const photo = $(".photo"), picture = $("img",photo), edge = $(".edge");
function fragments(){
  edge.replaceChildren();
  const w=photo.clientWidth, h=photo.clientHeight, u=w/34;
  const size=Math.max(w,h), x=(w-size)/2, y=(h-size)*(narrow.matches ? .22 : .5);
  let seed=3947;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let row=0;row<Math.floor(h/u);row++){
    const spread=Math.exp(-(((row-h/u*.63)/7.8)**2));
    for(let col=-5;col<4;col++){
      const inside=col>=0;
      const probability=inside ? spread*(.87-col*.27) : spread*(.98+col*.18);
      if(random()>probability)continue;
      const bit=document.createElement(inside?"i":"b");
      const side=inside?u+.45:u*(.45+random()*.55);
      const left=col*u, top=row*u;
      Object.assign(bit.style,{width:side+"px",left:left+"px",top:top+"px"});
      if(!inside){
        bit.style.backgroundSize=size+"px";
        bit.style.backgroundPosition=(x-u*random()*9)+"px "+(y-top)+"px";
        bit.style.opacity=.48+random()*.5;
      }
      edge.append(bit);
    }
  }
  [[-3, .51,.69],[-5.5,.66,.45],[-1,.78,.96],[1,.61,.6]].forEach(([c,r,s])=>{
    const red=document.createElement("i");
    Object.assign(red.style,{width:u*s+"px",left:c*u+"px",top:Math.floor(r*h/u)*u+"px",background:"var(--red)"});
    edge.append(red);
  });
}
new ResizeObserver(fragments).observe(photo);
const canvas = $("canvas",photo), ctx=canvas.getContext("2d");
let frame;
function sweep(pointer){
  if(!motion.matches || !picture.naturalWidth || !ctx)return;
  cancelAnimationFrame(frame);
  const w=canvas.width=photo.clientWidth,h=canvas.height=photo.clientHeight;
  const start=performance.now(), u=Math.ceil(w/39), size=Math.max(w,h), scale=picture.naturalWidth/size;
  const tick=time=>{
    const t=(time-start)/(pointer?350:870);
    ctx.clearRect(0,0,w,h);
    if(t>=1 || !motion.matches || photo.getBoundingClientRect().bottom<0)return;
    for(let y=0;y<h;y+=u) for(let x=0;x<w;x+=u){
      const distance=pointer ? Math.hypot(pointer.offsetX-x,pointer.offsetY-y)/70+t :
        Math.abs((x/w*.75+y/h*.25)-(t*1.42-.21))/.16;
      if(distance>=1)continue;
      const k=1-distance;
      ctx.globalAlpha=k;
      ctx.drawImage(picture,(x+(size-w)*.5)*scale,(y+(size-h)*(narrow.matches ? .22 : .5))*scale,3,3,x+Math.sin(y*5)*u*k*.7,y,u,u);
    }
    frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
}
$("#replay").onclick=()=>sweep();
photo.onpointermove=e=>{if(e.pointerType==="mouse" && !narrow.matches)sweep(e)};
function setReplay(){ $("#replay").hidden=!motion.matches; }
motion.addEventListener("change",setReplay);
setReplay();

const services = $$(".services article"), example=$(".example");
function service(i){
  services.forEach((s,j)=>{
    $("button",s).setAttribute("aria-expanded",i===j);
    $("div",s).hidden=i!==j;
  });
  (narrow.matches?services[i]:$(".showcase")).append(example);
  example.dataset.index=i;
  $(".flow").hidden=i!==2;
  $(".browser").hidden=i===2;
  if(i<2){
    $(".browser img").src="../../public/work/"+(i?"geointelligent/home.webp":"empirical-india.webp");
    $(".browser img").alt=i?"GeoIntelligent landing page":"Empirical India manufacturing website";
    $(".browser .mono").lastChild.textContent=i?"geointel-five.vercel.app":"empiricalindia.com";
    if(motion.matches) $(".browser").animate([{opacity:.3,transform:"translateY(7px)"},{opacity:1,transform:"none"}],{duration:240});
  }
}
services.forEach((s,i)=>$("button",s).onclick=()=>{
  service(i);
  if(narrow.matches)s.scrollIntoView({block:"nearest"});
});
narrow.addEventListener("change",()=>service(Number(example.dataset.index)));
service(0);

function press(selector,index){
  $$("button",$(selector)).forEach((b,i)=>b.setAttribute("aria-pressed",i===index));
}
function control(selector,fn){
  $$("button",$(selector)).forEach((b,i)=>b.onclick=()=>{press(selector,i);fn(i,b)});
}
const icon = s => s.icon.endsWith(".svg") ? '<img class="glyph" alt="" src="'+s.icon+'">' :
  '<span class="glyph" aria-hidden="true">'+({api:"{ }",mvc:"▤"})[s.icon]+'</span>';
const groupTitles=["Frontend development","Backend & databases","Cloud & deployment","Developer tools & AI"];
let selected=skills[0], group=-1, map=false;
const directory=$("#directory"), detail=$("#detail");
const byName=name=>skills.find(s=>s.name===name);
for(const name of ["React.js","Next.js","TypeScript","Node.js","MongoDB","Tailwind CSS"]){
  const link=document.createElement("a");
  link.href="#stack";
  link.innerHTML=icon(byName(name))+name;
  link.onclick=e=>{
    group=-1;draw();choose(byName(name));
    if(narrow.matches){e.preventDefault();detail.scrollIntoView()}
  };
  $(".ribbon").append(link);
}
function draw(){
  press("#groups",group+1);
  directory.classList.toggle("map",map);
  directory.innerHTML=groupTitles.map((title,index)=>group===-1||group===index?
    '<div class="discipline"><h3>'+title+'</h3><div class="nodes">'+skills.filter(s=>s.group===index).map(s=>
      '<button data-skill="'+s.name+'">'+icon(s)+s.name+'</button>').join("")+'</div></div>':"").join("");
  $$("button",directory).forEach(b=>b.onclick=()=>choose(byName(b.dataset.skill),true));
}
function connections(){
  $("svg",directory)?.remove();
  if(!map)return;
  const bounds=directory.getBoundingClientRect();
  const box=el=>{const r=el.getBoundingClientRect();return [r.x-bounds.x+r.width/2,r.y-bounds.y+r.height/2]};
  const active=$("[aria-pressed=true]",directory);
  if(!active)return;
  const [a,b]=box(active);
  const paths=$$(".connected",directory).map(n=>{
    const [x,y]=box(n), mid=(x+a)*.5;
    return '<path d="M'+a+' '+b+' C'+mid+' '+b+' '+mid+' '+y+' '+x+' '+y+'"/>';
  });
  directory.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true">'+paths.join("")+'</svg>');
}
function choose(skill,fromList=false){
  selected=skill;
  if(group!==-1 && selected.group!==group){group=-1;draw()}
  const {name,role,summary,connects,projects,layer}=selected;
  $$(".nodes button").forEach(b=>{
    b.setAttribute("aria-pressed",b.dataset.skill===name);
    b.classList.toggle("connected",connects.includes(b.dataset.skill));
  });
  detail.innerHTML='<div class="mono label">'+role+'</div><h3>'+icon(selected)+name+'</h3><p>'+summary+
    '</p><h4 class="mono">Connected to</h4><div class="links">'+connects.map(n=>'<button>'+n+'</button>').join("")+
    '</div>'+(projects.length?'<h4 class="mono">Featured work</h4><div class="links">'+projects.map(i=>'<a href="#'+["geo","empirical","portfolio"][i]+'">'+cases[i].title+' ↗</a>').join("")+'</div>':"")+
    '<div id="layers" class="tabs"><button>Client</button><button>Server</button><button>Data</button></div><code></code>';
  $$(".links button",detail).forEach(b=>b.onclick=()=>{choose(byName(b.textContent));$(".links button", detail).focus({preventScroll:true})});
  press("#layers",layer);
  $("code",detail).textContent=[ "root.render(<App />)",'app.get("/projects", listProjects)',"db.projects.find({})"][layer];
  control("#layers",i=>{choose(byName(["React.js","Node.js","MongoDB"][i]));$("#layers [aria-pressed=true]").focus({preventScroll:true})});
  connections();
  if(narrow.matches && fromList){
    detail.scrollIntoView({block:"nearest"});
  }
}
new ResizeObserver(connections).observe(directory);
control("#groups",i=>{group=i-1;draw();choose(group===-1?selected:skills.find(s=>s.group===group))});
control("#modes",i=>{map=!!i;draw();choose(selected)});
draw();choose(selected);

// Elevation contours drawn for this project stage.
for(let i=0;i<38;i++){
  const line=document.createElementNS("http://www.w3.org/2000/svg","path");
  line.setAttribute("d","M-10 "+(130+i*10)+" C180 "+(170+i*9)+" 120 "+(500+i*3)+" 360 "+(465+i*4)+" S760 "+(20+i*14)+" 813 "+(30+i*10)+" S920 "+(-25+i*8)+" 1010 "+(-38+i*8));
  $("#terrain").append(line);
}
control("#devices",(_,b)=>$(".scene").dataset.mode=b.textContent.toLowerCase());
function notes(i){
  const p=cases[0];
  $("#note").innerHTML=i===2?p.architecture.map(a=>'<div><strong>'+a.step+'</strong> · '+a.stack+'</div>').join(""):
   '<p>'+(i===1?p.sections[1].body+" "+p.sections[2].body:"Search by business type and location. GeoIntelligent finds matching listings through Google Places and uses Gemini to summarize each lead. I built the backend and initial frontend. My teammate refined the UI and added motion.")+'</p><div class="mono">'+p.technologies.join(" / ")+'</div>';
}
control("#notes",notes);notes(0);
$("#architecture-link").onclick=()=>$("#notes button:last-child").click();

const modal=$("dialog"), contents=$("#contents");
$("#close").onclick=()=>modal.close();
function command(){
  $("#dialog-title").textContent="Jump to";
  contents.innerHTML='<input type="search" aria-label="Find a section or skill" placeholder="Search sections or skills"><div id="results"></div>';
  const input=$("input",contents);
  const results=[...menuLinks.map(a=>[a.textContent,a.hash]),...skills.map(s=>[s.name,"#stack",s])];
  input.oninput=()=>{
    const matches=results.filter(([name])=>name.toLowerCase().includes(input.value.toLowerCase()));
    $("#results").innerHTML=matches.map(([name,href])=>'<a href="'+href+'">'+name+'</a>').join("")||"No matches";
    $$("#results a").forEach((a,i)=>a.onclick=()=>{modal.close();if(matches[i][2]){choose(matches[i][2]);if(narrow.matches)a.href="#detail"}});
  };
  input.oninput();modal.showModal();input.focus();
}
$("#menu").onclick=command;
document.addEventListener("keydown",e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(modal.open)modal.close();else command()}
  if(e.key==="Enter" && e.target.matches("dialog input"))$("#results a")?.click();
});
$$("[data-case]").forEach(b=>b.onclick=()=>{
  const p=cases[+b.dataset.case];
  $("#dialog-title").textContent=p.title;
  contents.innerHTML='<img alt="" src="'+$("img",b.closest("article")).getAttribute("src")+'"><p>'+p.summary+'</p>'+
    p.sections.map(s=>'<h3>'+s.title+'</h3><p>'+s.body+'</p>').join("")+'<h3>Architecture</h3>'+
    p.architecture.map(a=>'<p><b>'+a.step+'</b> · '+a.stack+'</p>').join("")+
    p.links.map(l=>'<a class="line" href="'+(l.href==="/"? "#home":l.href)+'">'+l.label+' ↗</a>').join("");
  $$("a",contents).forEach(a=>a.onclick=()=>modal.close());
  modal.showModal();modal.scrollTop=0;
});
control("#topics",()=>{});
$("#copy").onclick=async()=>{
  try{await navigator.clipboard.writeText($(".email a").textContent);$("#copied").textContent="Email copied"}
  catch{getSelection().selectAllChildren($(".email a"));$("#copied").textContent="Address selected for copying"}
};
$("form").onsubmit=e=>{
  e.preventDefault();
  const fields=new FormData(e.target);
  const body=fields.get("message")+"\n\n"+fields.get("name")+"\n"+fields.get("email");
  location.href=$(".email a").href+"?subject="+encodeURIComponent($("#topics [aria-pressed=true]").textContent)+"&body="+encodeURIComponent(body);
};
