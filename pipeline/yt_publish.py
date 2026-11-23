"""Schedule a week of Between the Ifs uploads on YOUR channel with the YouTube Data API (free, your own OAuth client).
Each video is uploaded PRIVATE with status.publishAt = its slot, so YouTube publishes it on time; nothing goes public early.
Setup once (Vivek, on the laptop):
  1. console.cloud.google.com -> new project -> enable "YouTube Data API v3" -> OAuth consent screen (External, add yourself as test user)
     -> Credentials -> OAuth client ID -> Desktop app -> download JSON as  secrets/yt_client_secret.json  (gitignored; never commit it).
  2. pip install google-api-python-client google-auth-oauthlib
Run:
  python pipeline/yt_publish.py channels/stickman/what-if/render/publish-2026-11-29.json          # dry run: checks files, prints the plan
  python pipeline/yt_publish.py channels/stickman/what-if/render/publish-2026-11-29.json --go     # uploads (a browser opens once to sign in)
State: <json>.done.json records uploaded files -> re-running skips them. Default API quota: 100 uploads/day (Google, Nov 2026)."""
import sys, os, json, datetime
J = sys.argv[1]; GO = '--go' in sys.argv; ROOT = os.path.dirname(os.path.abspath(J)); BASE = os.path.dirname(ROOT)   # what-if/
DONE = J.replace('.json', '.done.json'); done = json.load(open(DONE)) if os.path.exists(DONE) else {}
items = json.load(open(J)); now = datetime.datetime.now(datetime.timezone.utc); todo = []
for it in items:
    f = os.path.join(BASE, it['file'].replace('/', os.sep)); at = datetime.datetime.fromisoformat(it['publishAt'])
    st = 'DONE' if it['file'] in done else 'MISSING' if not os.path.exists(f) else 'PAST' if at <= now else 'READY'
    print(f"{st:7} {it['publishAt'][:16]}  {it['kind']:8} {it['title'][:70]}")
    if st == 'READY': todo.append((it, f))
print(f'{len(todo)} to upload' + ('' if GO else ' (dry run: add --go to upload)'))
if not GO or not todo: sys.exit(0)
from google_auth_oauthlib.flow import InstalledAppFlow
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
SEC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'secrets'); TOK = os.path.join(SEC, 'yt_token.json'); SCOPES = ['https://www.googleapis.com/auth/youtube.upload']
cred = Credentials.from_authorized_user_file(TOK, SCOPES) if os.path.exists(TOK) else None
if not cred or not cred.valid:
    if cred and cred.expired and cred.refresh_token: cred.refresh(Request())
    else: cred = InstalledAppFlow.from_client_secrets_file(os.path.join(SEC, 'yt_client_secret.json'), SCOPES).run_local_server(port=0)
    open(TOK, 'w').write(cred.to_json())
yt = build('youtube', 'v3', credentials=cred)
for it, f in todo:
    body = dict(snippet=dict(title=it['title'], description=it['description'], tags=it.get('tags', []), categoryId='1'),
                status=dict(privacyStatus='private', publishAt=datetime.datetime.fromisoformat(it['publishAt']).astimezone(datetime.timezone.utc).isoformat().replace('+00:00', 'Z'),
                            selfDeclaredMadeForKids=it.get('madeForKids', False), containsSyntheticMedia=it.get('containsSyntheticMedia', False)))
    r = yt.videos().insert(part='snippet,status', body=body, media_body=MediaFileUpload(f, chunksize=-1, resumable=True)).execute()
    done[it['file']] = r['id']; json.dump(done, open(DONE, 'w'), indent=1); print('uploaded', r['id'], it['title'][:60])
