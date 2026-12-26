"""Builds the lesson plan PDFs in public/lesson-plans/.

Needs: pip install weasyprint, plus the Fraunces and Hanken Grotesk fonts installed.
Each lesson is one JSON file in lesson-plan-source/plans/. Run from the repo root:
  python3 lesson-plan-source/build.py            builds every lesson
  python3 lesson-plan-source/build.py my-slug    builds one
Also writes the first-page picture (.webp); that needs pdftoppm and ImageMagick.
"""
import html, json, random, subprocess, sys
from pathlib import Path
from weasyprint import HTML

OUT = Path(__file__).resolve().parent.parent / "public" / "lesson-plans"
CSS = """
@page { size: A4; margin: 17mm 17mm 18mm; background: #faf6ec;
  @bottom-left { content: "jaceslclass.com"; font: 8.5pt 'Hanken Grotesk'; color: #6b7785; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 8.5pt 'Hanken Grotesk'; color: #6b7785; } }
body { font: 11pt/1.5 'Hanken Grotesk'; color: #15263a; margin: 0; }
h1, h2, h3 { font-family: Fraunces; font-weight: 500; margin: 0; }
h1 { font-size: 22pt; line-height: 1.15; margin-bottom: 3mm; }
h2 { font-size: 15pt; margin: 7mm 0 2mm; break-after: avoid; }
h2 small { font: 9.5pt 'Hanken Grotesk'; color: #6b7785; margin-left: 2mm; }
h3 { font-size: 12pt; margin-bottom: 1mm; }
p { margin: 0 0 2.2mm; } .who { font: italic 12pt Fraunces; color: #c84a2c; margin-bottom: 2mm; }
.lede { font-size: 12pt; color: #4a5568; }
.card { background: #fff; border: .3mm solid #d5cfb8; border-radius: 2.5mm; padding: 4mm 5mm; break-inside: avoid; margin-bottom: 3mm; }
.card p:last-child { margin-bottom: 0; }
table { width: 100%; border-collapse: collapse; background: #fff; border: .3mm solid #d5cfb8; }
tr { break-inside: avoid; } td, th { text-align: left; vertical-align: top; padding: 2.1mm 3mm; border-bottom: .3mm solid #e3dccc; }
th { font-weight: 600; font-size: 9.5pt; color: #0e7c66; } td.n { width: 15mm; color: #6b7785; white-space: nowrap; }
td.b { font-weight: 600; width: 44mm; }
.match { table-layout: fixed; } .match td { padding: 1.7mm 3mm; } .match .n { width: 6mm; } .match .b { width: 40mm; }
ol, ul { margin: 0; padding-left: 6mm; } li { margin-bottom: 1.6mm; break-inside: avoid; }
ol.write li { margin-bottom: 10mm; } .cols { display: flex; gap: 4mm; } .cols > * { flex: 1; }
.new { break-before: page; } .note { font-size: 9.5pt; color: #6b7785; }
"""
e = html.escape
def ol(items, cls=""): return f'<ol class="{cls}">' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ol>"
def ul(items): return "<ul>" + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"

def render(p):
    rnd = random.Random(p["slug"])
    terms = p["terms"]
    order = list(range(len(terms)))
    while any(i == o for i, o in enumerate(order)): rnd.shuffle(order)
    L = "abcdefghij"
    match = "".join(f'<tr><td class="n">{i+1}</td><td class="b">{e(t)}</td><td class="n">{L[i]}</td><td>{e(terms[order[i]][1])}</td></tr>' for i, (t, _) in enumerate(terms))
    key = "  ·  ".join(f"{i+1}{L[order.index(i)]}" for i in range(len(terms)))
    total = sum(s[0] for s in p["stages"])
    assert total == 60, (p["slug"], total)
    stages = "".join(f'<tr><td class="n">{m} min</td><td class="b">{e(n)}</td><td>{e(d)}</td></tr>' for m, n, d in p["stages"])
    lang = "".join(f'<tr><td class="b">{e(a)}</td><td>{"<br>".join(e(x) for x in b)}</td></tr>' for a, b in p["language"])
    body = f"""
<p class="who">Lesson plan for {e(p['who'])}</p><h1>{e(p['title'])}</h1><p class="lede">{e(p['lede'])}</p>
<div class="cols"><div class="card"><h3>Level</h3><p>{p['level']}</p></div><div class="card"><h3>Time</h3><p>60 minutes</p></div><div class="card"><h3>Class</h3><p>One-to-one or small group</p></div></div>
<h2>By the end, learners can</h2>{ul(p['aims'])}
<h2>Lesson at a glance</h2><table>{stages}</table>
<h2>Before you teach it</h2><p>{e(p['prep'])}</p><p class="note">{e(p['disclaimer'])}</p>
<div class="new"></div><p class="who">Student worksheet</p><h1>{e(p['title'])}</h1>
<h2>1. Warm-up</h2>{ol(p['warm'])}
<h2>2. Read</h2><p>{e(p['read_intro'])}</p><div class="card"><p>{e(p['text'])}</p></div>{ol(p['read_q'])}
<h2>3. Match the terms <small>Write the letter of the plain-English meaning</small></h2><table class="match">{match}</table>
<div class="new"></div><h2 style="margin-top:0">4. Useful language</h2><p>{e(p['lang_intro'])}</p><table>{lang}</table>
<h2>5. Say it better</h2><p>{e(p['practice_intro'])}</p>{ol([a for a, _ in p['practice']], 'write')}
<div class="new"></div><h2 style="margin-top:0">6. Role-play</h2><p>{e(p['role_intro'])}</p>
{''.join(f'<div class="card"><h3>{e(n)}</h3>{ul(x)}</div>' for n, x in p['roles'])}
<h2>7. Reflect</h2>{ol(p['reflect'])}
<h2>After the lesson</h2><div class="card"><p>{e(p['homework'])}</p></div>
<div class="new"></div><p class="who">Teacher notes and answers</p><h1>{e(p['title'])}</h1>
<h2>2. Read</h2>{ol(p['read_a'])}<h2>3. Match the terms</h2><p>{key}</p>
<h2>5. Say it better <small>Sample answers. Accept anything with the same strength and tone</small></h2>{ol([b for _, b in p['practice']])}
<h2>6. Running the role-play</h2>{ul(p['tips'])}
"""
    doc = f'<html lang="en"><head><title>{e(p["title"])}</title><meta name="author" content="JAC\'s Class"><style>{CSS}</style></head><body>{body}</body></html>'
    HTML(string=doc).write_pdf(OUT / f"{p['slug']}.pdf")

for f in sorted((Path(__file__).parent / "plans").glob("*.json")):
    if sys.argv[1:] and f.stem not in sys.argv[1:]: continue
    p = json.loads(f.read_text()); assert p["slug"] == f.stem
    render(p)
    png = f"/tmp/{f.stem}"
    subprocess.run(["pdftoppm", "-r", "75", "-f", "1", "-l", "1", "-png", "-singlefile", str(OUT / f"{f.stem}.pdf"), png], check=True)
    subprocess.run(["convert", png + ".png", "-quality", "82", str(OUT / f"{f.stem}.webp")], check=True)
    print(f.stem)
