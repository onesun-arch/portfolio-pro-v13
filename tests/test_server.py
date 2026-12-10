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
 def test_ollama_payload(self):
  with patch('server.local_json',return_value={'response':'translated'}) as call:
   self.assertEqual(server.analyze('fish','excerpt','ko'),'translated'); self.assertEqual(call.call_args.args[0],'/api/generate'); self.assertEqual(call.call_args.args[1]['model'],'qwen2.5:3b'); self.assertFalse(call.call_args.args[1]['stream'])
 def test_news_locale_retry(self):
  with patch('server.fetch_bytes',side_effect=[urllib.error.URLError('temporary'),XML]) as fetch:
   rows=server.fetch_news('salmon')
   self.assertEqual(rows[0]['title'],'Salmon farm')
   self.assertIn('hl=en-US',fetch.call_args_list[1].args[0].full_url)
 def test_status(self):
  with patch('server.local_json',return_value={'models':[{'name':'qwen2.5:3b'}]}): self.assertTrue(server.ai_status()['ready'])
  with patch('server.local_json',side_effect=ConnectionError): self.assertFalse(server.ai_status()['ollama'])
 def test_http(self):
  srv=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler);threading.Thread(target=srv.serve_forever,daemon=True).start()
  base=f'http://127.0.0.1:{srv.server_port}'
  try:
   with patch('server.fetch_news',return_value=server.parse_feed(XML)):
    with urllib.request.urlopen(base+'/api/news?q=salmon') as r:self.assertEqual(json.load(r)['articles'][0]['title'],'Salmon farm')
   with patch('server.fetch_news',side_effect=TimeoutError):
    with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(base+'/api/news?q=salmon')
    self.assertEqual(e.exception.code,502)
   with patch('server.fetch_news',side_effect=TimeoutError),patch('server.fetch_gnews',return_value=server.parse_feed(XML)):
    with urllib.request.urlopen(base+'/api/news?q=salmon') as r:self.assertEqual(json.load(r)['provider'],'GNews')
   with patch('server.ai_status',return_value={'ready':True,'ollama':True,'model':'qwen2.5:3b'}):
    with urllib.request.urlopen(base+'/api/status') as r:self.assertTrue(json.load(r)['ready'])
   with urllib.request.urlopen(base+'/') as r:self.assertIn(b'newsForm',r.read())
   with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(base+'/server.py')
   self.assertEqual(e.exception.code,404)
   req=urllib.request.Request(base+'/api/analyze',data=b'{"title":"test"}',headers={'Origin':base,'Content-Type':'application/json'})
   with patch('server.ai_status',return_value={'ready':False}):
    with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(req)
    self.assertEqual(e.exception.code,503)
   with patch('server.ai_status',return_value={'ready':True}),patch('server.analyze',return_value='Translated'):
    with urllib.request.urlopen(req) as r:self.assertEqual(json.load(r)['text'],'Translated')
   mcp_req=urllib.request.Request(base+'/api/mcp',data=json.dumps({'jsonrpc':'2.0','id':7,'method':'tools/call','params':{'name':'sum','arguments':{'a':12,'b':8}}}).encode(),headers={'Origin':base,'Content-Type':'application/json'})
   with urllib.request.urlopen(mcp_req) as r:
    mcp=json.load(r);self.assertEqual(mcp['result']['content'][0]['text'],'20');self.assertEqual(mcp['id'],7)
   bad_mcp=urllib.request.Request(base+'/api/mcp',data=json.dumps({'jsonrpc':'2.0','id':8,'method':'tools/call','params':{'name':'unknown','arguments':{}}}).encode(),headers={'Origin':base,'Content-Type':'application/json'})
   with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(bad_mcp)
   self.assertEqual(e.exception.code,400)
  finally:srv.shutdown();srv.server_close()
if __name__=='__main__':unittest.main()
