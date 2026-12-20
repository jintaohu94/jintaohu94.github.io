'use strict';

const shapes = {
  search: '<circle cx="10.75" cy="10.75" r="7.4"/><path d="m16.15 16.15 5 5"/>',
  moon: '<path d="M20.9 13.4a9 9 0 0 1-10.3-10.3A9.1 9.1 0 1 0 20.9 13.4Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14m-14 0L19 5"/>',
  right: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  external: '<path d="M5 19 19 5M7 5h12v12"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.7 3v4m8.6-4v4M4 10h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  folder: '<path d="M4 5h5l2 2h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1Z"/>',
  camera: '<path d="M4 6.5h3.5l2-3h5l2 3H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  book: '<path d="M12 6a10 10 0 0 0-10-1v14a10 10 0 0 1 10 1 10 10 0 0 1 10-1V5a10 10 0 0 0-10 1Zm0 0v14"/>',
  chart: '<path d="M3.5 3v17H21M7 15l4-6 4 3 5-7"/><circle cx="11" cy="9" r="1"/>',
  function: '<path d="M5 21c5 0 5-4 6-10s2-9 7-8M5 11h11m-2 4 6 6m0-6-6 6"/>',
  type: '<path d="M4 8V4h16v4M12 4v16m-4 0h8"/>',
  desktop: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 1.75A10.5 10.5 0 0 0 8.68 22.2c.53.1.72-.23.72-.51l-.01-1.96c-2.94.64-3.56-1.24-3.56-1.24-.48-1.21-1.18-1.54-1.18-1.54-.96-.66.07-.65.07-.65 1.06.08 1.62 1.09 1.62 1.09.95 1.61 2.48 1.14 3.08.87.1-.69.37-1.15.67-1.42-2.34-.26-4.81-1.17-4.81-5.2 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.34.1-2.8 0 0 .88-.28 2.89 1.08a10.2 10.2 0 0 1 5.3 0c2-1.36 2.88-1.08 2.88-1.08.58 1.46.22 2.53.11 2.8a4.05 4.05 0 0 1 1.08 2.82c0 4.05-2.47 4.93-4.82 5.2.38.33.72.96.72 1.95l-.01 2.9c0 .28.19.62.73.51A10.5 10.5 0 0 0 12 1.75Z"/>',
  rss: '<circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  link: '<path d="M10 13a4.6 4.6 0 0 0 7 .2l3-3a4.6 4.6 0 1 0-6.4-6.5L12 5.4m2 5.6a4.6 4.6 0 0 0-7-.2l-3 3a4.6 4.6 0 0 0 6.4 6.5l1.6-1.7"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8m-9 5h4"/>'
};
hexo.extend.helper.register('icon', (name, size=20) =>
  '<svg class="icon icon-' + name + '" width="' + size + '" height="' + size +
  '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (shapes[name] || shapes.book) + '</svg>');
