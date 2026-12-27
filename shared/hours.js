// Usage: <table class="hours" data-hours='[[open,close]|null, ...]'> Sunday first, 24h decimals.
// Writes the week, marks today, and fills [data-status] with open/closed in Buffalo time.
(function () {
  var table = document.querySelector('[data-hours]');
  if (!table) return;
  var week = JSON.parse(table.dataset.hours);
  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function t(h) {
    var m = Math.round((h % 1) * 60), hr = Math.floor(h);
    return (hr % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (hr < 12 ? ' am' : ' pm');
  }
  var parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
  var today = days.indexOf(parts.weekday), now = +parts.hour + +parts.minute / 60;
  table.innerHTML = '<tbody>' + days.map(function (d, i) {
    return '<tr' + (i === today ? ' class="today"' : '') + '><th scope="row">' + d + '</th><td>' +
      (week[i] ? t(week[i][0]) + ' to ' + t(week[i][1]) : 'Closed') + '</td></tr>';
  }).join('') + '</tbody>';
  var h = week[today], text;
  if (h && now >= h[0] && now < h[1]) text = 'Open now until ' + t(h[1]);
  else if (h && now < h[0]) text = 'Opens today at ' + t(h[0]);
  else for (var n = 1; n <= 7; n++) {
    var d = (today + n) % 7;
    if (week[d]) { text = 'Closed now, opens ' + (n === 1 ? 'tomorrow' : days[d]) + ' at ' + t(week[d][0]); break; }
  }
  document.querySelectorAll('[data-status]').forEach(function (el) { el.textContent = text; });
})();
