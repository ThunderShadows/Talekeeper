const shapes = {
  brand: <g transform="translate(0 1.6) scale(.4)" stroke="none">
      <path fill="#e89b28" d="M30 0q2 9 10 11-8 2-10 11-2-9-10-11 8-2 10-11M14 6l1.7 4L20 12l-4.3 1.5L14 18l-1.5-4.5L8 12l4.5-2ZM46 2l1.5 4L52 8l-4.5 1.5L46 14l-1.5-4.5L40 8l4.5-2Z"/>
      {[1,-1].map(sign => <g key={sign} transform={sign===1 ? "" : "translate(60 0) scale(-1 1)"}>
        <path fill="#522965" d="M1 23Q20 26 30 49 16 41 1 43Z"/>
        <path fill="#884985" stroke="#fff9ee" strokeWidth="2" d="M6 16Q30 20 30 47 20 35 6 35Z"/>
        <path fill="#d66b3c" d="M17 17q12 4 12 20Z"/>
      </g>)}
      </g>,
  whatsapp: <path className="whatsapp" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>,
  home: <path d="M3 10 12 2.7l9 7.3v9a2 2 0 0 1-2 2h-4.5v-7h-5v7H5a2 2 0 0 1-2-2Z"/>,
  listen: <path d="M3 16v-4a9 9 0 1 1 18 0v4M3 14q0-2 2-2h2v9H5q-2 0-2-2Zm18 0q0-2-2-2h-2v9h2q2 0 2-2Z"/>,
  trophy: <path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 2v4m-4 3h8l-1-3H9Z"/>,
  save: <path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.5L5 21Z"/>,
  speaker: <><path d="M3.5 8.5h3L12 4v16l-5.5-4.5h-3A1.5 1.5 0 0 1 2 14V10a1.5 1.5 0 0 1 1.5-1.5ZM16 8.5a5 5 0 0 1 0 7M19 5.5a9.25 9.25 0 0 1 0 13"/></>,
  book: <><path d="M12 6Q7.5 3 2 4.5v14Q7.5 17 12 20q4.5-3 10-1.5v-14Q16.5 3 12 6Zm0 0v14"/></>,
  quiz: <><path d="M9 19H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-3l-5 3zM9.5 8.5C10 5.3 15 5.8 14.5 9c-.25 1.6-2.5 1.5-2.5 3.2"/><circle cx="12" cy="15.35" r="1.1" fill="currentColor" stroke="none"/></>,
  mic: <><rect x="8.5" y="2" width="7" height="12" rx="3.5"/><path d="M5 10.5a7 7 0 0 0 14 0M12 18v4m-3 0h6"/></>,
  streak: <><path d="M11 2c.8 5.3-6.5 8.2-6.5 13a7.5 7.5 0 0 0 15 0c0-2.6-1.2-5.5-3.2-7.3.2 1.9-.6 3-1.6 3.6C15.6 7.6 14.4 4.5 11 2Z"/><path d="M9.5 17c-.4 1.8.7 3 2.2 3.3" strokeWidth="1.5"/></>,
  shelf: <><path d="M2 21h20"/><rect x="3" y="5" width="4" height="13" rx="1"/><rect x="8" y="2.5" width="4" height="15.5" rx="1"/><rect x="15" y="5" width="4.5" height="13" rx="1" transform="rotate(-16 17.25 11.5)"/></>,
  language: <><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.1" ry="9.5"/><path d="M2.5 12h19"/></>,
  parent: <><circle cx="8.5" cy="6.5" r="3.75"/><circle cx="17.5" cy="12" r="2.75"/><path d="M2 20v-1a6.5 6.5 0 0 1 11.5-4.2M13 21a4.5 4.5 0 0 1 9 0"/></>,
  back: <><path d="m10.5 5-7 7 7 7M4 12h16.5"/></>,
  retry: <><path d="M3.5 4v6h6M4 9.5a8.5 8.5 0 1 1 .7 6.6"/></>,
  next: <><path d="m13.5 5 7 7-7 7M20 12H3.5"/></>,
  pause: <><g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></g></>,
  sun: <><circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></>,
};

export function Icon({ name, size = 24 }: { name: keyof typeof shapes; size?: number }) {
  return (
    <svg aria-hidden="true" className={name === "back" || name === "next" ? "turns" : undefined} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  );
}

/** Rangoli detail on the bottom corner of the featured book. */
export function Marigold() {
  return (
    <svg className="marigold" aria-hidden="true" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth="1.3">
      <defs>
        <g id="petal">
          <path d="M0-10Q-22-40 0-63Q22-40 0-10ZM0-25Q-9-39 0-52Q9-39 0-25Z" />
          <path d="M0-68Q-9-79 0-89Q9-79 0-68Z" fill="currentColor" />
          <circle cy="-95" r="2" />
          <g transform="rotate(15)">
            <path d="M0-42Q-18-60 0-80Q18-60 0-42ZM0-56Q-7-62 0-74Q7-62 0-56Z" />
            <circle cy="-86" r="2" fill="currentColor" />
          </g>
        </g>
      </defs>
      <circle r="8" /><circle r="4" fill="currentColor" />
      {Array.from({ length: 12 }, (_, i) => <use key={i} href="#petal" transform={`rotate(${i * 30})`} />)}
    </svg>
  );
}
