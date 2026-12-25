# Sarvam API feedback notes

What we found while building TaleKeeper, for the product feedback form. A person submits the form. Everything here was seen on 25 December 2026, in small tests, so the counts are examples and not error rates.

## Most useful to fix

1. **Dictate hears silence as "yes".** Pure silence comes back as "हाँ।", though the docs say a clip with only background noise returns empty text.
2. **`sarvam-105b` marks the wrong quiz answer** when asked for an answer's position in a list.
3. **Structured output needs the layout in the prompt too.** Without it, replies were valid but empty, or cut off.

## Dictate

- **Silence:** three clips of pure silence, 3 to 4 seconds long with `language_code: hi-IN`, all came back as "हाँ।" (yes). Four clips of soft noise correctly returned empty text. An app can't tell the silent "yes" from a real one, so we now check for sound before sending. An empty reply, or a "no speech" flag, would fix it.
- **Numbers:** a spoken "तीन" was written as "3". That's fine for notes, but it broke our matching with an answer written in words.
- **Odia has two codes:** `or-IN` here and `od-IN` in Saaras and Bulbul. One code everywhere, or accepting both, would avoid mistakes.

## Sarvam 105B

- **Structured output:** With a strict `json_schema` and a prompt that did not describe the JSON layout, two requests failed in different ways. One returned HTTP 200 and `finish_reason: "stop"` with every text field set to the literal string `...`. The other ran to the `max_tokens` limit and returned broken JSON. Describing the layout in the prompt gave valid JSON in both follow-up requests. The docs could say this is needed.
- **Reasoning with structured output:** With `json_schema` and `reasoning_effort: "low"`, usage reported 0 reasoning tokens. Without `json_schema`, the same request used over 3,000. It isn't documented that structured output seems to skip reasoning.
- **`reasoning_effort` docs:** The chat reference lists which models accept `none` to turn thinking off, and `sarvam-105b` is not in that list. It isn't clear from that field how to turn it off for this model.
- **Quiz answers:** When asked for 3 options plus the index of the right one, in varied positions, it marked the wrong option in 3 of 9 questions (Hindi and Tamil), though the options themselves were fine. Asking for the right answer and wrong answers separately gave 9 of 9 correct.
- **Story details in Indian languages:** when it wrote 8 folk tales in 7 languages, we corrected 7. A Hindi jackal was called a hyena (लकड़बग्घा) throughout, a Marathi bear (अस्वल) was spelt अस्व, and jamun fruit grew on a banyan tree. An AI agent found these, and people are still checking the languages they read.
- **Softening a story can lose the plot:** asked to tell frightening parts gently, it once left out whose heart the crocodile's wife wanted, so the rest made no sense. The same recording was fine on a second try.
- **Punctuation:** Hindi pages sometimes ended sentences with a full stop instead of a danda (।).

## Saaras

- **Going past 30 seconds is a big step.** Most family stories are longer than the 30-second limit, so they need the Batch API. That means creating a job, asking for an upload link, uploading, starting, checking, asking for a download link and downloading. A single request for clips of a few minutes would suit apps like ours.

## Bulbul

- **No older voices:** we wanted a grandparent's voice, and found none described that way. We slowed and lowered a warm voice instead. One or two older storytellers per language would help.

## What worked well

- **Saaras** detected the right language for all 8 simulated recordings, in 7 languages, and matched 95 to 100% of the text we compared.
- **Dictate** understood a Hindi answer at about 1% of its normal loudness, and answered in about 1.5 seconds.
- **The whole flow is quick:** on our live link, a 41-second Hindi clip became a narrated 5-page book in 62 seconds.
