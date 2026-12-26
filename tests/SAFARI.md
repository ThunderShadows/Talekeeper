# Safari check, 26 December 2026

**Everything we tried works in Safari's engine at iPhone width. A real iPhone still needs testing.**

We ran WebKit, the engine Safari uses, on a Mac (macOS 27.3) at 390×844. No real microphone was used: a simulated Hindi voice was played in as the mic. A script pressed the buttons, so real touch and Safari's "sound only after a tap" rule weren't tested.

## On the live site (f305a65)

| Check | Result |
|---|---|
| Home, reader, quiz and record screens | No sideways scrolling, no page errors |
| Listen, then Next through all four pages | Every page plays by itself |
| Quiz, score, streak and stories finished | Correct, and still there on the home screen |

## On a local copy with the open pull requests (#76, #88, #104, #117, #123 and #124)

Newer Safari records WebM. Older versions only record MP4, so we tested both.

| Check | WebM | MP4 |
|---|---|---|
| Say a quiz answer, heard by Dictate | Marked right | Marked right |
| Record a story, stop and play it back | Works | Works |
| 8 seconds written down by Saaras | Not tried | Correct Hindi words |

## Please check on a real iPhone

- [ ] Allow the microphone, then record and save a short story.
- [ ] Listen to a book, turning every page.
- [ ] Say one quiz answer.
- [ ] Record for several minutes. Safari made MP4 files up to 2.5 times bigger than we asked for. By our largest measurement, a 10-minute story would be about 9 MB, close to our 10 MB limit. Our longer test recordings weren't reliable enough to be sure.
- [ ] Add it to the home screen and open it from there.
