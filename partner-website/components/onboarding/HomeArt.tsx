/** The little beach house used in the walkthrough pictures. */
export function HomeArt({ roof = "#c45c3e", sky = "#cfe5ea" }: { roof?: string; sky?: string }) {
  return (
    <svg viewBox="0 0 128 76" className="block w-full" aria-hidden>
      <rect width="128" height="76" fill={sky} />
      <circle cx="101" cy="19" r="9" fill="#f0bd62" />
      <path d="M0 52q16-6 32 0t32 0 32 0 32 0v24H0z" fill="#6fa9b6" />
      <path d="M0 63h128v13H0z" fill="#ecdcbf" />
      <rect x="38" y="25" width="44" height="42" rx="2" fill="#fff" />
      <path d="M33 27 60 9l27 18z" fill={roof} />
      <rect x="54" y="49" width="12" height="18" rx="1" fill="#2f6f7e" />
      <path d="M43 33h9v9h-9zM68 33h9v9h-9z" fill="#f6d998" />
      <path d="M103 67c1-13 0-20-3-28" stroke="#8a6a45" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path
        d="M100 39c-8-5-15-2-18 4 7-3 12-3 18-4zm0 0c-3-8-10-10-16-7 7 1 11 3 16 7zm0 0c8-5 16-2 18 4-6-3-12-3-18-4zm0 0c3-8 9-9 15-7-7 1-11 3-15 7z"
        fill="#3f6b55"
      />
    </svg>
  );
}
