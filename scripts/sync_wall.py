#!/usr/bin/env python3
"""把仓库里的「[留言]」issue 及其作者回复同步成 data/wall.json，供站内留言墙直接读取。

为什么用快照而不是浏览器直连 API：
GitHub 匿名 API 对每个出口 IP 只有 60 次/小时，访客多或被运营商 NAT 共用时会直接 403；
Actions 里带 token 有 5000 次/小时，同步成同域静态文件后页面零限流、可缓存、不受网络抖动影响。

只读 issue，不改动任何 issue；输出固定为 UTF-8 + 末尾换行，方便 diff 收敛。
"""
import datetime
import json
import os
import sys
import urllib.request

TAG = "[留言]"
API = "https://api.github.com"
MAX_ITEMS = 40
MAX_REPLIES = 20


def gh(url, token):
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "User-Agent": "nihon-wall-sync",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.load(r)


def main():
    repo = os.environ.get("REPO", "").strip()
    token = os.environ.get("GH_TOKEN", "").strip()
    if not repo or not token:
        print("REPO / GH_TOKEN missing", file=sys.stderr)
        return 1

    items = []
    page = 1
    while page <= 3:
        batch = gh(f"{API}/repos/{repo}/issues?state=all&per_page=100&page={page}", token)
        if not batch:
            break
        for i in batch:
            if "pull_request" in i:
                continue
            title = i.get("title") or ""
            if not title.startswith(TAG):
                continue
            replies = []
            if i.get("comments"):
                cs = gh(
                    f"{API}/repos/{repo}/issues/{i['number']}/comments?per_page={MAX_REPLIES}",
                    token,
                )
                for c in cs[:MAX_REPLIES]:
                    replies.append(
                        {
                            "u": (c.get("user") or {}).get("login", ""),
                            "at": c.get("created_at"),
                            "b": c.get("body") or "",
                            "own": c.get("author_association") in ("OWNER", "MEMBER"),
                        }
                    )
            items.append(
                {
                    "n": i["number"],
                    "t": title[len(TAG):].strip() or "留言",
                    "b": i.get("body") or "",
                    "u": (i.get("user") or {}).get("login", ""),
                    "at": i.get("created_at"),
                    "c": i.get("comments", 0),
                    "st": i.get("state"),
                    "replies": replies,
                }
            )
        if len(batch) < 100:
            break
        page += 1

    items.sort(key=lambda x: (x.get("at") or ""), reverse=True)
    items = items[:MAX_ITEMS]

    # 内容没变就一行都不写：否则 generated_at 每次都变，会让 Actions 每小时产生一个空提交。
    if os.path.exists("data/wall.json"):
        try:
            with open("data/wall.json", encoding="utf-8") as f:
                prev = json.load(f)
            if prev.get("items") == items and prev.get("repo") == repo:
                print("wall unchanged:", len(items))
                return 0
        except Exception:
            pass

    out = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "repo": repo,
        "count": len(items),
        "items": items,
    }
    os.makedirs("data", exist_ok=True)
    with open("data/wall.json", "w", encoding="utf-8") as f:
        f.write(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print("wall items:", len(items))
    return 0


if __name__ == "__main__":
    sys.exit(main())
