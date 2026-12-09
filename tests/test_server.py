import unittest, sys, threading, urllib.request, urllib.error, json
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
XML=b'''<rss><channel><item><title>Salmon farm</title><link>https://example.com/a</link><source>Example</source><pubDate>Wed, 09 Dec 2026 00:00:00 GMT</pubDate><description>New facility announced.</description></item><item><title>Invalid</title><link>javascript:void(0)</link></item></channel></rss>'''
class Test(unittest.TestCase):
 def test_parser(self):
  rows=server.parse_feed(XML);self.assertEqual(len(rows),1);self.assertEqual(rows[0]['source'],'Example');self.assertEqual(rows[0]['description'],'New facility announced.')
 def test_invalid(self):
  with self.assertRaises(ValueError):server.parse_feed(b'<!DOCTYPE rss><rss/>')
 def test_http(self):
  srv=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler);threading.Thread(target=srv.serve_forever,daemon=True).start()
  base=f'http://127.0.0.1:{srv.server_port}'
  try:
   with patch('server.fetch_news',return_value=server.parse_feed(XML)):
    with urllib.request.urlopen(base+'/api/news?q=salmon') as r:self.assertEqual(json.load(r)['articles'][0]['title'],'Salmon farm')
   with patch('server.fetch_news',side_effect=TimeoutError):
    with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(base+'/api/news?q=salmon')
    self.assertEqual(e.exception.code,502)
   with urllib.request.urlopen(base+'/') as r:self.assertIn(b'newsForm',r.read())
   with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(base+'/server.py')
   self.assertEqual(e.exception.code,404)
   req=urllib.request.Request(base+'/api/analyze',data=b'{"title":"test"}',headers={'Origin':base,'Content-Type':'application/json'})
   with patch.dict('os.environ',{'OPENAI_API_KEY':'','OPENAI_MODEL':''}):
    with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(req)
    self.assertEqual(e.exception.code,503)
   with patch.dict('os.environ',{'OPENAI_API_KEY':'test','OPENAI_MODEL':'test'}),patch('server.analyze',return_value='Translated'):
    with urllib.request.urlopen(req) as r:self.assertEqual(json.load(r)['text'],'Translated')
  finally:srv.shutdown();srv.server_close()
if __name__=='__main__':unittest.main()
