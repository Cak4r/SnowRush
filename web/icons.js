/* Small, local SVG pictograms. */
const Icons=(()=>{
  const paths={
    trophy:'<path d="M7 4h10v6c0 4-2.2 6-5 6s-5-2-5-6V4ZM7 6H3v2q0 5 5 5M17 6h4v2q0 5-5 5M12 16v4M8 21h8"/><path d="m12 6 .83 1.75 1.91.19-1.4 1.27.36 1.87-1.7-.92-1.7.92.36-1.87-1.4-1.27 1.91-.19Z" fill="currentColor" stroke="none"/>',
    coin:'<circle cx="12" cy="12" r="10.4" fill="#ffa32c" stroke="#ef8210"/><circle cx="12" cy="11.5" r="9.1" fill="#ffcf23" stroke="#fff078" stroke-width="1.5"/><path d="m12 4.5 2 4.12 4.51.67-3.23 3.17.77 4.47L12 14.8l-4.05 2.13.77-4.47-3.23-3.17L10 8.62Z" fill="#fff9a1" stroke="#ff9815" stroke-width="1.1"/>',
    sound:'<path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/><path d="M16.5 8.2q3 3.8 0 7.6m3-10.6q5 6.8 0 13.6"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
    settings:'<path d="m10 2-.6 2.6-1.8 1-2.4-.8-2.4 4 1.9 1.8v2.8l-1.9 1.8 2.4 4 2.4-.8 1.8 1L10 22h4l.6-2.6 1.8-1 2.4.8 2.4-4-1.9-1.8v-2.8l1.9-1.8-2.4-4-2.4.8-1.8-1L14 2Z"/><circle cx="12" cy="12" r="3.4"/>',
    fullscreen:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    play:'<path d="M6 3.6v16.8a1 1 0 0 0 1.6.8l13-8.4a1 1 0 0 0 0-1.6l-13-8.4A1 1 0 0 0 6 3.6Z" fill="currentColor" stroke-width="1.5"/>',
    pause:'<rect x="5.7" y="4" width="4.3" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4.3" height="16" rx="1" fill="currentColor" stroke="none"/>',
    help:'<path d="M8 6c-3 0-4 2-5 5l-1 6c0 3 3 4 5 2l3-3h4l3 3c2 2 5 1 5-2l-1-6c-1-3-2-5-5-5Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/>',
    crew:'<path d="M3 11c0-5 3.5-8 9-8s9 3 9 8M3 13q-2 1 0 5l2 2h4l3-3 3 3h4l2-2q2-4 0-5c-4-2-14-2-18 0Z"/><path d="m7.5 14.5-1 1.7m4-1.7-1 1.7M10 4l1.2 4M14 4l-1 4"/>',
    camera:'<path d="M5 7h2l2-3h6l2 3h2q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3Z"/><circle cx="12" cy="13" r="4"/>',
    wave:'<path d="M2 19h20M3 15h6l-3-5 4-7 9 8m-6 4a4 4 0 1 1 8 0M4 6l-1-1M3 10H2"/>',
    mountain:'<path d="m2 19 8-15 5 8 2.5-4 5 11ZM7 10l3 2 2-3 2.3 2"/>',
    bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-7Z" fill="currentColor"/>',
    jump:'<path d="M4 13 12 5l8 8M12 6v14M5 19l2-2m12 2-2-2" stroke-width="3"/>',
    flip:'<path d="M5.6 6.5a8.4 8.4 0 1 1-1.2 9M5 2v5h5"/>',
    close:'<path d="M6 6l12 12M6 18 18 6" stroke-width="3"/>',
    next:'<path d="m9 5 7 7-7 7" stroke-width="3"/>',
    prev:'<path d="m15 5-7 7 7 7" stroke-width="3"/>',
    check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
    home:'<path d="M3 11 12 3l9 8v9H3Zm7 9v-6h4v6"/>',
    restart:'<path d="M4 9a8.4 8.4 0 1 1 .4 7M4 4v6h6"/>',
    shield:'<path d="m12 2 8 3v6q0 6-8 11-8-5-8-11V5Z" fill="currentColor"/><path d="m9 11 2 2 4-5" stroke="#195479" stroke-width="2"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    speed:'<path d="M4 18a10 10 0 1 1 16 0M12 13l5-6M5 11h2m10 2h2M11 5v2"/>',
    flag:'<path d="M5 21V4c5-5 9 4 16-1v10c-6 5-11-4-16 1"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>'
  };
  const icon=name=>'<svg class="ic ic-'+name+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
  return {icon,fill(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}};
})();
