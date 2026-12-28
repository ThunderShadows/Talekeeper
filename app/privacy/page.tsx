import type { Metadata } from "next";
import { BackLink } from "../back-link";

export const metadata: Metadata = { title: "Privacy · TaleKeeper", description: "What TaleKeeper stores, where, and for how long." };

export default function Privacy() {
  return (
    <main className="plain" lang="en">
      <BackLink href="/parents" />
      <h1>Privacy</h1>
      <p>TaleKeeper turns a family&apos;s spoken story into a book that a child can read and hear. It has no ads and no trackers, and we don&apos;t sell anyone&apos;s information. Last updated 28 December 2026.</p>

      <h2>What stays on your phone</h2>
      <p>The days a child reads, story check results, your family&apos;s shelf and any choices in parent setup are kept in this phone&apos;s browser. The reading days and results leave it only if a parent signs in and agrees to save them. Clearing the browser&apos;s data for this site removes them.</p>

      <h2>What we store when you make a book</h2>
      <ul>
        <li><strong>The recording</strong> is uploaded so it can be turned into words. We delete it once the words are written down.</li>
        <li><strong>The saved book</strong> is kept online: its words, narration and questions, the words of the recording, and the storyteller&apos;s first name or nickname and relation, if given. If a parent filled in setup, the length, style and voice speed are kept too. The speed can depend on the child&apos;s age group. Translations are also kept.</li>
        <li><strong>Books you don&apos;t save</strong>, and recordings left behind by a problem, are deleted after about a day, when someone next uploads a story. Each upload clears up to 50 of them, so a backlog can take a few.</li>
      </ul>
      <p><strong>Anyone who has a book&apos;s link can open it.</strong> Please don&apos;t put full names, addresses or phone numbers in a story.</p>

      <h2>Spoken answers</h2>
      <p>If a child says a quiz answer aloud, the clip is sent to Sarvam to be turned into words. We don&apos;t save the clip.</p>
      <p>If a parent answers a setup question aloud, that clip is also sent to Sarvam. We don&apos;t save it.</p>

      <h2>Who else handles it</h2>
      <ul>
        <li><strong>Sarvam AI</strong> receives recordings, story words and spoken answers to write, translate and narrate books. If a parent has filled in setup, it also gets the child&apos;s age group and the chosen length and style.</li>
        <li><strong>Google</strong> handles parent sign-in and stores the profiles of children whose parents agreed.</li>
        <li><strong>Vercel</strong> runs this website and stores the books. Like any web host, it sees technical details such as internet addresses.</li>
      </ul>
      <p>They follow their own rules on how long they keep things: <a href="https://www.sarvam.ai/privacy-policy">Sarvam&apos;s privacy policy</a> and <a href="https://vercel.com/legal/privacy-policy">Vercel&apos;s privacy policy</a>.</p>

      <h2>Cookies</h2>
      <p>When you make a book, one cookie holds a random ID for up to a year. It is only used to count how many books a phone makes in a day. We keep a scrambled form of it with each day&apos;s count.</p>

      <h2>If a parent signs in</h2>
      <p>Signing in is optional, and only for parents and guardians. Children and grandparents never need to. Everyone can read, record and make books without it.</p>
      <ul>
        <li><strong>From Google</strong> we get your email address, name, profile picture and an account ID. This happens as soon as you sign in.</li>
        <li><strong>After you tick the box and agree,</strong> we save when you agreed and, for each child you add, a nickname, an age group and preferred languages if you choose them, the days and stories they read, and their story check results, which their stars come from. We use these to choose stories and to show you how the reading is going. The parents page lists all of it.</li>
        <li><strong>We don&apos;t ask for</strong> a child&apos;s full name, photo, school or birthday. Your other choices in parent setup stay on your phone.</li>
        <li><strong>We never save a child&apos;s voice</strong> with their profile.</li>
        <li><strong>Only your account can open your children&apos;s profiles in the app.</strong> The people who run TaleKeeper can reach the database, to look after it.</li>
        <li><strong>To delete it,</strong> use &quot;Delete my child&apos;s data&quot; or &quot;Delete my account&quot; on the parents page. It is removed from our database straight away. Before deleting an account, Google may ask you to choose it again. If you delete one child, other phones that saved them clear their copy the next time they open the home screen while signed in. If you delete your account, clear this site&apos;s data in the browser on any other phone you used.</li>
        <li><strong>If you don&apos;t agree,</strong> tap &quot;No, sign me out&quot; and we sign you out. If you haven&apos;t agreed on another device, we also try to remove your sign-in record. This can fail if you signed in a while ago. If so, sign in again and tap it straight away.</li>
      </ul>
      <p>Google Firebase keeps this for us. After a sign-in is deleted, Google can take up to 180 days to clear it from its backups. It also keeps internet addresses for a few weeks. See <a href="https://firebase.google.com/support/privacy">Firebase&apos;s privacy page</a>.</p>

      <h2>Deleting a book, or asking a question</h2>
      <p>Write to us on <a href="https://github.com/ThunderShadows/Talekeeper/issues">our GitHub page</a>. Messages there are public, so please leave out the book&apos;s link and private details. We will arrange a private way to share them.</p>
    </main>
  );
}
