#!/usr/bin/env python3
"""SahoraTech social artboards v2 — creative/editorial poster system.
Run: python build_posts.py   -> generator.html + posts.json
"""
from pathlib import Path
from html import escape
import re, json

ROOT = Path(__file__).resolve().parent

# kind: hero | poster | editorial | collage | signal | manifesto | grid | launch
# fmt:  square (1080x1080) | portrait (1080x1350) | landscape (1200x627)
POSTS = [
    # ---------------- Instagram / Albanian (01-18) ----------------
    dict(kind="hero", fmt="square", eyebrow="WEB DEVELOPMENT / 01", tag="DIGITAL EXPERIENCES",
         title="NDËRTUAR<br>PËR TË<br><em>FUNKSIONUAR.</em>", body="Dizajn. Shpejtësi. Qëllim."),
    dict(kind="editorial", fmt="square", eyebrow="THE 90-DAY PLAN", number="90",
         title="DITË PËR<br>NJË SISTEM<br>QË RRI.", body="Zbulim → Dizajn → Ndërtim → Optimizim", tag="01 / PROCESS"),
    dict(kind="collage", fmt="portrait", eyebrow="SOCIAL MEDIA / 02", tag="STRATEGJ · PËRMBAJTJE · RRITJE",
         title="PËRMBAJTJE<br>QË BËHET<br><em>BISEDË.</em>",
         cards=["STRATEGJ", "DIZAJN & COPY", "ANALITIKË"], body="@sahoratech"),
    dict(kind="poster", fmt="square", eyebrow="WEBSITE AUDIT", tag="5 SHENJA",
         title="FAQA JOTE<br><em>NUK FLET?</em>", body="Ndërkohë që konkurrentët flasin."),
    dict(kind="signal", fmt="square", eyebrow="HOW WE WORK", tag="NGA IDEJA TE LANSIMI",
         title="NE<br>NDËRTOJMË.<br><em>TI RRI.</em>", body="DISCOVER / DESIGN / BUILD / SCALE"),
    dict(kind="manifesto", fmt="square", eyebrow="THOUGHT OF THE WEEK",
         title="Një faqe e mirë nuk kërkon shpjegim. Ajo thjesht funksionon.", by="SAHORATECH"),
    dict(kind="grid", fmt="portrait", eyebrow="CAROUSEL / 01", tag="SWIPE TO EXPLORE",
         title="4 HAPA<br>PËR RRI<br><em>DIXHITALE.</em>", body="Një sistem. Çdo kanal."),
    dict(kind="collage", fmt="square", eyebrow="CUSTOM SYSTEMS / 03", tag="NDËRTUAR PËR TY",
         title="SISTEME QË<br>E BËJNË PUNËN<br><em>MË LEHTË.</em>",
         cards=["CRM & ERP", "REZERVIME", "DASHBOARD", "AUTOMATIZIM"], body="sahoratech.com"),
    dict(kind="hero", fmt="square", eyebrow="SOCIAL MEDIA / 04", tag="STRATEGY FIRST",
         title="SOCIAL<br><em>NUK ËSHTË</em><br>POSTIM.", body="Është strategji, përmbajtje dhe matje."),
    dict(kind="poster", fmt="square", eyebrow="E-COMMERCE", tag="DYQANI YT",
         title="OPEN<br><em>24/7.</em>", body="Gjithmonë hapur. Gjithmonë gati."),
    dict(kind="editorial", fmt="square", eyebrow="ALL-IN-ONE", number="06",
         title="NJË PARTNER.<br>ÇDO GJË.", body="Web · Social · Sisteme · Growth · Academy · IT", tag="NO HAND-OFFS"),
    dict(kind="grid", fmt="portrait", eyebrow="SAHORATECH ACADEMY / 05", tag="MËSO · NDËRTO · RRI",
         title="MËSO.<br>NDËRTO.<br><em>RRI.</em>", body="Programming track / Social media track"),
    dict(kind="hero", fmt="square", eyebrow="FROM PRISHTINA TO THE WORLD", tag="LOCAL ROOTS",
         title="NGA<br>PRISHTINA<br><em>PËR BOTË.</em>", body="Biznes lokal. Standard ndërkombëtar."),
    dict(kind="poster", fmt="square", eyebrow="CHECKLIST", tag="ÇDO FAQE",
         title="DUHET<br><em>KËTO 4.</em>", body="Shpejtësi · Përshtatje · Qartësi · Veprim"),
    dict(kind="collage", fmt="square", eyebrow="ENTERPRISE IT / 06", tag="IT PA ZHURMË",
         title="IT QË NUK<br><em>TË NDALË</em><br>PUNËN.",
         cards=["SUPPORT", "CLOUD", "SECURITY", "BACKUP"], body="sahoratech.com"),
    dict(kind="manifesto", fmt="square", eyebrow="REMINDER",
         title="Teknologjia duhet të punojë për ty, jo ti për të.", by="SAHORATECH"),
    dict(kind="signal", fmt="portrait", eyebrow="@SAHORATECH", tag="FOLLOW THE BUILD",
         title="DIGITAL<br>EXPERIENCES<br><em>ENGINEERED.</em>", body="Web · Social · Systems · Academy · IT"),
    dict(kind="launch", fmt="square", eyebrow="LET'S TALK",
         title="LE TË<br><em>NDËRTOJMË.</em>", body="Na shkruaj sot — ne do gjejmë rrugën.",
         contacts=["sahoratech@gmail.com", "+383 46 171 622", "sahoratech.com"]),

    # ---------------- LinkedIn / English (19-30) ----------------
    dict(kind="hero", fmt="landscape", eyebrow="SAHORATECH / DIGITAL AGENCY", tag="EST. 2024",
         title="DIGITAL EXPERIENCES,<br><em>ENGINEERED.</em>", body="A digital partner for ambitious teams."),
    dict(kind="editorial", fmt="landscape", eyebrow="WEB DEVELOPMENT / 01", number="01",
         title="WEB THAT<br>WORKS AS<br>HARD AS YOU.", body="Design systems · Performance · Scale", tag="BUILT TO PERFORM"),
    dict(kind="collage", fmt="landscape", eyebrow="SOCIAL MEDIA / 02", tag="STRATEGY · CONTENT · REPORTING",
         title="FROM CONTENT<br>TO<br><em>CONVERSATION.</em>",
         cards=["STRATEGY", "CONTENT", "INSIGHTS"], body="sahoratech.com"),
    dict(kind="grid", fmt="landscape", eyebrow="CUSTOM SYSTEMS / 03", tag="CRM · ERP · AUTOMATION",
         title="THE TOOLS<br>YOU ACTUALLY<br><em>NEED.</em>", body="Built around the way your team works."),
    dict(kind="signal", fmt="landscape", eyebrow="OUR APPROACH", tag="THE FIRST 90 DAYS",
         title="DISCOVER.<br>DESIGN.<br><em>DEPLOY.</em>", body="A clear path from brief to launch."),
    dict(kind="editorial", fmt="landscape", eyebrow="ALL-IN-ONE", number="06",
         title="PILLARS.<br>ONE PARTNER.", body="Web · Social · Systems · Growth · Academy · IT", tag="NO HAND-OFFS"),
    dict(kind="poster", fmt="landscape", eyebrow="SAHORATECH ACADEMY / 04", tag="NOW ENROLLING",
         title="LEARN TO BUILD.<br><em>LEARN TO GROW.</em>", body="Practical courses. Real projects."),
    dict(kind="hero", fmt="landscape", eyebrow="ENTERPRISE IT", tag="RELIABLE BY DESIGN",
         title="ENTERPRISE IT,<br><em>WITHOUT THE<br>NOISE.</em>", body="Support, infrastructure and security."),
    dict(kind="manifesto", fmt="landscape", eyebrow="ON CRAFT",
         title="Good design is invisible — until it's missing.", by="SAHORATECH"),
    dict(kind="grid", fmt="landscape", eyebrow="WHAT WE DO", tag="ONE TEAM",
         title="WHAT WE<br>HANDLE SO<br><em>YOU DON'T.</em>", body="Website · Content · Systems · Growth · IT"),
    dict(kind="collage", fmt="landscape", eyebrow="CAROUSEL / 01", tag="INSIDE SAHORATECH",
         title="FROM BRIEF<br>TO<br><em>BUILD.</em>",
         cards=["01 BRIEF", "02 DESIGN", "03 BUILD", "04 LAUNCH"], body="Swipe to explore →"),
    dict(kind="launch", fmt="landscape", eyebrow="START A CONVERSATION",
         title="LET'S BUILD<br><em>SOMETHING<br>GOOD.</em>", body="Tell us what you're working on.",
         contacts=["sahoratech@gmail.com", "sahoratech.com", "linkedin.com/in/sahora-tech"]),
]

SIZES = {"square": (1080, 1080), "portrait": (1080, 1350), "landscape": (1200, 627)}
PLATFORM = {"square": "INSTAGRAM", "portrait": "INSTAGRAM", "landscape": "LINKEDIN"}


def plain(html):
    return escape(re.sub(r"<[^>]+>", "", html))


def orb(cls=""):
    dots = "".join(f'<i class="p p{k}"></i>' for k in range(1, 10))
    return f'''<div class="orb {cls}" aria-hidden="true">
      <div class="orb__glow"></div><div class="orb__core"></div>
      <div class="orb__ring r1"></div><div class="orb__ring r2"></div><div class="orb__ring r3"></div>
      {dots}</div>'''


def body(post):
    k = post["kind"]
    t = post["title"]
    eb = escape(post["eyebrow"])
    tag = escape(post.get("tag", ""))
    sub = escape(post.get("body", ""))

    if k == "hero":
        return f'''
        {orb("orb--hero")}
        <div class="ghost ghost--hero" aria-hidden="true">ST</div>
        <div class="stack stack--bottom">
          <div class="eyebrow">{eb}</div>
          <h1 class="display display--hero">{t}</h1>
          <div class="hero-foot"><p class="sub">{sub}</p><span class="chip">{tag}</span></div>
        </div>'''

    if k == "poster":
        return f'''
        <div class="halftone" aria-hidden="true"></div>
        <div class="poster">
          <div class="display display--shadow" aria-hidden="true">{t}</div>
          <h1 class="display display--poster">{t}</h1>
          <div class="slash"></div>
        </div>
        <div class="poster-meta"><span class="mono">{sub}</span><span class="barcode"></span></div>
        <div class="side">{tag}</div>'''

    if k == "editorial":
        return f'''
        <div class="ghost-num" aria-hidden="true">{escape(post['number'])}</div>
        <div class="rule-v" aria-hidden="true"></div>
        <div class="ed-right">
          <div class="eyebrow">{eb}</div>
          <h1 class="display display--ed">{t}</h1>
          <p class="sub">{sub}</p>
          <div class="rule-h"></div>
          <div class="mono">{tag}</div>
        </div>
        <div class="side">{post['number']} / SAHORATECH</div>'''

    if k == "collage":
        cards = "".join(
            f'<div class="card card--{i+1}"><span class="card__n">0{i+1}</span><span class="card__t">{escape(c)}</span><span class="card__x">↗</span></div>'
            for i, c in enumerate(post["cards"])
        )
        return f'''
        <div class="cards" aria-hidden="true">{cards}</div>
        <div class="stack stack--front">
          <div class="eyebrow">{eb}</div>
          <h1 class="display display--collage">{t}</h1>
          <div class="collage-foot"><span class="chip">{tag}</span><span class="mono">{sub}</span></div>
        </div>'''

    if k == "signal":
        bars = "".join(f'<i style="--h:{20 + (i*37)%85}px"></i>' for i in range(26))
        return f'''
        <div class="rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="wave" aria-hidden="true">{bars}</div>
        <div class="stack stack--signal">
          <div class="eyebrow eyebrow--center">{eb}</div>
          <h1 class="display display--signal">{t}</h1>
          <div class="mono mono--center">{sub} <span class="dot-sep">·</span> {tag}</div>
        </div>'''

    if k == "manifesto":
        return f'''
        <div class="quote-bg" aria-hidden="true">“</div>
        {orb("orb--manifesto")}
        <div class="stack stack--quote">
          <div class="eyebrow">{eb}</div>
          <h1 class="quote">{escape(post['title'])}</h1>
          <div class="quote-by"><span class="rule-short"></span>{escape(post['by'])}</div>
        </div>'''

    if k == "grid":
        cells = "".join(f'<i class="{("on" if i in (1,4,5,8) else "")}"></i>' for i in range(9))
        return f'''
        <div class="grid-lines" aria-hidden="true">{cells}</div>
        <div class="ghost ghost--grid" aria-hidden="true">04</div>
        <div class="stack stack--grid">
          <div class="eyebrow">{eb}</div>
          <h1 class="display display--grid">{t}</h1>
          <div class="grid-foot"><span class="mono">{sub}</span><span class="chip chip--rot">{tag}</span></div>
        </div>'''

    if k == "launch":
        contacts = "".join(f'<span class="contact">{escape(c)}</span>' for c in post["contacts"])
        return f'''
        {orb("orb--launch")}
        <div class="stack stack--launch">
          <div class="eyebrow">{eb}</div>
          <h1 class="display display--launch">{t}</h1>
        </div>
        <div class="launch-panel">
          <div class="arrow" aria-hidden="true">↗</div>
          <p class="sub sub--dark">{sub}</p>
          <div class="contacts">{contacts}</div>
        </div>'''
    raise ValueError(k)


def artboard(post, i):
    w, h = SIZES[post["fmt"]]
    n = f"{i:02d}"
    return f'''
  <div class="board board--{post['fmt']}" id="post-{n}" data-format="{post['fmt']}" style="width:{w}px;height:{h}px">
    <div class="bg-grid" aria-hidden="true"></div>
    <div class="bg-bloom" aria-hidden="true"></div>
    <div class="noise" aria-hidden="true"></div>
    <div class="cross cross--tl" aria-hidden="true"></div>
    <div class="cross cross--br" aria-hidden="true"></div>
    <header class="top">
      <div class="lockup">
        <img src="../public/brand/sahora-icon-512.png" alt="" class="lockup__icon" />
        <span class="lockup__text">SAHORA<span>Tech</span></span>
      </div>
      <div class="top__meta">S/ {n} <span>—</span> {PLATFORM[post['fmt']]}</div>
    </header>
    <main class="content content--{post['kind']}">{body(post)}</main>
    <footer class="bottom">
      <span>sahoratech.com <span class="foot-dot">●</span> 2026</span>
      <span>{n} / 30</span>
    </footer>
  </div>'''


CSS = r"""
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#04050a}
/* show a single artboard when opened with #post-NN */
body:has(.board:target) .board:not(:target){display:none}
body{font-family:'Inter',Segoe UI,sans-serif;-webkit-font-smoothing:antialiased}
.board{position:relative;overflow:hidden;isolation:isolate;color:#f2f5fa;background:#04050a;
  display:flex;flex-direction:column;justify-content:space-between;padding:64px}
.board--portrait{padding:78px 64px}
.board--landscape{padding:38px 52px}
.bg-grid{position:absolute;inset:0;z-index:-3;opacity:.7;
  background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),
                   linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);
  background-size:80px 80px;
  -webkit-mask-image:radial-gradient(ellipse at 50% 45%,#000 5%,transparent 75%);
  mask-image:radial-gradient(ellipse at 50% 45%,#000 5%,transparent 75%)}
.bg-bloom{position:absolute;z-index:-3;width:1000px;height:1000px;left:38%;top:-38%;
  background:radial-gradient(circle,rgba(43,107,255,.22),transparent 62%);filter:blur(10px)}
.noise{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:.055;mix-blend-mode:screen;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.cross{position:absolute;width:16px;height:16px;z-index:2;opacity:.55}
.cross::before,.cross::after{content:"";position:absolute;background:#8fb0ff}
.cross::before{left:50%;top:0;width:1px;height:100%;transform:translateX(-50%)}
.cross::after{top:50%;left:0;height:1px;width:100%;transform:translateY(-50%)}
.cross--tl{left:34px;top:34px}
.cross--br{right:34px;bottom:34px}
.top,.bottom{display:flex;align-items:center;justify-content:space-between;position:relative;z-index:6}
.lockup{display:flex;align-items:center;gap:11px}
.lockup__icon{width:36px;height:36px;border-radius:9px}
.lockup__text{font-family:'Sora',sans-serif;font-size:20px;font-weight:700;letter-spacing:.01em}
.lockup__text span{font-weight:300;color:#98a1b5;margin-left:2px}
.top__meta,.bottom{font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:.18em;color:#7d879b}
.top__meta span{color:#2b6bff;margin:0 4px}
.foot-dot{color:#2b6bff;font-size:9px;margin:0 6px}
.content{flex:1;position:relative;z-index:4;display:flex;align-items:center;min-height:0}
.stack{position:relative;width:100%;display:flex;flex-direction:column}
.eyebrow{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:500;letter-spacing:.24em;
  color:#8fb0ff;text-transform:uppercase;display:flex;align-items:center;gap:12px}
.eyebrow::before{content:"";width:22px;height:2px;background:#2b6bff;display:inline-block}
.eyebrow--center{justify-content:center}
.display{font-family:'Sora',sans-serif;font-weight:800;text-transform:uppercase;line-height:.86;
  letter-spacing:-.07em;color:#f2f5fa;white-space:nowrap}
.display em{font-style:normal;background:linear-gradient(105deg,#8fb0ff 0%,#2b6bff 55%,#5fd4ff 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.sub{font-size:22px;line-height:1.45;color:#98a1b5;font-weight:300;max-width:660px}
.mono{font-family:'JetBrains Mono',monospace;font-size:13px;letter-spacing:.12em;color:#8fb0ff}
.mono--center{text-align:center}
.dot-sep{color:#2b6bff;margin:0 8px}
.chip{display:inline-flex;align-self:flex-start;font-family:'JetBrains Mono',monospace;font-size:12px;
  letter-spacing:.15em;color:#bcd0ff;border:1px solid rgba(43,107,255,.55);
  background:rgba(43,107,255,.12);border-radius:100px;padding:9px 16px;transform:rotate(-2.5deg);white-space:nowrap}
.chip--rot{transform:rotate(3deg)}
.side{position:absolute;right:26px;top:50%;transform:translateY(-50%) rotate(180deg);
  writing-mode:vertical-rl;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.32em;
  color:#6b7488;z-index:7}

/* orb */
.orb{position:absolute;pointer-events:none;z-index:-1}
.orb__glow{position:absolute;inset:-18%;border-radius:50%;
  background:radial-gradient(circle at 50% 50%,rgba(95,212,255,.28),rgba(43,107,255,.16) 38%,transparent 68%);
  filter:blur(38px)}
.orb__core{position:absolute;left:22%;top:22%;width:56%;height:56%;border-radius:50%;
  background:radial-gradient(circle at 32% 28%,#bcd0ff 0%,#4d82ff 24%,#2b6bff 48%,#0b1533 76%,#04050a 100%);
  box-shadow:0 0 90px rgba(43,107,255,.55),inset -18px -22px 60px rgba(0,0,0,.65)}
.orb__ring{position:absolute;border:1px solid rgba(143,176,255,.35);border-radius:50%}
.orb__ring.r1{inset:6%;transform:rotate(-24deg) scaleY(.42)}
.orb__ring.r2{inset:0;transform:rotate(28deg) scaleY(.55);border-color:rgba(43,107,255,.5)}
.orb__ring.r3{inset:14%;transform:rotate(-62deg) scaleY(.32);border-color:rgba(95,212,255,.28)}
.orb .p{position:absolute;width:4px;height:4px;border-radius:50%;background:#bcd0ff;
  box-shadow:0 0 12px #4d82ff}
.orb .p1{left:8%;top:22%}.orb .p2{left:18%;top:68%;width:3px;height:3px}
.orb .p3{left:72%;top:12%;width:6px;height:6px}.orb .p4{left:88%;top:48%}
.orb .p5{left:44%;top:6%;width:2px;height:2px}.orb .p6{left:64%;top:88%;width:3px;height:3px}
.orb .p7{left:4%;top:84%;width:5px;height:5px}.orb .p8{left:94%;top:74%;width:2px;height:2px}
.orb .p9{left:30%;top:44%;width:2px;height:2px}
.orb--hero{width:820px;height:820px;right:-170px;top:2%}
.orb--manifesto{width:520px;height:520px;right:-180px;bottom:-160px;opacity:.65}
.orb--launch{width:520px;height:520px;right:-150px;top:-130px;opacity:.8}
.ghost{position:absolute;font-family:'Sora',sans-serif;font-weight:800;color:transparent;
  -webkit-text-stroke:1px rgba(143,176,255,.13);line-height:.8;letter-spacing:-.08em;z-index:-1}
.ghost--hero{font-size:460px;right:-30px;top:120px}
.ghost--grid{font-size:340px;right:-40px;bottom:120px}

/* hero */
.stack--bottom{gap:26px;justify-content:flex-end;height:100%;padding-bottom:18px}
.display--hero{font-size:126px}
.hero-foot{display:flex;align-items:flex-end;gap:26px;margin-top:6px}
.hero-foot .chip{margin-bottom:6px}

/* poster */
.halftone{position:absolute;right:-40px;top:20%;width:420px;height:420px;border-radius:50%;
  background-image:radial-gradient(rgba(143,176,255,.35) 1.4px,transparent 1.5px);
  background-size:15px 15px;opacity:.45;z-index:-2;
  -webkit-mask-image:radial-gradient(circle,#000 20%,transparent 72%);
  mask-image:radial-gradient(circle,#000 20%,transparent 72%)}
.poster{position:relative;padding-left:8px}
.display--poster{font-size:132px;position:relative;z-index:2}
.display--shadow{position:absolute;left:-14px;top:12px;z-index:1;
  color:transparent;-webkit-text-stroke:2px rgba(43,107,255,.55);opacity:.85}
.slash{width:280px;height:8px;background:linear-gradient(90deg,#2b6bff,#5fd4ff);
  border-radius:10px;margin-top:28px;transform:rotate(-2deg);box-shadow:0 0 30px rgba(43,107,255,.6)}
.poster-meta{position:absolute;right:64px;bottom:104px;display:flex;flex-direction:column;
  align-items:flex-end;gap:14px;z-index:3}
.poster-meta .mono{max-width:300px;text-align:right;line-height:1.7}
.barcode{width:150px;height:26px;opacity:.55;
  background:repeating-linear-gradient(90deg,#8fb0ff 0 2px,transparent 2px 5px,#8fb0ff 5px 6px,transparent 6px 11px)}

/* editorial */
.ghost-num{position:absolute;left:-52px;top:46%;transform:translateY(-50%);
  font-family:'Sora',sans-serif;font-weight:800;font-size:400px;line-height:.75;letter-spacing:-.1em;
  color:transparent;-webkit-text-stroke:2px rgba(43,107,255,.16);z-index:-1}
.rule-v{position:absolute;left:45%;top:8%;bottom:8%;width:1px;
  background:linear-gradient(180deg,transparent,rgba(143,176,255,.45),transparent)}
.ed-right{margin-left:46%;width:54%;display:flex;flex-direction:column;gap:24px}
.display--ed{font-size:86px}
.rule-h{height:1px;width:100%;background:linear-gradient(90deg,rgba(43,107,255,.8),transparent)}

/* collage */
.cards{position:absolute;inset:0;z-index:1}
.card{position:absolute;width:270px;height:150px;border-radius:14px;padding:18px;
  display:flex;flex-direction:column;justify-content:space-between;
  background:linear-gradient(140deg,rgba(43,107,255,.20),rgba(255,255,255,.035));
  border:1px solid rgba(143,176,255,.32);backdrop-filter:blur(4px);
  box-shadow:0 24px 60px rgba(0,0,0,.45)}
.card__n{font-family:'JetBrains Mono',monospace;font-size:12px;color:#8fb0ff;letter-spacing:.18em}
.card__t{font-family:'Sora',sans-serif;font-size:24px;font-weight:700;letter-spacing:-.02em}
.card__x{position:absolute;right:16px;top:14px;color:#4d82ff;font-size:20px}
.card--1{left:2%;top:12%;transform:rotate(-7deg)}
.card--2{left:40%;top:4%;transform:rotate(5deg)}
.card--3{left:14%;bottom:8%;transform:rotate(4deg)}
.card--4{left:54%;bottom:14%;transform:rotate(-6deg)}
.stack--front{gap:26px;z-index:3;padding-top:230px}
.display--collage{font-size:98px;text-shadow:0 8px 40px rgba(4,5,10,.9)}
.collage-foot{display:flex;align-items:center;gap:20px;margin-top:12px}
.collage-foot .mono{color:#98a1b5}

/* signal */
.rings{position:absolute;left:50%;top:50%;width:780px;height:780px;transform:translate(-50%,-50%);
  z-index:-1;opacity:.85}
.rings i{position:absolute;inset:0;border:1px solid rgba(43,107,255,.22);border-radius:50%}
.rings i:nth-child(2){inset:80px;border-color:rgba(143,176,255,.18)}
.rings i:nth-child(3){inset:160px;border-color:rgba(43,107,255,.28)}
.rings i:nth-child(4){inset:240px;border-color:rgba(95,212,255,.16)}
.rings i:nth-child(5){inset:320px;border-color:rgba(143,176,255,.3)}
.wave{position:absolute;left:0;right:0;top:50%;height:100px;transform:translateY(-50%);
  display:flex;align-items:center;justify-content:center;gap:9px;z-index:-1;opacity:.75}
.wave i{width:5px;height:var(--h);border-radius:5px;
  background:linear-gradient(180deg,rgba(95,212,255,.7),rgba(43,107,255,.1))}
.stack--signal{gap:28px;align-items:center;text-align:center}
.display--signal{font-size:104px}
.mono--center{text-align:center}

/* manifesto */
.quote-bg{position:absolute;left:-40px;top:-120px;font-family:'Sora',sans-serif;font-size:640px;
  font-weight:800;line-height:1;color:rgba(43,107,255,.10);z-index:-1}
.stack--quote{gap:34px;max-width:820px}
.quote{font-family:'Sora',sans-serif;font-size:70px;font-weight:600;line-height:1.12;
  letter-spacing:-.045em;color:#f2f5fa}
.quote-by{display:flex;align-items:center;font-family:'JetBrains Mono',monospace;
  font-size:13px;letter-spacing:.22em;color:#8fb0ff}
.rule-short{width:34px;height:2px;background:#2b6bff;display:inline-block;margin-right:16px}

/* grid */
.grid-lines{position:absolute;left:64px;right:64px;top:130px;bottom:130px;
  display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:1px;z-index:-1;
  background:rgba(255,255,255,.07)}
.grid-lines i{background:#04050a}
.grid-lines i.on{background:linear-gradient(135deg,rgba(43,107,255,.42),rgba(43,107,255,.08))}
.stack--grid{gap:30px}
.display--grid{font-size:124px}
.grid-foot{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:16px}

/* launch */
.stack--launch{gap:26px;padding-bottom:40px}
.display--launch{font-size:116px}
.launch-panel{position:absolute;left:0;right:0;bottom:0;height:230px;z-index:3;
  background:linear-gradient(110deg,#2b6bff,#4d82ff 58%,#5fd4ff);
  display:flex;align-items:center;gap:34px;padding:0 64px;color:#04050a}
.launch-panel .arrow{font-family:'Sora',sans-serif;font-size:150px;line-height:1;font-weight:300}
.sub--dark{color:rgba(4,5,10,.78);font-size:20px;max-width:260px}
.contacts{display:flex;flex-direction:column;gap:8px}
.contact{font-family:'JetBrains Mono',monospace;font-size:13px;color:#04050a;
  border:1px solid rgba(4,5,10,.35);border-radius:100px;padding:7px 15px;white-space:nowrap}

/* ---------- landscape scaling ---------- */
.board--landscape .display--hero{font-size:80px}
.board--landscape .display--poster{font-size:86px}
.board--landscape .display--shadow{font-size:86px}
.board--landscape .display--ed{font-size:60px}
.board--landscape .display--collage{font-size:72px}
.board--landscape .display--signal{font-size:72px}
.board--landscape .display--grid{font-size:80px}
.board--landscape .display--launch{font-size:72px}
.board--landscape .quote{font-size:50px}
.board--landscape .stack{gap:16px}
.board--landscape .stack--bottom{gap:16px;padding-bottom:0}
.board--landscape .stack--front{padding-top:0}
.board--landscape .sub{font-size:17px}
.board--landscape .eyebrow{font-size:11px}
.board--landscape .mono{font-size:11px}
.board--landscape .chip{font-size:10px;padding:7px 12px}
.board--landscape .orb--hero{width:560px;height:560px;right:-100px;top:-60px}
.board--landscape .ghost--hero{font-size:280px;top:60px}
.board--landscape .ghost-num{font-size:260px}
.board--landscape .ed-right{margin-left:38%;width:62%}
.board--landscape .rule-v{left:36%}
.board--landscape .card{width:170px;height:92px;padding:12px;border-radius:10px}
.board--landscape .card__t{font-size:16px}
.board--landscape .card--1{left:2%;top:8%}
.board--landscape .card--2{left:34%;top:2%}
.board--landscape .card--3{left:10%;bottom:6%}
.board--landscape .card--4{left:52%;bottom:8%}
.board--landscape .rings{width:520px;height:520px}
.board--landscape .rings i:nth-child(2){inset:60px}
.board--landscape .rings i:nth-child(3){inset:120px}
.board--landscape .rings i:nth-child(4){inset:180px}
.board--landscape .rings i:nth-child(5){inset:240px}
.board--landscape .wave i{width:3px;height:calc(var(--h) * .5)}
.board--landscape .quote-bg{font-size:420px;top:-80px}
.board--landscape .quote-by{font-size:11px}
.board--landscape .grid-lines{left:52px;right:52px;top:100px;bottom:90px}
.board--landscape .ghost--grid{font-size:220px}
.board--landscape .launch-panel{height:160px;padding:0 52px;gap:24px}
.board--landscape .launch-panel .arrow{font-size:100px}
.board--landscape .sub--dark{font-size:15px;max-width:200px}
.board--landscape .contact{font-size:10px;padding:5px 11px}
.board--landscape .stack--launch{padding-bottom:30px}
.board--landscape .slash{width:180px;height:5px;margin-top:14px}
.board--landscape .poster-meta{right:52px;bottom:74px}
.board--landscape .barcode{width:100px;height:18px}
.board--landscape .halftone{width:260px;height:260px}
.board--landscape .side{right:16px;font-size:9px}
.board--landscape .lockup__icon{width:28px;height:28px}
.board--landscape .lockup__text{font-size:16px}
"""

html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>SahoraTech — Social artboards v2 (30)</title>
<link href="fonts.css" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
{''.join(artboard(p, i + 1) for i, p in enumerate(POSTS))}
</body>
</html>
"""
(ROOT / "generator.html").write_text(html, encoding="utf-8")
(ROOT / "posts.json").write_text(json.dumps(POSTS, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Wrote generator.html v2 with {len(POSTS)} artboards")
