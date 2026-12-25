# Sarvam API feedback notes

Rough edges found while building, for the product feedback form.

- **25 Dec, `sarvam-105b` structured output:** with a strict `json_schema` and a prompt that did not describe the JSON layout, two requests failed in different ways. One returned HTTP 200 and `finish_reason: "stop"` with every text field set to the literal string `...`. The other ran to the `max_tokens` limit and returned broken JSON. Describing the layout in the prompt gave valid JSON in both follow-up requests. The docs could say this is needed.
- **25 Dec, reasoning with structured output:** with `json_schema` and `reasoning_effort: "low"`, usage reported 0 reasoning tokens. Without `json_schema`, the same request used over 3,000. It isn't documented that structured output seems to skip reasoning.
- **25 Dec, `reasoning_effort` docs:** the chat reference lists which models accept `none` to turn thinking off, and `sarvam-105b` is not in that list. It isn't clear from that field how to turn it off for this model.
- **25 Dec, `sarvam-105b` quiz answers:** when asked for 3 options plus the index of the right one, in varied positions, it marked the wrong option in 3 of 9 questions (Hindi and Tamil), though the options themselves were fine. Asking for the right answer and wrong answers separately gave 9 of 9 correct.
- **25 Dec, Dictate on silence:** two 4-second clips of pure silence, sent with `language_code: hi-IN`, both came back as "हाँ।" (yes) instead of empty text. An app can't tell that from a real answer.
