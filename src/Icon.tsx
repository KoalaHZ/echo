/** Small inline stroke icons, so the app needs no icon font or network. */
const PATHS = {
  star: "M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
  chat: "M8 17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-5 4v-4Z M8 9h8 M8 12h5",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z M5 11a7 7 0 0 0 14 0 M12 18v3",
  stop: "M7 7h10v10H7z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z M4 19a2 2 0 0 1 2-2h13",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M12 12h.01",
  sliders: "M4 6h10 M18 6h2 M16 4v4 M4 12h4 M12 12h8 M10 10v4 M4 18h12 M20 18h0 M18 16v4",
  play: "M8 5v14l11-7L8 5Z",
  turtle: "M5 15a7 5 0 0 1 14 0H5Z M19 15h2a1 1 0 0 0 0-3 M7 15v3 M17 15v3 M9 10l2 2 M13 10l2 2",
  prev: "M15 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  redo: "M4 12a8 8 0 1 0 3-6.3 M4 4v5h5",
  plus: "M12 5v14 M5 12h14",
  trash: "M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3",
  edit: "M4 20h4L19 9l-4-4L4 16v4Z",
  speaker: "M4 10v4h4l5 4V6L8 10H4Z M16 9a4 4 0 0 1 0 6 M18.5 6.5a7.5 7.5 0 0 1 0 11",
  check: "M5 12l5 5L20 7",
  close: "M6 6l12 12 M18 6L6 18",
  auto: "M17 2l4 4-4 4 M3 11V9a3 3 0 0 1 3-3h15 M7 22l-4-4 4-4 M21 13v2a3 3 0 0 1-3 3H3",
  headphones: "M3 18v-6a9 9 0 0 1 18 0v6 M21 19a2 2 0 0 1-2 2h-1v-6h3v4Z M3 19a2 2 0 0 0 2 2h1v-6H3v4Z",
  fast: "M5 6l6 6-6 6 M13 6l6 6-6 6",
  record: "M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z",
  lines: "M4 6h16 M4 12h16 M4 18h10",
} as const;

export function Icon({ name, size = 22 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
