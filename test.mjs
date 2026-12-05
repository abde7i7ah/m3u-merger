import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parsePlaylist, mergePlaylists } = require('./merger.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('ok ' + passed + ' - ' + name);
  } catch (error) {
    failed += 1;
    console.error('not ok - ' + name);
    console.error(String(error && error.message ? error.message : error));
  }
}

const A = [
  '#EXTM3U',
  '#EXTINF:-1 tvg-id="news",Daily News',
  'https://example.com/live/news.m3u8',
  '#EXTINF:-1 tvg-id="sport",Sports One',
  'https://example.com/live/sport.m3u8'
].join('\n');

const B = [
  '#EXTM3U',
  '#EXTINF:-1 tvg-id="sport",Sports One',
  'https://example.com/live/sport.m3u8',
  '#EXTINF:-1 tvg-id="movie",Movie Night',
  'https://example.com/live/movie.m3u8'
].join('\n');

test('parses a valid playlist', () => {
  const parsed = parsePlaylist(A);
  assert.equal(parsed.header, '#EXTM3U');
  assert.equal(parsed.entries.length, 2);
  assert.equal(parsed.skipped, 0);
});

test('rejects a playlist with no header', () => {
  const parsed = parsePlaylist('#EXTINF:-1,News\nhttps://example.com/news.m3u8');
  assert.equal(parsed.error, 'header');
});

test('rejects an empty playlist', () => {
  const parsed = parsePlaylist('   ');
  assert.equal(parsed.error, 'header');
});

test('merges two playlists with duplicate removal', () => {
  const merged = mergePlaylists(A, B, { dedupe: true });
  assert.equal(merged.ok, true);
  assert.equal(merged.count, 3);
  assert.equal(merged.removed, 1);
  assert.equal(merged.skipped, 0);
  assert.equal(merged.output.split('\n')[0], '#EXTM3U');
  assert.ok(merged.output.includes('Movie Night'));
  assert.equal(merged.output.match(/https:\/\/example\.com\/live\/sport\.m3u8/g).length, 1);
});

test('keeps duplicates when asked', () => {
  const merged = mergePlaylists(A, B, { dedupe: false });
  assert.equal(merged.ok, true);
  assert.equal(merged.count, 4);
  assert.equal(merged.removed, 0);
});

test('skips an entry with no URL and reports it', () => {
  const merged = mergePlaylists('#EXTM3U\n#EXTINF:-1,No URL', A, { dedupe: true });
  assert.equal(merged.ok, true);
  assert.equal(merged.skipped, 1);
  assert.equal(merged.count, 2);
});

test('uses the header from playlist A', () => {
  const merged = mergePlaylists(
    '#EXTM3U x-tvg-url="https://example.com/guide.xml"\n#EXTINF:-1,A\nhttps://a.tv/a.m3u8',
    '#EXTM3U\n#EXTINF:-1,B\nhttps://a.tv/b.m3u8',
    { dedupe: true }
  );
  assert.equal(merged.ok, true);
  assert.equal(merged.header, '#EXTM3U x-tvg-url="https://example.com/guide.xml"');
  assert.ok(merged.output.startsWith('#EXTM3U x-tvg-url='));
});

test('handles BOM, CRLF and blank lines', () => {
  const merged = mergePlaylists(
    '\uFEFF#EXTM3U\r\n\r\n#EXTINF:-1,A\r\nhttps://a.tv/a.m3u8\r\n',
    '#EXTM3U\n#EXTINF:-1,B\nhttps://a.tv/b.m3u8',
    { dedupe: true }
  );
  assert.equal(merged.ok, true);
  assert.equal(merged.count, 2);
});

test('reports when both playlists are only headers', () => {
  const merged = mergePlaylists('#EXTM3U', '#EXTM3U', { dedupe: true });
  assert.equal(merged.ok, false);
  assert.equal(merged.error, 'empty');
});

test('stops at the line limit', () => {
  const longPlaylist = ['#EXTM3U'];
  for (let i = 0; i < 30; i += 1) {
    longPlaylist.push('#EXTINF:-1,Channel ' + i);
    longPlaylist.push('https://a.tv/' + i + '.m3u8');
  }
  const merged = mergePlaylists(longPlaylist.join('\n'), '', { maxLines: 10 });
  assert.equal(merged.ok, false);
  assert.equal(merged.error, 'too-long');
});

test('deduplicates by URL, not by channel name', () => {
  const merged = mergePlaylists(
    '#EXTM3U\n#EXTINF:-1,Same\nhttps://a.tv/one.m3u8',
    '#EXTM3U\n#EXTINF:-1,Same\nhttps://a.tv/two.m3u8',
    { dedupe: true }
  );
  assert.equal(merged.ok, true);
  assert.equal(merged.count, 2);
  assert.equal(merged.removed, 0);
});

if (failed) {
  console.error('\n' + failed + ' failed, ' + passed + ' passed');
  process.exit(1);
}

console.log('\n' + passed + ' checks passed');
