// Limits shared by the recording screen and the upload routes.
export const MAX_SECONDS = 10 * 60;
export const MAX_BYTES = 10 * 1024 * 1024;
/** A spoken quiz answer. */
export const MAX_ANSWER_SECONDS = 10;
export const MAX_ANSWER_BYTES = 500_000;

/** Low speech bitrates keep files small: about 0.2 to 0.4 MB a minute. */
export const FORMATS = [
  { mime: "audio/webm;codecs=opus", bitrate: 24_000 },
  { mime: "audio/ogg;codecs=opus", bitrate: 24_000 },
  { mime: "audio/mp4", bitrate: 48_000 },
];

export const EXTENSIONS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/opus": "opus",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
  "audio/aac": "aac",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/flac": "flac",
};

/** The file endings above, for matching recording names. Uploads and the clean-up must agree on them. */
export const ENDINGS = [...new Set(Object.values(EXTENSIONS))].join("|");

export const baseType = (type: string) => type.split(";")[0].trim().toLowerCase();

export type StorageMode = "blob" | "local" | "none";
