/* M3U Merger core. Works in the browser and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.M3UMerger = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_LINES = 20000;

  function normalize(raw) {
    return String(raw == null ? '' : raw).replace(/\r\n?/g, '\n').replace(/\uFEFF/g, '').trim();
  }

  function parsePlaylist(raw) {
    var text = normalize(raw);
    if (text === '') return { error: 'header' };

    var lines = text.split('\n');
    var header = '';
    var i;
    for (i = 0; i < lines.length; i += 1) {
      if (lines[i].trim() !== '') {
        header = lines[i].trim();
        break;
      }
    }
    if (header.indexOf('#EXTM3U') !== 0) return { error: 'header' };

    var entries = [];
    var skipped = 0;
    var current = null;

    function finish() {
      if (!current) return;
      var key = '';
      for (var j = 0; j < current.lines.length; j += 1) {
        var line = current.lines[j];
        if (line.indexOf('#') !== 0 && line !== '') {
          key = line;
          break;
        }
      }
      if (key === '') {
        skipped += 1;
      } else {
        entries.push({ key: key, lines: current.lines });
      }
      current = null;
    }

    for (i = 0; i < lines.length; i += 1) {
      var content = lines[i].trim();
      if (content === '') continue;
      if (content.indexOf('#EXTINF') === 0) {
        finish();
        current = { lines: [content] };
      } else if (current) {
        current.lines.push(content);
      }
    }
    finish();

    return { header: header, entries: entries, skipped: skipped };
  }

  function mergePlaylists(rawA, rawB, options) {
    options = options || {};
    var dedupe = options.dedupe !== false;
    var maxLines = options.maxLines || MAX_LINES;

    var normalizedA = normalize(rawA);
    var normalizedB = normalize(rawB);
    var totalLines = (normalizedA === '' ? 0 : normalizedA.split('\n').length) +
      (normalizedB === '' ? 0 : normalizedB.split('\n').length);

    if (totalLines > maxLines) return { ok: false, error: 'too-long' };

    var first = parsePlaylist(rawA);
    var second = parsePlaylist(rawB);
    if (first.error || second.error) return { ok: false, error: 'header' };

    var entries = [];
    var seen = {};
    var removed = 0;
    var skipped = first.skipped + second.skipped;

    function add(entry) {
      if (dedupe && seen['k:' + entry.key]) {
        removed += 1;
        return;
      }
      seen['k:' + entry.key] = true;
      entries.push(entry);
    }

    first.entries.forEach(add);
    second.entries.forEach(add);

    if (entries.length === 0) return { ok: false, error: 'empty' };

    return {
      ok: true,
      header: first.header,
      entries: entries,
      count: entries.length,
      removed: removed,
      skipped: skipped,
      dedupe: dedupe,
      output: first.header + '\n' + entries.map(function (entry) {
        return entry.lines.join('\n');
      }).join('\n')
    };
  }

  return {
    MAX_LINES: MAX_LINES,
    normalize: normalize,
    parsePlaylist: parsePlaylist,
    mergePlaylists: mergePlaylists
  };
});
