# M3U Merger

Combine two M3U playlists in your browser. The merger reads the entries from playlist A first, then playlist B, removes duplicate stream addresses when asked, and writes the result into a copyable text box.

No playlist is uploaded. There is no backend, no account, no email wall and no file upload.

**Live demo:** <https://abde7i7ah.github.io/m3u-merger/>

**Full guide on Vivo 4K:** <https://www.vivo4k.com/blog/m3u-merger?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger>

## What it does

- Reads two playlists that begin with `#EXTM3U`
- Keeps the entry order: playlist A first, then playlist B
- Removes duplicate stream URLs when **Remove duplicate URLs** is checked
- Keeps every entry when the checkbox is cleared
- Skips an `#EXTINF` line that has no stream address after it and reports the count
- Uses the header from playlist A
- Refuses inputs that add up to more than 20,000 lines
- Copies the merged playlist with one button

The result box is read-only. The copy button stays disabled until a merge succeeds.

## What it does not do

- It does not open or test streams.
- It does not confirm that a stream is live, authorized, legal or available in your region.
- It does not validate EPG data, logos, media codecs or file permissions.
- It is not a security scanner.

A successful merge means the text was combined as asked. It does not prove that the sources behind it are reliable.

## Privacy

The app is three static files: `index.html`, `styles.css` and `app.js`, plus the merge logic in `merger.js`. There is no analytics, no cookie, no font CDN and no upload endpoint. Both playlists stay in the page.

## Run locally

There is no build step.

```bash
git clone https://github.com/abde7i7ah/m3u-merger.git
cd m3u-merger
python3 -m http.server 8080
```

Open <http://localhost:8080>. You can also open `index.html` directly.

## Tests

The merge logic is shared between the browser and Node.

```bash
npm test
# or
node test.mjs
```

The suite covers parsing, a missing header, duplicate removal, keeping duplicates, skipped entries, the line limit, BOM and CRLF input, and header preservation.

## Project layout

```text
index.html      page structure
styles.css      styles
merger.js       parsing and merge logic (UMD, works in the browser and Node)
app.js          UI wiring
test.mjs        Node test suite
```

## Use your own copy

MIT licensed. Fork it, rename it, host it, or embed the merger in another page. Attribution is appreciated but not required.

## Related free tools

- [XMLTV EPG Checker](https://www.vivo4k.com/blog/xmltv-epg-checker?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger) — validate a guide and find unmatched channel references.
- [M3U Playlist Checker](https://github.com/abde7i7ah/m3u-playlist-checker) — inspect a playlist for structure problems before you merge it.
- [IPTV Recording Storage Calculator](https://www.vivo4k.com/blog/iptv-recording-storage-calculator?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger) — estimate drive space from bitrate, weekly hours and retention.
- [IPTV Cost Calculator](https://www.vivo4k.com/blog/iptv-cost-calculator?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger) — turn a quoted monthly price into term and per-device totals.

## Maintained by

[Vivo 4K](https://www.vivo4k.com/?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger). The same merger is available with more context in the [M3U merger guide](https://www.vivo4k.com/blog/m3u-merger?utm_source=github&utm_medium=readme&utm_campaign=m3u_merger).
