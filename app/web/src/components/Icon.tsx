const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  clock: 'M12 7v5l3.5 2M12 21a9 9 0 100-18 9 9 0 000 18z',
  calendar: 'M4 9.5h16M8 3v4M16 3v4M5.5 5h13A1.5 1.5 0 0120 6.5v12a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18.5v-12A1.5 1.5 0 015.5 5z',
  person: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.6-3.6 3.6-5.5 7.500-5.5s6.900 1.900 7.500 5.500',
  phone: 'M6.500 3.500h3l1.500 4-2 1.500a12 12 0 006 6l1.500-2 4 1.500v3a2 2 0 01-2 2A16 16 0 014.500 5.500a2 2 0 012-2z',
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
