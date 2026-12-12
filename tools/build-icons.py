"""Build the PBHICON block (JS + CSS) from Lucide SVGs and write it into the apps.

  npm install --no-save lucide-static@1.91.0      (in this folder or set LUCIDE=/path/to/lucide-static)
  python3 tools/build-icons.py

Rewrites the /*PBHICON*/ script and /*PBHICON-CSS*/ style blocks in the four apps. To offer a new
icon, add a row to MAP (lucide name, tint group, the emoji stored in the data, other emoji that
should show it) and rerun. index.html has no script: its icons were written into the page once,
and a rerun only refreshes its CSS."""
import re, os, sys, json
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LU = os.environ.get("LUCIDE") or os.path.join(REPO,"node_modules","lucide-static")

# key (lucide name), tint group, canonical emoji, aliases...
# groups: 0 routine/learning (blue) 1 chores/care (teal) 2 rewards/food (gold)
#         3 kindness/feelings (berry) 4 play/media (violet) 5 outside/body/animals (green)
MAP = [
 # rewards first: the picker opens on what parents reach for most
 ("star",2,"⭐","🌟","★","✩"),("gift",2,"🎁"),("sparkles",2,"✨"),("trophy",2,"🏆"),("medal",2,"🥇","🏅","🎖️"),
 ("crown",2,"👑"),("gem",2,"💎"),("party-popper",2,"🎉","🎊"),("balloon",2,"🎈"),
 ("coins",2,"💰","💵","💸","🪙"),("piggy-bank",2,"🐷"),("wallet",2,"👛","💳"),
 ("ice-cream-cone",2,"🍦"),("ice-cream-bowl",2,"🍨"),("cookie",2,"🍪"),("candy",2,"🍬"),("lollipop",2,"🍭"),
 ("cake",2,"🎂","🍰","🧁"),("pizza",2,"🍕"),("popcorn",2,"🍿"),("sandwich",2,"🥪"),("soup",2,"🍲"),
 ("apple",2,"🍎","🍏"),("carrot",2,"🥕"),("salad",2,"🥗","🥦"),
 # play and media
 ("gamepad-2",4,"🎮"),("joystick",4,"🕹️"),("tv",4,"📺"),("film",4,"🎬","🎥"),("music",4,"🎵","🎶","🎼"),
 ("disc-3",4,"💃","🕺","💿"),("mic",4,"🎤"),("guitar",4,"🎸"),("piano",4,"🎹"),("drum",4,"🥁"),
 ("palette",4,"🎨","🖍️"),("puzzle",4,"🧩"),("blocks",4,"🧸"),("toy-brick",4,"🧱"),("dices",4,"🎲"),
 ("drama",4,"🎭"),("ferris-wheel",4,"🎡","🎠"),("rocket",4,"🚀"),("car",4,"🚗","🚙"),("tent",4,"⛺","🏕️"),
 # kindness and feelings
 ("heart",3,"❤️","💛","💙","💚","💜","🧡","💗","💖","🩷"),("hand-heart",3,"🙏","🫶"),
 ("heart-handshake",3,"🤗"),("handshake",3,"🤝"),("hand-helping",3,"🙌"),("users",3,"👫","👭","👬","👪"),
 ("smile",3,"😊","🙆","🙂","☺️"),("laugh",3,"😄","😂","😁","😃"),("wind",3,"🧘","🌬️"),
 ("thumbs-up",3,"👍"),("thumbs-down",3,"👎"),("angry",3,"😠","😡"),("baby",3,"👶"),
 ("flame",3,"🔥"),("zap",3,"⚡"),
 # routine and learning
 ("sun",0,"☀️","🌞","🌅"),("moon",0,"🌙","🌛"),("bed",0,"🛏️","😴"),("alarm-clock",0,"⏰"),
 ("clock",0,"🕐","🕒"),("timer",0,"⏱️","⏲️"),("hourglass",0,"⏳","⌛"),("calendar",0,"🗓️","📅","📆"),
 ("book-open",0,"📖","📚"),("book-x",0,"📕"),("notebook-pen",0,"📝","✍️"),("pencil",0,"✏️"),
 ("graduation-cap",0,"🎓"),("school",0,"🏫"),("backpack",0,"🎒"),("brain",0,"🧠"),("ear",0,"👂"),
 ("toothbrush",0,"🦷","🪥"),("shower-head",0,"🚿"),("bath",0,"🛁"),("shirt",0,"👕","👚","👔"),
 ("utensils",0,"🍽️","🍴"),("smartphone",0,"📱","📲"),("eye-off",0,"🕵️","🙈"),("ban",0,"⛔","🚫"),
 ("triangle-alert",0,"⚠️","❗"),("rotate-ccw",0,"🔄","🔁"),
 # chores and care
 ("broom",1,"🧹"),("spray-can",1,"🧽","🧴"),("bubbles",1,"🫧","🧼"),("shopping-basket",1,"🧺","🛒"),
 ("house",1,"🏠","🏡"),("trash-2",1,"🗑️"),("wrench",1,"🔧","🛠️"),("droplets",1,"💧"),
 ("paw-print",1,"🐾"),("sprout",1,"🌱","🪴"),
 # outside, body, animals
 ("trees",5,"🏞️","🌳","🌲"),("flower",5,"🌸","🌼","🌺","🌷"),("leaf",5,"🍃","🍀","🌿"),("rainbow",5,"🌈"),
 ("cloud-sun",5,"🌥️","⛅","🌤️"),("snowflake",5,"❄️","☃️"),("footprints",5,"🏃","👣","🚶"),
 ("person-standing",5,"🤸"),("bike",5,"🚲","🚴"),("dumbbell",5,"💪","🏋️"),("volleyball",5,"🏐"),
 ("cat",5,"🐱","🐈"),("dog",5,"🐶","🐕"),("rabbit",5,"🐰","🐇"),("panda",5,"🐼"),("turtle",5,"🐢"),
 ("bird",5,"🐦","🐤"),("fish",5,"🐟","🐠"),("squirrel",5,"🐿️"),("snail",5,"🐌"),("bug",5,"🐞","🐛"),
]
# app chrome only, never offered in the picker
CHROME = ["settings","volume-2","volume-x","undo-2","check","x","file-text","watch","plus"]
LABEL = {"gamepad-2":"video game","disc-3":"dance","dices":"dice","blocks":"toy blocks","toy-brick":"building bricks",
 "hand-heart":"thank you","heart-handshake":"hug","hand-helping":"helping hand","users":"together","wind":"calm breathing",
 "book-x":"book not done","notebook-pen":"homework","eye-off":"sneaking","ban":"not allowed","triangle-alert":"warning",
 "rotate-ccw":"again","broom":"tidy up","spray-can":"cleaning","bubbles":"washing","shopping-basket":"basket",
 "trash-2":"trash","trees":"park","footprints":"running","person-standing":"active play","dumbbell":"strong",
 "volleyball":"ball","ferris-wheel":"wheel","party-popper":"party","ice-cream-cone":"ice cream","ice-cream-bowl":"sundae",
 "cloud-sun":"cloudy morning","joystick":"joystick","drama":"pretend play","salad":"vegetables","sprout":"plants",
 "paw-print":"pet care","alarm-clock":"alarm","sun":"morning","moon":"bedtime","utensils":"mealtime","tv":"TV show"}

def num(s): return float(s)
def fmt(x):
    s=("%.3f"%x).rstrip("0").rstrip(".")
    return "0" if s in ("-0","") else s
def el2d(tag, a):
    if tag=="path":
        d=a["d"].lstrip()
        return ("M0 0"+d) if d.startswith("m") else d   # a leading m counts from 0,0; once joined it would count from the last point
    if tag=="circle":
        cx,cy,r=num(a.get("cx",0)),num(a.get("cy",0)),num(a["r"])
        return f"M{fmt(cx-r)} {fmt(cy)}a{fmt(r)} {fmt(r)} 0 1 0 {fmt(2*r)} 0a{fmt(r)} {fmt(r)} 0 1 0 {fmt(-2*r)} 0"
    if tag=="ellipse":
        cx,cy,rx,ry=num(a.get("cx",0)),num(a.get("cy",0)),num(a["rx"]),num(a["ry"])
        return f"M{fmt(cx-rx)} {fmt(cy)}a{fmt(rx)} {fmt(ry)} 0 1 0 {fmt(2*rx)} 0a{fmt(rx)} {fmt(ry)} 0 1 0 {fmt(-2*rx)} 0"
    if tag=="line":
        return f"M{a['x1']} {a['y1']}L{a['x2']} {a['y2']}"
    if tag in ("polyline","polygon"):
        p=re.findall(r"-?[\d.]+",a["points"]); pts=[(p[i],p[i+1]) for i in range(0,len(p),2)]
        return "M"+"L".join(f"{x} {y}" for x,y in pts)+("Z" if tag=="polygon" else "")
    if tag=="rect":
        x,y,w,h=num(a.get("x",0)),num(a.get("y",0)),num(a["width"]),num(a["height"])
        rx=num(a.get("rx",a.get("ry",0))); ry=num(a.get("ry",a.get("rx",0)))
        rx=min(rx,w/2); ry=min(ry,h/2)
        if rx==0 and ry==0: return f"M{fmt(x)} {fmt(y)}h{fmt(w)}v{fmt(h)}h{fmt(-w)}Z"
        return (f"M{fmt(x+rx)} {fmt(y)}h{fmt(w-2*rx)}a{fmt(rx)} {fmt(ry)} 0 0 1 {fmt(rx)} {fmt(ry)}v{fmt(h-2*ry)}"
                f"a{fmt(rx)} {fmt(ry)} 0 0 1 {fmt(-rx)} {fmt(ry)}h{fmt(-(w-2*rx))}a{fmt(rx)} {fmt(ry)} 0 0 1 {fmt(-rx)} {fmt(-ry)}"
                f"v{fmt(-(h-2*ry))}a{fmt(rx)} {fmt(ry)} 0 0 1 {fmt(rx)} {fmt(-ry)}Z")
    raise ValueError(tag)

def icon_d(name):
    f=f"{LU}/icons/{name}.svg"
    if not os.path.exists(f): sys.exit("missing icon "+name)
    t=open(f,encoding="utf8").read()
    body=t[t.index(">",t.index("<svg"))+1:t.rindex("</svg>")]
    out=[]
    for m in re.finditer(r"<(\w+)([^>]*?)/?>",body):
        tag=m.group(1); a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(2)))
        out.append(el2d(tag,a))
    d="".join(out)
    d=re.sub(r"\s+"," ",d)
    d=re.sub(r" ?([MLHVCSQTAZmlhvcsqtaz]) ?",r"\1",d)
    return d

def strip(e): return e.replace("️","")
keys=[m[0] for m in MAP]
assert len(keys)==len(set(keys)), "dup key"
seen={}
for m in MAP:
    for e in m[2:]:
        s=strip(e); assert s not in seen, f"emoji {e} in {seen.get(s)} and {m[0]}"; seen[s]=m[0]
P={k:icon_d(k) for k in keys+CHROME}
LIC=open(f"{LU}/LICENSE",encoding="utf8").read().strip()

def js(subset=None):
    ks=keys+CHROME if subset is None else subset
    pj=",".join(f'"{k}":"{P[k]}"' for k in ks)
    if subset is not None:
        return f"""/*PBHICON*/
/* Line icons from Lucide (lucide.dev), used under the ISC License:
{LIC}
*/
const PBHICON=(()=>{{
  const P={{{pj}}};
  function svg(k,cls){{ const d=P[k]; return d?`<svg class="ic${{cls?" "+cls:""}}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${{d}}"/></svg>`:""; }}
  return {{svg}};
}})();
/*/PBHICON*/"""
    mj=json.dumps([[m[0],m[1]]+list(m[2:]) for m in MAP],ensure_ascii=False,separators=(",",":"))
    lj=json.dumps(LABEL,ensure_ascii=False,separators=(",",":"))
    return f"""/*PBHICON*/
/* Line icons from Lucide (lucide.dev), used under the ISC License:
{LIC}
*/
/* One icon set for every phone. Items still store an emoji (so older copies of the app, backups and
   Family Sync keep working); the emoji is only a key into this table. An emoji with no icon here
   (typed by a parent, or an old avatar) is shown as the emoji itself. */
const PBHICON=(()=>{{
  const P={{{pj}}};
  const M={mj};
  const LBL={lj};
  const norm=e=>String(e==null?"":e).replace(/\\uFE0F/g,"").trim();
  const E2K={{}}, K2E={{}}, TINT={{}};
  M.forEach(([k,t,...es])=>{{ K2E[k]=es[0]; TINT[k]=t; es.forEach(e=>{{ E2K[norm(e)]=k; }}); }});
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}}[c]));
  const key=e=>E2K[norm(e)]||null;
  const label=k=>LBL[k]||k.replace(/-\\d+$/,"").replace(/-/g," ");
  function svg(k,cls){{ const d=P[k]; return d?`<svg class="ic${{cls?" "+cls:""}}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${{d}}"/></svg>`:""; }}
  /* html(emoji)            the icon (or the emoji) inline, sized by the surrounding font
     html(emoji,{{tile:1}})   the same inside a tinted rounded square: line icons read better
                            for young children on a coloured ground than bare strokes
     html(emoji,{{tile:1,tint:3}})  force the tint (3 = red, for take-aways and fines) */
  function html(e,o){{ const k=key(e), tile=o&&o.tile;
    if(tile) return k?`<span class="ict t${{o.tint!=null?o.tint:TINT[k]}}" aria-hidden="true">${{svg(k)}}</span>`:`<span class="ict emo" aria-hidden="true">${{esc(norm(e))}}</span>`;
    return k?svg(k):(norm(e)?`<span class="ic-emo" aria-hidden="true">${{esc(norm(e))}}</span>`:""); }}
  function name(e){{ const k=key(e); return k?label(k):norm(e); }}
  /* icon picker: a sheet of its own on top of whatever is open; resolves to an emoji, or null on cancel */
  let sc=null, done=null;
  function close(v){{ if(!sc) return; sc.classList.remove("open"); const d=done; done=null; if(d) d(v); }}
  function build(){{
    sc=document.createElement("div"); sc.className="scrim pbhic-scrim";
    sc.innerHTML=`<div class="sheet pbhic-sheet" aria-labelledby="pbhicH"><h2 id="pbhicH">Choose an icon</h2><p class="sub" id="pbhicFor"></p>
      <div class="pbhic-grid">${{M.map(([k])=>`<button type="button" class="pbhic-o" data-k="${{k}}" aria-label="${{esc(label(k))}}" title="${{esc(label(k))}}" aria-pressed="false">${{html(K2E[k],{{tile:1}})}}</button>`).join("")}}</div>
      <div class="pbhic-own"><label for="pbhicIn">Or type any emoji</label><div class="pbhic-ownrow"><input id="pbhicIn" type="text" maxlength="8" autocomplete="off" spellcheck="false"/><button type="button" class="btn ghost" id="pbhicUse">Use</button></div></div>
      <div class="pbhic-act"><button type="button" class="btn ghost" data-cancel>Cancel</button></div></div>`;
    document.body.appendChild(sc);
    sc.addEventListener("click",ev=>{{ if(ev.target===sc) close(null); const b=ev.target.closest(".pbhic-o"); if(b) close(K2E[b.dataset.k]); }});
    sc.querySelector("[data-cancel]").onclick=()=>close(null);
    const inp=sc.querySelector("#pbhicIn"), use=()=>{{ const v=inp.value.trim().slice(0,8); if(v) close(v); else inp.focus(); }};
    sc.querySelector("#pbhicUse").onclick=use;
    inp.addEventListener("keydown",ev=>{{ if(ev.key==="Enter"){{ ev.preventDefault(); use(); }} }});
  }}
  function pick(cur,what){{
    if(!sc) build(); if(done) close(null);
    const k=key(cur);
    sc.querySelector("#pbhicFor").textContent=what?"For “"+what+"”":"";
    sc.querySelectorAll(".pbhic-o").forEach(b=>{{ const on=b.dataset.k===k; b.setAttribute("aria-pressed",on?"true":"false"); b.toggleAttribute("data-autofocus",on); }});
    if(!k) sc.querySelector(".pbhic-o").setAttribute("data-autofocus","");
    sc.querySelector("#pbhicIn").value=(!k&&norm(cur))?norm(cur):"";
    return new Promise(res=>{{ done=res; sc.classList.add("open"); }});
  }}
  /* emoji button for a settings row: shows the icon, opens the picker, calls set(emoji) on a choice */
  function button(cls,cur,what,set){{
    const b=document.createElement("button"); b.type="button"; b.className=cls+" emb";
    const w=()=>String((typeof what==="function"?what():what)||"").trim();
    const show=v=>{{ b.innerHTML=html(v,{{tile:1}}); b.setAttribute("aria-label","Icon"+(name(v)?": "+name(v):"")+(w()?", for "+w():"")+". Change"); }};
    show(cur); b.onclick=()=>pick(cur,w()).then(v=>{{ if(v==null) return; cur=v; show(v); set(v); b.focus(); }});
    return b;
  }}
  return {{svg,html,key,name,pick,button,d:k=>P[k]||"",tint:k=>TINT[k]}};
}})();
/*/PBHICON*/"""

def css(theme):
    if theme=="light":
        tints=[("#DCE8F8","#2F5FA8"),("#D3EEE6","#1F6461"),("#FFEFC2","#8A5A00"),("#FBE1E5","#A8324B"),("#E8E2F7","#5443A0"),("#DDF1D3","#386E22")]
    else:
        tints=[("rgba(125,180,245,.17)","#A9CBF6"),("rgba(58,167,163,.2)","#86D9D2"),("rgba(255,196,77,.17)","#FFD584"),
               ("rgba(255,120,140,.17)","#FFA6B5"),("rgba(170,150,255,.18)","#C9BDFF"),("rgba(140,220,110,.17)","#AEE696")]
    tc="".join(f".ict.t{i}{{background:{b};color:{f};}}" for i,(b,f) in enumerate(tints))
    return f"""<style>/*PBHICON-CSS*/
.ic{{width:1em;height:1em;display:inline-block;vertical-align:-.14em;flex:0 0 auto;overflow:visible;}}
.ic-emo{{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;}}
.ict{{display:inline-grid;place-items:center;width:1.55em;height:1.55em;border-radius:.42em;vertical-align:middle;line-height:1;flex:0 0 auto;}}
.ict .ic{{width:.92em;height:.92em;}}
.ict.emo{{font-size:.95em;width:1.63em;height:1.63em;}}
{tc}
.emb{{display:grid;place-items:center;padding:0;cursor:pointer;border:2px solid var(--line);border-radius:12px;background:transparent;color:inherit;font-size:1.05rem;}}
.pbhic-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(50px,1fr));gap:6px;margin:6px 0 14px;}}
.pbhic-o{{height:50px;border-radius:14px;border:2px solid transparent;background:transparent;font-size:1.25rem;display:grid;place-items:center;cursor:pointer;padding:0;color:inherit;}}
.pbhic-o[aria-pressed="true"]{{border-color:currentColor;}}
.pbhic-own label{{display:block;font-size:.78rem;letter-spacing:.5px;text-transform:uppercase;font-weight:700;margin-bottom:6px;opacity:.8;}}
.pbhic-ownrow{{display:flex;gap:8px;}} .pbhic-ownrow input{{flex:1;min-width:0;font-size:1.3rem;}} .pbhic-ownrow .btn{{flex:0 0 auto;padding:12px 18px;}}
.pbhic-act{{display:flex;gap:10px;margin-top:14px;}}
.pbhic-scrim{{z-index:300;}}
.pbh-vh{{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}}
/*/PBHICON-CSS*/</style>"""

def inject(path, js_block, css_block):
    t=open(path,encoding="utf8").read()
    t=re.sub(r"<style>/\*PBHICON-CSS\*/.*?/\*/PBHICON-CSS\*/</style>\n?","",t,flags=re.S)
    t=re.sub(r"<script>/\*PBHICON\*/.*?/\*/PBHICON\*/</script>\n?","",t,flags=re.S)
    assert t.count("</head>")==1
    t=t.replace("</head>",css_block+"\n</head>",1)
    i=t.index("<script",t.index("<body"))
    t=t[:i]+"<script>"+js_block+"</script>\n"+t[i:]
    open(path,"w",encoding="utf8").write(t)

if __name__=="__main__":
    full=js()
    for f,th in [("points-tracker.html","light"),("prize-wheel.html","light"),("screen-time-tracker.html","dark"),("teen-allowance-tracker.html","dark")]:
        inject(f"{REPO}/{f}",full,css(th))
    # the hub has no script: write the few icons it needs straight into the page
    ix=f"{REPO}/index.html"; t=open(ix,encoding="utf8").read()
    t=re.sub(r"<style>/\*PBHICON-CSS\*/.*?/\*/PBHICON-CSS\*/</style>\n?","",t,flags=re.S)
    def sv(k): return f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{P[k]}"/></svg>'
    for e,k in [("📄","file-text"),("📱","smartphone"),("🤖","smartphone"),("⌚","watch"),("⭐","star"),("🎁","gift"),("🔄","rotate-ccw"),("⚙️","settings")]:
        t=t.replace(e,sv(k))
    t=t.replace("</head>",css("light")+"\n</head>",1)
    open(ix,"w",encoding="utf8").write(t)
    print("icons",len(keys),"chrome",len(CHROME),"js bytes",len(full.encode()))
