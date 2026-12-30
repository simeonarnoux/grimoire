'use strict';
const paths={
book:'M12 6C8 3 5 3 2 3v16c4 0 7 0 10 2 3-2 6-2 10-2V3c-3 0-6 0-10 3Z M12 6v15 M5 8l4 1 M5 12l4 1',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
swords:'m3 3 4 1 11 11-3 3L4 7 3 3Zm11 16 5-5m-2 3 4 4M14.4 8.5 19 4l3-1-1 4-4.5 4.5M9 14l-4 4M7.5 12.5 3 17m2-2 4 4M6.5 17.5 3 21',
bag:'M9 5V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1M4 20V11a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v9q0 2-2 2H6q-2 0-2-2ZM8 10h8m-9 12v-6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6m-3-8v2',
scroll:'M8 3h10q4 0 4 5h-4V6q0-3-2-3M5 18V6q0-3 3-3M2 17h12v1a3 3 0 0 0 6 0V8M2 17q0 4 4 4h11m-8-13h5m-5 4h6',
gear:'m9 4 1-2h4l1 2 2 1 2-.3 2 3.5-1.6 1.7v4.2l1.6 1.7-2 3.5-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.5 1.6-1.7V9.9L3 8.2l2-3.5L7 5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l3 2',
moon:'M20.7 14.5A9 9 0 0 1 9.5 3.3 9 9 0 1 0 20.7 14.5ZM16 3v6m-3-3h6m1 3v3m-1.5-1.5h3',
tent:'m9 3 11 18H4L15 3M2 21h20m-14 0 4-7 4 7',
spark:'M10 3C11 10 12 11 18 12 12 13 11 14 10 21 9 14 8 13 2 12 8 11 9 10 10 3ZM18 2v6m-3-3h6m-2 11v5m-2.5-2.5h5',
star:'m12 2 2.8 6.7 7.2.6-5.5 4.8 1.7 7-6.2-3.7-6.2 3.7 1.7-7L2 9.3l7.2-.6Z',
edit:'m16 4 1-1q1.5-1.5 3 0l1 1q1.5 1.5 0 3L7 21l-5 1 1-5L16 4Zm-2 2 4 4',
heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',
shield:'M12 2c3 2 6 3 9 3v6c0 6-5 9-9 11-4-2-9-5-9-11V5c3 0 6-1 9-3Zm0 4c2 1 4 2 5.5 2v3c0 3.5-2 5-5.5 7.4Z',
zap:'M14 2 3.5 14h7L9 22l11.5-12h-8Z',
boot:'M7 3l9 1-2 8 3 3 4 1q2 1 1 4H11l-3-2v2H3v-6l3-3ZM6 10l9 1M9 13l4 2M2 7h2M1 4h2',
crest:'M12 2l8.5 5v10L12 22 3.5 17V7ZM12 6l1.4 4.6L18 12l-4.6 1.4L12 18l-1.4-4.6L6 12l4.6-1.4Z',
cube:'M12 2 22 12 12 22 2 12ZM2 12h20M12 2 7 12l5 10 5-10Z',
die:'M12 2 22 8v9l-10 5-10-5V8ZM2 8l10 5 10-5M12 13v9m-4-10-1 4m9-4 1 4M12 7v.1',
coins:'M15 6c0 4-13 4-13 0s13-4 13 0ZM2 6v9q0 3 7 3M2 11q0 3 7 3M15 6v3m7 6a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM16 12v6',
gem:'M6 3h12l4 6-10 12L2 9ZM2 9h20M12 3 8 9l4 12 4-12Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
eye:'M2 12Q12-4 22 12 12 28 2 12Zm13.5 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 12h3m14 0h3M12 2v3m0 14v3',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M5 5l14 14m0-14L5 19',check:'m4 12 5 5L20 6',
level:'m4 13 8-7 8 7M4 19l8-7 8 7',more:'M6 9l6 6 6-6',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',pin:'M12 22Q4 14 4 10a8 8 0 0 1 16 0q0 4-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
flag:'M5 22V3q4-3 8 0t8 0v11q-4 3-8 0t-8 0',
feather:'M3 21 16 8m-9 9v-6l8-8q6-3 7 4l-1 3-4 4h-4l1 1-3 3H7Z',
sliders:'M2 6h3m5 0h12M2 18h11m5 0h4M10 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
flame:'M11 2q2 6-2 9l-2-4Q-4 21 12 22q15-1 6-16l-1 5Q17 5 11 2Z',
note:'M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h3'
};
function ic(i,size=21,css=''){return `<svg aria-hidden="true" class="i ${css}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]||paths.spark}"/></svg>`}
const brand=`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M24 39Q16 32 2 34V15l4 1M24 39q8-7 22-5V15l-4 1M24 39V24M24 36Q19 29 6 29V11Q14 11 19 17M24 36Q29 29 42 29V11Q34 11 29 17"/><path fill="currentColor" stroke="none" d="M24 1Q25 12 33 12Q25 13 24 23Q23 13 15 12Q23 12 24 1M24 40l2 2-2 3-2-3Z"/><path d="M10 18l5 2m-5 3 9 4m19-9-5 2m5 3-9 4"/></svg>`;
function art(index,spell=false){let n=spell?3:4;return `<span aria-hidden="true" class="art ${spell?'arc':''}" style="background-position:${index%n*100/(n-1)}% ${Math.floor(index/n)*100/(n-1)}%"></span>`}

