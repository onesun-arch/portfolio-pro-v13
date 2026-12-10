import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import news_alert


ARTICLES = [
    {
        'title': 'Salmon farm update',
        'source': 'Example News',
        'date': '2026-12-10',
        'description': 'A short verified article excerpt.',
        'url': 'https://example.com/salmon-update',
    },
]


class NewsAlertWorkerTests(unittest.TestCase):
    def test_first_run_baselines_without_sending(self):
        saved = {}
        with patch.dict(os.environ, {
            'NEWS_ALERT_QUERY': 'salmon',
            'NEWS_ALERT_STYLE': 'brief',
            'NEWS_ALERT_INITIAL_SEND': '0',
        }, clear=False), \
                patch.object(news_alert, 'fetch_articles', return_value=(ARTICLES, 'Google News RSS')), \
                patch.object(news_alert, 'load_state', return_value={'seen': []}), \
                patch.object(news_alert, 'save_state', side_effect=lambda state: saved.update(state)), \
                patch.object(news_alert, 'summarize') as summarize, \
                patch.object(news_alert, 'send_email') as send_email:
            result = news_alert.run_once()

        self.assertEqual(result, 0)
        self.assertEqual(saved['seen'], [ARTICLES[0]['url']])
        summarize.assert_not_called()
        send_email.assert_not_called()

    def test_test_run_summarizes_sends_and_records_articles(self):
        saved = {}
        with patch.dict(os.environ, {
            'NEWS_ALERT_QUERY': 'salmon',
            'NEWS_ALERT_STYLE': 'field',
        }, clear=False), \
                patch.object(news_alert, 'fetch_articles', return_value=(ARTICLES, 'Google News RSS')), \
                patch.object(news_alert, 'load_state', return_value={'seen': []}), \
                patch.object(news_alert, 'save_state', side_effect=lambda state: saved.update(state)), \
                patch.object(news_alert, 'summarize', return_value='테스트 요약'), \
                patch.object(news_alert, 'send_email') as send_email:
            result = news_alert.run_once(test=True)

        self.assertEqual(result, 1)
        send_email.assert_called_once_with(ARTICLES, '테스트 요약', 'Google News RSS', test=True)
        self.assertEqual(saved['seen'], [ARTICLES[0]['url']])

    def test_missing_smtp_settings_fail_before_network_access(self):
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaisesRegex(RuntimeError, 'SMTP_USER'):
                news_alert.send_email(ARTICLES, 'digest', 'Google News RSS')


if __name__ == '__main__':
    unittest.main()
