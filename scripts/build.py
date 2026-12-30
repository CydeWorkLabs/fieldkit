"""Package the browser site and 21 self-contained downloads from the same source.
Run with Python 3.10+ and Node 22+. Output must be a new directory.
"""
import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]


def source(path):
    return (ROOT / path).read_text(encoding="utf-8")


def bundle(dest):
    dest.mkdir(parents=True, exist_ok=False)
    web = dest / "fieldkit"
    downloads = dest / "downloads"
    downloads.mkdir()
    package = json.loads(source('package.json'))
    spec = "console.log(JSON.stringify(Array.from(require('./index').tools.values())))"
    tools = json.loads(subprocess.check_output(["node", "-e", spec], cwd=ROOT))
    assert len(tools) == 20
    webfiles = ["index.html", "app.js", "core.js", "field.css"]
    webfiles += ["assets/" + f for f in ("Onest-Variable.ttf", "cydework.css", "mark.svg", "atrium.webp", "OFL.txt")]
    common = webfiles + ["LICENSE", "NOTICE.md", "cli.js", "review.js", "index.js", "package.json", "README.md"]
    checks = ["tools/" + t["id"] + ".js" for t in tools]
    for f in webfiles + checks:
        (web/f).parent.mkdir(exist_ok=True, parents=True)
        (web/f).write_bytes((ROOT/f).read_bytes())
    for tool in [None, *tools]:
        key = tool["id"] if tool else ""
        label = "fieldkit" + ("-" + key if key else "")
        selected = ["tools/" + key + ".js"] if key else checks
        files = {f:(ROOT/f).read_bytes() for f in common+selected}
        if key:
            title = tool["name"]
            html = "\n".join(line for line in source("index.html").splitlines()
                             if '<script src="tools/' not in line or '"tools/'+key+'.js"' in line)
            html = html.replace('<title>Fieldkit', '<title>'+title+' • Fieldkit')
            html = html.replace('20 tools for small businesses and maintainers. Run an example or check your own files on this device.', 'One free tool. Run the example or check your own records on this device.')
            files["index.html"] = html.encode()
            (web/key).mkdir()
            (web/key/"index.html").write_text(html.replace('src="', 'src="../').replace('href="assets/', 'href="../assets/').replace('href="field.css', 'href="../field.css'), encoding='utf8',newline='\n')
            files["index.js"] = (source("index.js").split("require('./tools/")[0] + "require('./tools/"+key+"');\nmodule.exports={tools};\n").encode()
            solo = dict(package, name=package["name"]+"-"+key, description=tool["description"],
                        homepage=package["homepage"]+key+'/', private=True, bin={label:"cli.js"})
            del solo["publishConfig"], solo["scripts"]
            files["package.json"] = (json.dumps(solo,indent=2)+"\n").encode()
            files["README.md"] = f"""# {title} • Fieldkit

{tool['description']}

Extract the entire ZIP and open index.html in a modern browser. Change the review date before checking your own data. The initial example is fictional.

{tool['guide']}

With Node.js 22 or later, run the local CLI from this directory.

    node cli.js {key} sample | node cli.js {key} 2026-12-29 -

Confirm the source data and report before acting. Keep downloads private. [All tools and input conventions](https://github.com/CydeWorkLabs/fieldkit). See LICENSE and NOTICE.md.
""".encode()
        with ZipFile(downloads/(label+".zip"),"w",ZIP_DEFLATED,compresslevel=9) as z:
            for f,data in files.items():
                z.writestr(label+'/'+f,data)
    print(f"Built {len(tools)} individual downloads and one full kit in {dest}")


if __name__ == "__main__":
    bundle(Path(sys.argv[1]))
