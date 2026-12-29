# Demo script (2 minutes 30 seconds)

A phone recording of the live site, with a voice-over. A person records it.

**The rule for this video:** everything on screen is the real app. The story is simulated, and the video says so.

## Script

| Time | On screen | Voice-over |
|---|---|---|
| 0:00–0:14 | Title card, then the home screen | "Many family stories are only ever told aloud. TaleKeeper turns them into books a child can open every day." |
| 0:14–0:32 | Tap the **Tell a story** tab, then **Start recording**. The timer runs. Caption: *Simulated recording, made with Sarvam* | "A grandparent presses one button and talks, in their own language. Here, a Sarvam voice is telling a Hindi folk tale." |
| 0:32–0:38 | Tap **Stop**, then **Make the book** | "No typing, and no login." |
| 0:38–0:52 | The three waiting screens, sped up. Caption: *Sped up. This took __ seconds* | "Saaras writes the story down. Sarvam 105B turns it into short pages and two questions. Bulbul reads it aloud." |
| 0:52–1:08 | The finished book. Play a few seconds of page 1, choose who told it, then tap **Save this book** | "The family checks the book, says who told it, and saves it." |
| 1:08–1:18 | On the saved-book confirmation, tap the **Today** tab. Show the new book under **Today's story** | "Now it's today's story." |
| 1:18–1:42 | Tap **Listen** on today's story. The book opens and starts reading. Let one full page play, with the sentence being read highlighted, then turn to the next | "The child reads along while each page is read aloud, one highlighted sentence at a time." Then let the narration play. |
| 1:42–2:00 | Cut to the last page and tap **Start the quiz**. Tap a wrong answer, then **Next question**. Answer the second one right with **Say your answer**, then tap **See my stars** | "Two easy questions help them remember it. They can tap an answer, or say it, and Saaras understands. Even a try earns a star." |
| 2:00–2:12 | Tap **See my progress**. Show one marigold, one story finished and 3 stars. Then tap the **Shelf** tab, then **Family** | "Reading on consecutive days builds a streak, and stars let the child pick tomorrow's story. This browser keeps the family's saved books on its shelf." |
| 2:12–2:22 | Tap **All stories**, because **Family** hides the samples. Open a sample book, with its label clear on screen. Tap **Read in another language** and open one. Hindi, Kannada, Bengali, Gujarati, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu and English are ready for every sample. Avoid the others when filming, as a new one takes up to a minute. Then open **How Sarvam made this book** | "No story yet? Start with a Sarvam sample. Mayura and Sarvam Translate help families read in another language, and each book lists the models that made it." |
| 2:22–2:30 | Closing card | "TaleKeeper. Family stories, told by voice and read every day." |

**Closing card:** TaleKeeper · talekeeper-theta.vercel.app · Built with Saaras, Sarvam 105B, Bulbul, Dictate, Mayura and Sarvam Translate · Sample stories generated with Sarvam · Covers made with OpenAI's image generator · Read More Books

## Storyboard

| Shot | What to frame |
|---|---|
| 1. Hook | The title on a plain background, then the phone |
| 2. Record | The big record button and the timer, with the caption readable |
| 3. Waiting | All three step names, so each Sarvam product matches a screen |
| 4. Review | The title and first page, then who told it |
| 5. Read | The whole page of text. Don't talk over the narration |
| 6. Quiz | The question, all three choices and the mark |
| 7. Progress | The marigold for today, one story finished and the stars. Then **Family** on the **Shelf** tab. Tap **All stories** before moving on to a sample |
| 8. Close | The link, large enough to type |

## Before recording

- [ ] Run `node tests/smoke.mjs https://talekeeper-theta.vercel.app` from the commit that is live. Every check should pass.
- [ ] Compare each step here with the live site. These steps were written for the screens on 28 December, after #225. Go through them once on the live site before filming.
- [ ] Choose the app's language with the globe at the top. In English, a new Hindi book opens in Hindi and says "This story isn't in English yet". That's correct, so leave it in.
- [ ] Close the welcome card with **Start reading** before filming.
- [ ] Turn a few pages with **Listen** on. A page's sound failed to start twice in our tests, and we don't know why. If it happens, press **Listen** again and film another take.
- [ ] Choose the story. Either play the simulated monkey and crocodile recording (`bandar-aur-magarmachh`, 46 seconds, in #66), or have a teammate tell one. If a teammate tells it, change the caption to *Told by a team member*, and change the voice-over at 0:14 to match.
- [ ] Do one practice run. Each book uses about 2 credits, and a phone can make 10 stories a day.
- [ ] After rehearsal, use a fresh browser profile for filming. The first story finished today stays selected until midnight in India. Check that only labelled samples appear and no reading progress is shown. Turn on Do Not Disturb.
- [ ] Record the whole story, and cut most of it in the edit.
- [ ] Watch the finished book before using that take. The app writes a new version each time, so check that the plot makes sense.
- [ ] Put the real waiting time in the caption at 0:38. The three live runs that finished took 62 to 79 seconds.

## If something goes wrong

- **A step fails:** tap **Try again**. Finished steps are kept, so it carries on from there. Record again if the take looks untidy.
- **The daily limit is reached, or the site is slow:** use an earlier complete take.
- **Never** fake a screen, or join two different stories as if they were one.

## What not to say or show

- Don't call the simulated recording a real grandparent, or the person tapping a real child.
- Don't claim users, reviews or reading results. We have none yet.
- Don't show a longer streak than the days really read.
- Don't show any keys, dashboards or private messages.
