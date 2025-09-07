import json, os, re, pathlib
src = r"/mnt/c/dev/rafik-next-app/data/logs/chat.jsonl"
dst = "data/shopping.jsonl"
pathlib.Path("data").mkdir(parents=True, exist_ok=True)
pairs = 0
if os.path.exists(src):
    with open(src, "r", encoding="utf-8") as f, open(dst,"w",encoding="utf-8") as w:
        for line in f:
            try:
                j = json.loads(line)
            except Exception:
                continue
            u = (j.get("user") or "").strip()
            a = (j.get("assistant") or "").strip()
            if not u or not a: 
                continue
            u = re.sub(r"\s+"," ",u)[:1000]
            a = re.sub(r"\s+"," ",a)[:2000]
            w.write(json.dumps({"instruction":u,"output":a}, ensure_ascii=False)+"\n")
            pairs += 1
print(f"OK dataset: {pairs} exemples -> {dst}")
