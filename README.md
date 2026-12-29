# Company search

A search page over 600 made-up companies that finds the right one even when the name is misspelled or out of date. Built for the FileSure project task.

**Live page:** _add your GitHub Pages link here_

## What it does

- Searches by current name, former name, or full or partial company number
- Tolerates small spelling mistakes, extra spaces, capitals and changed word order
- Treats "Pvt" as "Private" and "Ltd" as "Limited"
- Filters by state and status
- Tells similar companies apart by number, state, status, incorporation date, paid-up capital and former name, and warns when names are identical
- Lists all companies A to Z before you search, 20 at a time
- Explains what to try when nothing matches
- Keeps the search and filters in the page address, so a result view can be shared

## Run it

Download or clone the repository and open `index.html` in a browser. There is nothing to install or build. The font comes from Google Fonts, with a system font as fallback.

## Files

| File | Purpose |
|---|---|
| `index.html` | Layout, styling and screen states |
| `search.js` | Text cleanup, matching, ranking and CSV reading |
| `data.js` | The company list in a form the page can load without a server |
| `companies.csv` | The original company list |
| `test.js` | Checks for the search logic |
| `ai-chats/` | Exported AI conversations |

## How a search works

1. The text is lowercased, punctuation is removed, and common legal words such as "Private" and "Limited" are ignored where other words remain.
2. Each typed word is compared with the words in each current and former name. Exact matches score highest, then word beginnings, then parts of words, then misspellings.
3. Misspellings need at least 4 letters. One wrong letter is allowed for 4 to 6 letters, and two for longer words.
4. Every typed word must match something.
5. Text containing digits is also compared with company numbers.
6. Results are ranked by score, then active companies first, then by name. State and status filters are applied to the ranked list.

## Decisions

- **No framework or server.** 600 records can be searched in the browser, and the page can be hosted free as static files.
- **Search kept apart from the page.** `search.js` can be tested on its own.
- **Own matching code instead of a library.** The rules are short enough to read and explain.

## Test

With Node.js installed:

```
node test.js
```

This checks misspellings, a former name, full and partial company numbers, no match and blank input. It does not test the page itself.

## Measured speed

In a test browser, the page loaded from a local file in about 0.56 s. Searches took 12 to 40 ms, or 73 to 122 ms with the processor slowed 6 times. These timings exclude the 150 ms pause after typing, and will differ on other devices.

## Limitations

- No matching by sound, and few abbreviations
- Only English letters and numbers
- Very short input returns many results
- `data.js` must be regenerated if `companies.csv` changes
- A much larger list would need server-side search

To regenerate `data.js`:

```
python3 -c "import json; open('data.js','w').write('const COMPANIES_CSV = '+json.dumps(open('companies.csv',encoding='utf-8-sig').read())+';\n')"
```

## Publish on GitHub Pages

Push these files to a public repository. Then open **Settings → Pages**, choose **Deploy from a branch**, and select `main` and `/ (root)`.

## Use of AI

This project was built with AI help (Claude). The conversations are in `ai-chats/`.
