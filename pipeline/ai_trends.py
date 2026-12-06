#!/usr/bin/env python3
"""AI trend monitor for the explainer channel: what's new in AI in the last N hours, ranked, with a video angle.

Free and local, Python standard library only. Run it in WSL (the cloud sandboxes block most of these hosts):
    python3 tools/ai_trends.py                      # last 36 h → research/trends/<date>.md + .json
    python3 tools/ai_trends.py --hours 72 --top 25
Sources (each optional; one failing never stops the run):
    Hacker News (Algolia) · Reddit (AI subreddits, top of the day) · Google News RSS (AI queries) ·
    GitHub (new AI repos gaining stars) · Hugging Face (trending models) · company news feeds (RSS) ·
    arXiv (cs.AI / cs.CL, for "researchers found…" stories)
X/Twitter has no free API: the daily Claude run covers it with web search (see channels/explainers/TRENDS.md).
"""
import argparse, datetime as dt, email.utils, html, json, math, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

UA = 'yt-trend-monitor/0.1 (personal research script)'
NOW = dt.datetime.now(dt.timezone.utc)
AI_WORDS = re.compile(r'\b(ai|a\.i\.|gpt[-\w]*|chatgpt|openai|claude|anthropic|gemini|deepmind|llama|meta ai|grok|xai|mistral|deepseek|qwen|'
                      r'copilot|cursor|codex|agent[s]?|agentic|llm[s]?|model[s]?|sora|veo|midjourney|perplexity|hugging ?face|'
                      r'open[- ]?source model|reasoning|chatbot|neural|diffusion|robot|humanoid)\b', re.I)
REDDIT = ['LocalLLaMA', 'OpenAI', 'ClaudeAI', 'singularity', 'artificial', 'ChatGPT', 'MachineLearning', 'StableDiffusion', 'AI_Agents']
NEWS_Q = ['OpenAI', 'Anthropic Claude', 'Google Gemini', 'AI agent launch', 'new AI model', 'xAI Grok', 'Meta AI', 'DeepSeek']
FEEDS = {  # official news feeds (RSS/Atom); dead ones are skipped with a note
    'OpenAI': 'https://openai.com/news/rss.xml',
    'Google AI': 'https://blog.google/technology/ai/rss/',
    'Google DeepMind': 'https://deepmind.google/blog/rss.xml',
    'Anthropic': 'https://www.anthropic.com/news/rss.xml',
    'Hugging Face': 'https://huggingface.co/blog/feed.xml',
    'NVIDIA AI': 'https://blogs.nvidia.com/blog/category/deep-learning/feed/',
    'The Verge AI': 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
    'TechCrunch AI': 'https://techcrunch.com/category/artificial-intelligence/feed/',
}

def get(url, timeout=20, accept='application/json'):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': accept})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def age_h(ts): return max(0.0, (NOW - ts).total_seconds() / 3600)

def parse_date(s):
    if not s: return None
    try: return email.utils.parsedate_to_datetime(s).astimezone(dt.timezone.utc)
    except Exception: pass
    try: return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone(dt.timezone.utc)
    except Exception: return None

def item(src, title, url, ts, eng=0.0, extra=''):
    return {'source': src, 'title': html.unescape(re.sub(r'\s+', ' ', title or '')).strip(), 'url': url,
            'time': ts.isoformat() if ts else None, 'age_h': round(age_h(ts), 1) if ts else None, 'eng': eng, 'extra': extra}

# ---------------- sources ----------------
def hackernews(hours):
    since = int((NOW - dt.timedelta(hours=hours)).timestamp()); out = []
    for q in ['AI', 'LLM', 'OpenAI', 'Claude', 'Gemini', 'agent']:
        u = f'https://hn.algolia.com/api/v1/search?query={urllib.parse.quote(q)}&tags=story&numericFilters=created_at_i>{since},points>40&hitsPerPage=40'
        for h in json.loads(get(u))['hits']:
            out.append(item('Hacker News', h.get('title'), h.get('url') or f"https://news.ycombinator.com/item?id={h['objectID']}",
                            dt.datetime.fromtimestamp(h['created_at_i'], dt.timezone.utc), h.get('points', 0) + 2 * h.get('num_comments', 0),
                            f"{h.get('points', 0)} pts · {h.get('num_comments', 0)} comments · news.ycombinator.com/item?id={h['objectID']}"))
    return out

def reddit(hours):
    out = []
    for sub in REDDIT:
        d = json.loads(get(f'https://www.reddit.com/r/{sub}/top.json?t=day&limit=25'))
        for c in d['data']['children']:
            p = c['data']; ts = dt.datetime.fromtimestamp(p['created_utc'], dt.timezone.utc)
            if age_h(ts) > hours: continue
            out.append(item(f'r/{sub}', p['title'], 'https://www.reddit.com' + p['permalink'], ts, p['score'] + 3 * p['num_comments'],
                            f"{p['score']} up · {p['num_comments']} comments" + (f" · {p['url']}" if not p.get('is_self') else '')))
        time.sleep(1.2)   # be polite to Reddit
    return out

def rss(name, url, hours, weight=60.0):
    root = ET.fromstring(get(url, accept='application/rss+xml, application/atom+xml, application/xml'))
    ns = {'a': 'http://www.w3.org/2005/Atom'}; out = []
    for it in root.iter('item'):
        ts = parse_date((it.findtext('pubDate') or it.findtext('{http://purl.org/dc/elements/1.1/}date')))
        if ts and age_h(ts) <= hours: out.append(item(name, it.findtext('title'), it.findtext('link'), ts, weight))
    for e in root.findall('a:entry', ns):
        ts = parse_date(e.findtext('a:updated', namespaces=ns) or e.findtext('a:published', namespaces=ns))
        ln = e.find('a:link', ns)
        if ts and age_h(ts) <= hours: out.append(item(name, e.findtext('a:title', namespaces=ns), ln.get('href') if ln is not None else '', ts, weight))
    return out

def google_news(hours):
    out = []
    for q in NEWS_Q:
        u = f'https://news.google.com/rss/search?q={urllib.parse.quote(q)}+when:2d&hl=en-US&gl=US&ceid=US:en'
        for x in rss('Google News', u, hours, 30.0): x['extra'] = f'query: {q}'; out.append(x)
    return out

def github(hours):
    since = (NOW - dt.timedelta(days=7)).strftime('%Y-%m-%d'); out = []
    for topic in ['llm', 'ai-agents', 'agent', 'generative-ai']:
        u = f'https://api.github.com/search/repositories?q=topic:{topic}+created:>{since}&sort=stars&order=desc&per_page=15'
        for r in json.loads(get(u, accept='application/vnd.github+json'))['items']:
            if r['stargazers_count'] < 80: continue
            out.append(item('GitHub', f"{r['full_name']}: {r.get('description') or ''}", r['html_url'], parse_date(r['created_at']),
                            r['stargazers_count'] * 1.5, f"{r['stargazers_count']} stars in ≤7 days"))
    return out

def huggingface(hours):
    out = []
    for m in json.loads(get('https://huggingface.co/api/models?sort=trendingScore&limit=20')):
        out.append(item('Hugging Face', f"{m['id']} ({m.get('pipeline_tag') or 'model'})", f"https://huggingface.co/{m['id']}",
                        parse_date(m.get('createdAt')), m.get('trendingScore', 0) * 3, f"{m.get('likes', 0)} likes · trending {m.get('trendingScore', 0)}"))
    return out

def arxiv(hours):
    u = 'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=40'
    return [dict(x, eng=8.0) for x in rss('arXiv', u, max(hours, 48))]

# ---------------- ranking ----------------
STOP = set(('the a an of to in on for and or with is are was new how why what your you it its this that from by at as be has have will can ai '
             'agent agents agentic model models llm llms built build using use just now says say after over into more about open source '
             'free tool tools app apps news launch launches report could would first gets get make makes like than out off up').split())
def keys(t): return {w for w in re.findall(r'[a-z0-9][a-z0-9.\-]+', t.lower()) if w not in STOP and len(w) > 2}

def cluster(items):
    groups = []
    for it in sorted(items, key=lambda x: -x['eng']):
        k = keys(it['title']); best = None
        for g in groups:
            inter = len(k & g['keys']); jac = len(k & g['first']) / max(1, len(k | g['first']))
            if inter >= 3 or (inter >= 2 and jac >= .25): best = g; break
        if best:
            best['items'].append(it)
            if len(best['items']) <= 4: best['keys'] |= k
        else: groups.append({'keys': set(k), 'first': set(k), 'items': [it]})
    for g in groups:
        srcs = {i['source'].split('/')[0] for i in g['items']}
        fresh = min((i['age_h'] for i in g['items'] if i['age_h'] is not None), default=48)
        g['score'] = round(sum(math.log1p(i['eng']) for i in g['items']) * (1 + .6 * (len(srcs) - 1)) * math.exp(-fresh / 48), 2)
        g['lead'] = g['items'][0]; g['sources'] = sorted(srcs)
    return sorted(groups, key=lambda g: -g['score'])

ANGLES = [
    (r'\b(vs|versus|compare|compared|benchmark|beats|outperforms)\b', 'comparison', '"They look the same. They\'re not." — side-by-side cards + table'),
    (r'\b(launch|launches|released|releases|introduc|announc|unveil|now available|rolls out|ships)\b', 'launch', 'What it is in 45 s: one card per feature, "who is it for", recap'),
    (r'\b(agent|agents|agentic|computer use|browser)\b', 'agents', 'Agent explainer: goal card → steps → tools → approval'),
    (r'\b(open[- ]?source|weights|local|on-device|llama|qwen|mistral|deepseek)\b', 'open models', 'Run-it-yourself angle: cloud vs your own computer'),
    (r'\b(price|pricing|free|plan|subscription|cost)\b', 'pricing', 'Price table card: who pays what, what you get'),
    (r'\b(lawsuit|ban|regulat|copyright|leak|outage|safety|shut ?down|jailbreak)\b', 'news story', 'Story arc: what happened → why it matters → what changes for you'),
]
def angle(t):
    for rx, kind, how in ANGLES:
        if re.search(rx, t, re.I): return kind, how
    return 'explainer', 'Evergreen explainer: the idea in three cards'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--hours', type=float, default=36); ap.add_argument('--top', type=int, default=20)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'research', 'trends')); a = ap.parse_args()
    items, notes = [], []
    srcs = [('Hacker News', lambda: hackernews(a.hours)), ('Reddit', lambda: reddit(a.hours)), ('Google News', lambda: google_news(a.hours)),
            ('GitHub', lambda: github(a.hours)), ('Hugging Face', lambda: huggingface(a.hours)), ('arXiv', lambda: arxiv(a.hours))]
    srcs += [(n, (lambda n=n, u=u: rss(n, u, a.hours))) for n, u in FEEDS.items()]
    for name, fn in srcs:
        try:
            got = fn(); got = [g for g in got if g['title'] and (name in FEEDS or AI_WORDS.search(g['title']) or name in ('GitHub', 'Hugging Face', 'arXiv'))]
            items += got; notes.append(f'{name}: {len(got)}')
        except Exception as e: notes.append(f'{name}: skipped ({type(e).__name__}: {str(e)[:80]})')
    seen, uniq = set(), []
    for it in items:
        k = re.sub(r'\W+', ' ', it['title'].lower())[:70]
        if k not in seen: seen.add(k); uniq.append(it)
    groups = cluster(uniq)[:a.top]
    os.makedirs(a.out, exist_ok=True); day = NOW.strftime('%Y-%m-%d')
    md = [f'# AI trends · {day} (last {a.hours:g} h)', '', 'Sources: ' + ' · '.join(notes), '',
          '| # | Score | Story | Sources | Angle |', '|---|---|---|---|---|']
    for i, g in enumerate(groups, 1):
        kind, _ = angle(' '.join(x['title'] for x in g['items']))
        md.append(f"| {i} | {g['score']} | [{g['lead']['title'][:90]}]({g['lead']['url']}) | {', '.join(g['sources'])} ({len(g['items'])}) | {kind} |")
    md += ['', '## Details']
    for i, g in enumerate(groups, 1):
        kind, how = angle(' '.join(x['title'] for x in g['items']))
        md += ['', f"### {i}. {g['lead']['title']}", f"- Angle: **{kind}** — {how}", f"- Freshest: {min((x['age_h'] for x in g['items'] if x['age_h'] is not None), default='?')} h ago"]
        md += [f"- {x['source']}: [{x['title'][:100]}]({x['url']}) {('· ' + x['extra']) if x['extra'] else ''}" for x in g['items'][:6]]
    md += ['', '_Facts in a video must be checked against the company\'s own post or docs on the day; links above are leads, not sources of truth._']
    path = os.path.join(a.out, day)
    open(path + '.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    json.dump([{'score': g['score'], 'sources': g['sources'], 'angle': angle(' '.join(x['title'] for x in g['items']))[0], 'items': g['items']} for g in groups],
              open(path + '.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'{len(items)} items → {len(groups)} stories → {path}.md'); print('\n'.join(notes))

if __name__ == '__main__': main()
