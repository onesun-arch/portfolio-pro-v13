/**
 * Portfolio Studio - Google News RSS morning email.
 *
 * Paste this file into a new Google Apps Script project, then run
 * setupNewsAlert() once and approve access. It sends to the current Google
 * account unless recipient is filled in explicitly.
 * No Gmail password, app password, API key, Python, or Ollama is used here.
 */
const NEWS_ALERT_CONFIG = {
  recipient: '', // 비워 두면 현재 Google 계정으로 보냅니다.
  query: 'aquaculture salmon fisheries',
  style: 'brief',
  maxArticles: 5,
  timezone: 'Asia/Seoul',
};

const NEWS_ALERT_STYLES = {
  brief: '핵심 제목과 발췌를 짧게 확인하는 아침 브리핑',
  field: '현장 영향과 수산·양식 분야 관련성을 먼저 확인하는 브리핑',
  study: '학습할 만한 핵심 용어와 확인할 기사를 먼저 보는 브리핑',
};

function setupNewsAlert() {
  getRecipient_();
  deleteNewsAlertTriggers_();
  createDailyNewsAlertTrigger_();
  sendDailyNewsDigest();
  Logger.log('설정 완료: 테스트 메일을 보냈고 매일 오전 7시 트리거를 만들었습니다.');
}

function sendDailyNewsDigest() {
  var articles = fetchGoogleNews_();
  if (!articles.length) throw new Error('Google News RSS에서 기사를 가져오지 못했습니다.');

  var state = loadState_();
  var fresh = articles.filter(function (article) {
    return state.indexOf(article.url) === -1;
  });
  var sentArticles = fresh.length ? fresh : articles.slice(0, Math.min(3, articles.length));
  var hasNew = fresh.length > 0;
  var styleText = NEWS_ALERT_STYLES[NEWS_ALERT_CONFIG.style] || NEWS_ALERT_STYLES.brief;
  var now = Utilities.formatDate(new Date(), NEWS_ALERT_CONFIG.timezone, 'yyyy-MM-dd HH:mm');
  var subject = '[Portfolio Studio] 아침 뉴스 알림 · ' + NEWS_ALERT_CONFIG.query;
  var plain = buildPlainEmail_(sentArticles, hasNew, styleText, now);
  var html = buildHtmlEmail_(sentArticles, hasNew, styleText, now);

  GmailApp.sendEmail(getRecipient_(), subject, plain, {
    htmlBody: html,
    name: 'Portfolio Studio 뉴스 알림',
  });

  saveState_(articles.map(function (article) { return article.url; }).concat(state));
}

function getRecipient_() {
  var configured = String(NEWS_ALERT_CONFIG.recipient || '').trim();
  var accountEmail = configured || Session.getEffectiveUser().getEmail();
  if (!accountEmail) throw new Error('수신 이메일을 확인할 수 없습니다. CONFIG의 recipient에 직접 입력하세요.');
  return accountEmail;
}

function createDailyNewsAlertTrigger_() {
  ScriptApp.newTrigger('sendDailyNewsDigest')
    .timeBased()
    .atHour(7)
    .nearMinute(0)
    .everyDays(1)
    .inTimezone(NEWS_ALERT_CONFIG.timezone)
    .create();
}

function deleteNewsAlertTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'sendDailyNewsDigest') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}

function fetchGoogleNews_() {
  var regions = [
    ['ko', 'KR', 'KR:ko'],
    ['en-US', 'US', 'US:en'],
    ['en-AU', 'AU', 'AU:en'],
  ];
  var lastError;
  for (var i = 0; i < regions.length; i += 1) {
    try {
      var url = 'https://news.google.com/rss/search?' + [
        'q=' + encodeURIComponent(NEWS_ALERT_CONFIG.query),
        'hl=' + encodeURIComponent(regions[i][0]),
        'gl=' + encodeURIComponent(regions[i][1]),
        'ceid=' + encodeURIComponent(regions[i][2]),
      ].join('&');
      var response = UrlFetchApp.fetch(url, {
        headers: { 'User-Agent': 'PortfolioStudio-NewsAlert/1.0' },
        muteHttpExceptions: true,
      });
      if (response.getResponseCode() !== 200) {
        throw new Error('RSS HTTP ' + response.getResponseCode());
      }
      var parsed = parseRss_(response.getContentText());
      if (parsed.length) return parsed.slice(0, NEWS_ALERT_CONFIG.maxArticles);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Google News RSS unavailable');
}

function parseRss_(xmlText) {
  var root = XmlService.parse(xmlText).getRootElement();
  var channel = root.getChild('channel');
  if (!channel) return [];
  return channel.getChildren('item').map(function (item) {
    var description = getChildText_(item, 'description');
    return {
      title: getChildText_(item, 'title') || '제목 없음',
      url: getChildText_(item, 'link'),
      source: getChildText_(item, 'source') || 'Google News',
      date: getChildText_(item, 'pubDate'),
      description: stripHtml_(description),
    };
  }).filter(function (article) { return article.url; });
}

function getChildText_(element, name) {
  var child = element.getChild(name);
  return child ? child.getText() : '';
}

function stripHtml_(value) {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function loadState_() {
  var raw = PropertiesService.getScriptProperties().getProperty('NEWS_ALERT_SEEN_URLS');
  if (!raw) return [];
  try {
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(String).slice(0, 300) : [];
  } catch (error) {
    return [];
  }
}

function saveState_(urls) {
  var unique = urls.filter(function (url, index) { return urls.indexOf(url) === index; });
  PropertiesService.getScriptProperties().setProperty(
    'NEWS_ALERT_SEEN_URLS',
    JSON.stringify(unique.slice(0, 300))
  );
}

function buildPlainEmail_(articles, hasNew, styleText, now) {
  var lines = [
    'Portfolio Studio 아침 뉴스 알림',
    '',
    hasNew ? '새 기사 ' + articles.length + '건입니다.' : '새 기사는 없어서 최근 기사 ' + articles.length + '건을 다시 보여드립니다.',
    '정리 기준: ' + styleText,
    '검색어: ' + NEWS_ALERT_CONFIG.query,
    '',
  ];
  articles.forEach(function (article, index) {
    lines.push((index + 1) + '. ' + article.title);
    lines.push('   출처: ' + article.source);
    lines.push('   ' + article.url);
    if (article.description) lines.push('   ' + article.description.slice(0, 260));
    lines.push('');
  });
  lines.push('생성 시각: ' + now);
  lines.push('Google News RSS 원문을 Apps Script로 가져온 메일입니다.');
  return lines.join('\n');
}

function buildHtmlEmail_(articles, hasNew, styleText, now) {
  var rows = articles.map(function (article) {
    return '<li style="margin:0 0 18px">' +
      '<a href="' + escapeHtml_(article.url) + '"><strong>' + escapeHtml_(article.title) + '</strong></a>' +
      '<div style="color:#667085;font-size:13px">' + escapeHtml_(article.source) + '</div>' +
      '<div>' + escapeHtml_(article.description.slice(0, 260)) + '</div>' +
      '</li>';
  }).join('');
  return '<!doctype html><html lang="ko"><body style="font-family:Arial,sans-serif;line-height:1.6">' +
    '<h2>Portfolio Studio 아침 뉴스 알림</h2>' +
    '<p>' + (hasNew ? '새 기사 ' + articles.length + '건입니다.' : '새 기사가 없어 최근 기사입니다.') + '</p>' +
    '<p><b>검색어:</b> ' + escapeHtml_(NEWS_ALERT_CONFIG.query) + '<br>' +
    '<b>정리 기준:</b> ' + escapeHtml_(styleText) + '</p>' +
    '<ol>' + rows + '</ol>' +
    '<p style="color:#667085">생성 시각: ' + escapeHtml_(now) + '<br>Google News RSS 원문을 Apps Script로 가져온 메일입니다.</p>' +
    '</body></html>';
}

function escapeHtml_(value) {
  return String(value || '').replace(/[&<>"']/g, function (character) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
  });
}
