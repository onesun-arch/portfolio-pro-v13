import threading, webbrowser
from server import Handler, ThreadingHTTPServer
if __name__=='__main__':
    try:
        server=ThreadingHTTPServer(('127.0.0.1',8773),Handler)
    except OSError:
        print('Port 8773 is already in use. Close other V13 instances and retry.')
        raise SystemExit(1)
    print('V13 running at http://127.0.0.1:8773. Keep this window open. Ctrl+C to stop.',flush=True)
    threading.Timer(.5,lambda:webbrowser.open('http://127.0.0.1:8773')).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()
