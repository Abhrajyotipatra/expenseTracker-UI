function Logo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0" role="img" aria-label="Logo">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#logoGrad)" />
      <circle cx="18" cy="18" r="9" fill="none" stroke="#fff" strokeWidth="2" />
      <path
        d="M18 23v-9M14.5 17.5L18 14l3.5 3.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default Logo;
