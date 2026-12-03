// Thin line icons, drawn inline so they follow the text color.
const PATHS = {
  home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  calendar: 'M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1zM4 10.5h16M8.5 4v4M15.5 4v4',
  check: 'M4.5 6.5h15M4.5 12h9M4.5 17.5h7M15.5 16l2 2 3.5-4',
  cart: 'M3.5 5h2l2 10.5h10l2-7.5H7M9.5 19.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM16.5 19.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
  bulb: 'M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.6c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M8 16 16 8M9.5 8H16v6.5',
  back: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  repeat: 'M5 10V9a3 3 0 0 1 3-3h10l-3-3M19 14v1a3 3 0 0 1-3 3H6l3 3',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 11v5M13.5 11v5',
  // Calendar views: a rounded calendar with rings; week = one bold row, month = a dot grid.
  week: [['M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM8 4v3.5M16 4v3.5M3 10h18', 1.6], ['M7 15h10', 3.4]],
  month: [['M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM8 4v3.5M16 4v3.5M3 10h18', 1.6], ['M7.5 13.3h.01M12 13.3h.01M16.5 13.3h.01M7.5 17h.01M12 17h.01M16.5 17h.01', 2.8]],
  dots: [['M6 12h.01M12 12h.01M18 12h.01', 3.2]],
  save: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
};

export function icon(name, size = 22) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const parts = Array.isArray(PATHS[name]) ? PATHS[name] : [[PATHS[name], 1.6]];
  for (const [d, w] of parts) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', w);
    svg.append(p);
  }
  return svg;
}
