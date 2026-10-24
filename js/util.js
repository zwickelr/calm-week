export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

export const pad = (n) => String(n).padStart(2, '0');

export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
