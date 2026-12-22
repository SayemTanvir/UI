"""Fetch only the public ministry and DSS photos used by the offline preview."""
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlsplit
from concurrent.futures import ThreadPoolExecutor
import json

assets=Path(__file__).resolve().parents[1]/'design/assets'
members=json.loads((assets/'members.json').read_text('utf8'))
events=json.loads((assets/'highlights/events.json').read_text('utf8'))
photos=[(assets/f'official{i}.jpg',row[3]) for i,row in enumerate(members)]
photos.extend((assets/'highlights'/Path(event['file']).name,event['source']) for event in events)

def fetch(item):
    target,url=item
    if target.exists():
        return
    parts=urlsplit(url)
    if parts.scheme!='https' or parts.hostname!='objectstorage.ap-dcc-gazipur-1.oraclecloud15.com':
        raise ValueError(f'Unexpected image host for {target.name}')
    with urlopen(url, timeout=45) as response:
        data=response.read(16*1024*1024+1)
    if not data.startswith(b'\xff\xd8\xff') or len(data)>16*1024*1024:
        raise ValueError(f'Expected a JPEG for {target.name}')
    target.write_bytes(data)
    print('Downloaded',target.name)

if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(fetch,photos))
