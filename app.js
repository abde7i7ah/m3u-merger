(function () {
  'use strict';

  var merger = window.M3UMerger;
  var a = document.getElementById('merge-a');
  var b = document.getElementById('merge-b');
  var dedupe = document.getElementById('merge-dedupe');
  var result = document.getElementById('merge-result');
  var output = document.getElementById('merge-output');
  var run = document.getElementById('merge-run');
  var example = document.getElementById('merge-example');
  var copy = document.getElementById('merge-copy');

  if (!merger || !a || !b || !dedupe || !result || !output || !run || !example || !copy) return;

  var count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var COPY_LABEL = 'Copy merged playlist';
  var ERROR_MESSAGES = {
    header: {
      heading: 'Each playlist needs an #EXTM3U header.',
      detail: 'Paste the full playlist, starting with the #EXTM3U line, then merge again.'
    },
    'too-long': {
      heading: 'These playlists are too long to merge.',
      detail: 'The two inputs must add up to 20,000 lines or fewer. Split them into smaller groups, then merge again.'
    },
    empty: {
      heading: 'No entries with a URL were found.',
      detail: 'Check that each #EXTINF line is followed by a stream URL, then merge again.'
    }
  };
  var EXAMPLE_A = '#EXTM3U\n#EXTINF:-1 tvg-id="news" group-title="News",Daily News\nhttps://example.com/live/news.m3u8\n#EXTINF:-1 tvg-id="sport" group-title="Sport",Sports One\nhttps://example.com/live/sport.m3u8';
  var EXAMPLE_B = '#EXTM3U\n#EXTINF:-1 tvg-id="sport" group-title="Sport",Sports One\nhttps://example.com/live/sport.m3u8\n#EXTINF:-1 tvg-id="movie" group-title="Movies",Movie Night\nhttps://example.com/live/movie.m3u8';

  function showMessage(heading, detail) {
    output.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = heading;
    output.appendChild(strong);
    if (detail) {
      var paragraph = document.createElement('p');
      paragraph.className = 'mini';
      paragraph.textContent = detail;
      output.appendChild(paragraph);
    }
  }

  function resetCopy() {
    copy.disabled = true;
    copy.textContent = COPY_LABEL;
  }

  function merge() {
    resetCopy();
    var merged = merger.mergePlaylists(a.value, b.value, { dedupe: dedupe.checked });

    if (!merged.ok) {
      var message = ERROR_MESSAGES[merged.error] || ERROR_MESSAGES.empty;
      result.value = '';
      showMessage(message.heading, message.detail);
      return;
    }

    result.value = merged.output;
    copy.disabled = false;

    output.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = count.format(merged.count) + ' entr' + (merged.count === 1 ? 'y' : 'ies') + ' in the merged playlist.';
    output.appendChild(strong);

    var detail = document.createElement('p');
    detail.textContent = count.format(merged.removed) + ' duplicate' + (merged.removed === 1 ? '' : 's') + ' removed · ' +
      count.format(merged.skipped) + ' entr' + (merged.skipped === 1 ? 'y' : 'ies') + ' skipped.';
    output.appendChild(detail);

    var note = document.createElement('p');
    note.className = 'mini';
    note.textContent = 'Header taken from playlist A. ' +
      (merged.dedupe ? 'Duplicate URLs are removed.' : 'Duplicate URLs are kept.');
    output.appendChild(note);
  }

  function copyMerged() {
    if (!result.value) return;

    function done() {
      copy.textContent = 'Copied';
      window.setTimeout(function () {
        copy.textContent = COPY_LABEL;
      }, 1800);
    }

    function fallback() {
      result.focus();
      result.select();
      try {
        if (document.execCommand('copy')) done();
      } catch (error) {
        copy.textContent = COPY_LABEL;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(result.value).then(done, fallback);
    } else {
      fallback();
    }
  }

  run.addEventListener('click', merge);
  example.addEventListener('click', function () {
    a.value = EXAMPLE_A;
    b.value = EXAMPLE_B;
    dedupe.checked = true;
    merge();
  });
  copy.addEventListener('click', copyMerged);
  [a, b, dedupe].forEach(function (field) {
    field.addEventListener('input', resetCopy);
    field.addEventListener('change', resetCopy);
  });
})();
