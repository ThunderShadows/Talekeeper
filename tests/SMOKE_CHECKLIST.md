# Smoke checklist

Run this after every deploy, and before tagging a `demo-safe` version.

## 1. Automatic checks

Uses no Sarvam credits and saves nothing. Needs Node.js 20.9 or newer, with no install.

```
node tests/smoke.mjs https://<live link>
```

Leave the link out to check `http://localhost:3000`. Run it from the commit that is deployed, because it compares the site with the stories in `seed/storybooks/`.

"Storage is not connected" is expected for `npm run start` on a computer without Vercel Blob, and the two "refuses bad input" checks then fail too, with a 503. On the live link, these are real failures.

## 2. Checks by hand

Use a real phone if you can. Otherwise use a 375 x 812 viewport. Open the live link in a private window, so you are not logged in to anything.

Parts marked with an issue number are not built yet. Skip them until that issue is closed.

### Home
- [ ] Opens without a login, and nothing scrolls sideways.
- [ ] Hindi text shows properly, with no empty boxes.
- [ ] Every sample story says "Sample story · नमूना कहानी", and its reader also says "Generated with Sarvam".
- [ ] Tapping a story opens it.

### Record a story (uses credits)
Use one clip of about 15 seconds, once per run.

- [ ] The record button is easy to press with a thumb.
- [ ] Refusing the microphone shows a clear message, and choosing a file still works.
- [ ] If microphone permission is still pending, open the file picker. A late grant or denial must leave the microphone off and the chosen file playable and ready to save. Check that Record again still works.
- [ ] Recording shows a running time, and Stop works.
- [ ] The recording plays back before it is saved.
- [ ] Saving shows "Writing down your story", then "Making your storybook", then the finished book.
- [ ] The book is in the language that was spoken and matches the story told.
- [ ] The teller can check the narrated book, say who told it, and save or discard it (#10).
- [ ] Choosing a file that is not audio shows a clear message.
- [ ] If today's limit for new stories is reached, a friendly message shows instead of the record button (see `docs/DECISIONS.md`).
- [ ] Turning off the internet before saving shows a clear message, and the recording is still there.

### Read a story
- [ ] Next and previous page work.
- [ ] Narration plays and pauses, and matches the page.
- [ ] Today's story is easy to find from the home screen (#11).

### Quiz (#12, #13)
- [ ] Three questions appear after the story, and the marked answers are right.
- [ ] Answering by tap works.
- [ ] Answering by voice works, and a wrong answer gets a kind reply.

### Shelf and streak (#19, #20)
- [ ] The shelf shows every story and who told it.
- [ ] Finishing a story updates the streak, and it is still there after closing the browser.

### Home screen
- [ ] Android Chrome offers "Install app" or "Add to Home screen". On iPhone, use Share, then "Add to Home Screen".
- [ ] The icon and the name TaleKeeper look right, and it opens full screen.

## 3. Record the result

Comment on the issue you are testing with the date and time (IST), link, commit, phone and browser, and what failed. File each failure as its own issue labelled `bug`, with steps, expected and actual result.
