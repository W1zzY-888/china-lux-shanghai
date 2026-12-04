const paths = {
 map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/>',
 car: '<path d="m5 7 2-4h10l2 4 2 3v8H3v-8l2-3Zm0 0h14M3 12h18M6 18v3m12-3v3M6 15h2m8 0h2"/>',
 support: '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12H2v7h4v-7H4Zm16 0h2v7h-4v-7h2ZM20 19c0 3-4 3-7 3"/>',
 cities: '<path d="M2 21h20M4 21V10h5v11m0 0V3h7v18m0 0V8h4v13M12 6h1m-1 4h1m-1 4h1m-1 4h1M6 13h1m-1 4h1m11-6h1m-1 4h1"/>',
 camera: '<path d="M3 7h4l2-3h6l2 3h4v14H3V7Z"/><circle cx="12" cy="13" r="4"/>',
 plane: '<path d="m21 3-6 18-3-8-8-3L21 3Zm0 0-9 10"/>',
 castle: '<path d="M3 21V8h5v13m8 0V8h5v13M2 8l3.5-5L9 8m6 0 3.5-5L22 8M8 12h8m-8 9h8m-6 0v-5h4v5M12 12V3m0 0 4 2-4 2"/>',
 food: '<path d="M5 3v7m-3-7v5a3 3 0 0 0 6 0V3M5 11v10M19 3c-4 2-5 7-5 10h5m0-10v18"/>',
 glass: '<path d="M4 3h16l-8 10-8-10Zm8 10v8m-5 0h10M7 7h10"/>',
 bag: '<path d="M4 7h16l1 14H3L4 7Zm4 0V5a4 4 0 0 1 8 0v2"/>',
 music: '<path d="M9 17V5l12-2v12M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>',
 book: '<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1Zm0 0v16M5 7l4 1M5 11l4 1m6-4 4-1m-4 5 4-1"/>',
 check: '<path d="m5 12 4 4L19 6"/>',
 clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
 arrow: '<path d="M5 19 19 5M5 5h14v14"/>',
};
export function icon(name, cls=''){return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.map}</svg>`;}
export function cityArt(id){
 const designs={
 zhujiajiao:'<path d="M15 160h290M40 145V90h65v55M30 90l43-28 43 28M51 108h14v20H51m29-20h14v20H80M190 145V70h75v75M180 70l48-30 48 30M200 86h15v23h-15m28-23h24v23h-24M105 145c15-46 70-46 85 0m-85-7c15-46 70-46 85 0M25 181q30-12 60 0t60 0t60 0t60 0m-220 15q30-12 60 0t60 0t60 0"/>',
 suzhou:'<path d="M20 175h280M55 175v-43h75v43M40 132q50-4 53-30 3 26 52 30H40ZM70 103h46M80 90h27M93 70v33M65 149h18v26m17-26h18v26M190 175V90h52v85M177 90h78M184 74h65M190 58h52M197 42h39M216 18v24M202 110h28m-28 20h28m-28 20h28M30 194q40-15 80 0t80 0t80 0"/>',
 hangzhou:'<path d="M5 143 73 60l67 83M90 143l66-109 71 109m-41 0 50-65 75 65M20 165q40-16 80 0t80 0t80 0M35 187q40-16 80 0t80 0t80 0M260 135V60m-17 26 17-28 19 28m-36 20 17-28 19 28m-36 20 17-28 19 28M141 88l15-26 17 26"/>'
 };
 return `<svg class="city-art" viewBox="0 0 320 220" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="258" cy="36" r="18" opacity=".35"/>${designs[id]}</svg>`;
}
