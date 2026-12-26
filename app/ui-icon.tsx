const shapes = {
  brand: <g transform="scale(.54)" stroke="none">
    <path fill="#b95023" d="M22 0Q13 10 22 16Q31 10 22 0M8 6Q9 17 18 17Q18 9 8 6M36 6Q35 17 26 17Q26 9 36 6"/>
    <path fill="currentColor" d="M2 17Q15 17 21 24V41Q14 34 2 34ZM42 17Q29 17 23 24V41Q30 34 42 34Z"/>
    <path d="M6 23Q13 23 17 28M38 23Q31 23 27 28" stroke="#f6bd51" strokeWidth="2"/>
  </g>,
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
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  );
}
