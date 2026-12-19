// Bir simge adı alır ve karşılık gelen SVG çizimini gösterir.
const paths = {
  studio: 'M2 17c5-1 6-3 9-8 2-3 5-4 8-3l3 2M2 21c5-1 8-3 12-8 2-3 4-4 8-4',
  'member-add': 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21v-2a4 4 0 0 1 4-4h6m6-4v8m-4-4h8',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  rooms: 'M4 21V3h13v18 M2 21h20 M8 7h5 M8 11h5 M13 16v1',
  members: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  trainers: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  lessons: 'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4z M13 7a3 3 0 0 1 3-3h5v15h-4a4 4 0 0 0-4 2',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M8 14h2 M14 14h2 M8 17h2',
  dues: 'M3 5h18v14H3z M3 10h18 M7 15h4',
  check: 'm5 12 4 4L19 6',
  refresh: 'M20 7v5h-5 M4 17v-5h5 M6 6a8 8 0 0 1 14 6 M4 12a8 8 0 0 0 14 6',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  close: 'm6 6 12 12 M6 18 18 6',
  plus: 'M12 5v14 M5 12h14',
  // Proje kapsamında eklenen simgeler
  trash: 'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',
  edit: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
  chart: 'M4 4v16h16 M8 16v-4 M12 16V8 M16 16v-6',
  download: 'M12 4v11 M7 10l5 5 5-5 M5 20h14',
  move: 'M4 12h16 M16 8l4 4-4 4 M8 8l-4 4 4 4',
};
export default function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.home} /></svg>;
}
