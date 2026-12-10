/* 프로필 아바타 · 책 표지 생성기 — Glass UI 캔버스(07)와 같은 규칙.
   외부 이미지 없이 이름(첫 글자)과 책 제목으로 결정적으로 그린다. */
/* eslint-disable */
// @ts-nocheck
export function avatarSrc(name: string): string {
  var ch = (name || "?").trim()[0] || "?";
  if(!/^[가-힣]$/.test(ch)) ch = String.fromCharCode(0xAC00 + ((ch.charCodeAt(0) * 97) % 11172));
  if(!ch||!/^[가-힣]$/.test(ch))return '';
  var code=ch.charCodeAt(0);
  var BG=['#DCD2FA','#F3E9DC','#E6DDFB','#FBF0E4','#D6CCF2','#EFE5F7','#E9E1FA','#F5EEE6'];
  var SKIN=['#F7D7BE','#EFC4A2','#E2AE88','#F3CDB0','#D79F7A'];
  var HAIR=['#2B2233','#4A3328','#6B4430','#1B1630','#8B5E3C','#3A2A4A'];
  var CLOTH=['#7954D8','#32224F','#17151B','#9C80E8','#DCD2FA','#FBF8F3'];
  var h=function(n){return (code*2654435761>>>n)%997;};
  var bg=BG[h(1)%BG.length],sk=SKIN[h(3)%SKIN.length],hr=HAIR[h(5)%HAIR.length],cl=CLOTH[h(7)%CLOTH.length],style=h(9)%4;
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="'+bg+'"/>';
  if(ch==='느'){ // cat profile
    s+='<path d="M14 58c0-14 8-24 18-24s18 10 18 24z" fill="#F2B880"/><path d="M17 26l4-14 9 9zM47 26l-4-14-9 9z" fill="#E59A5B"/><ellipse cx="32" cy="32" rx="17" ry="15" fill="#F2B880"/><path d="M24 24c2 3 2 6 0 8M32 21v6M40 24c-2 3-2 6 0 8" stroke="#D9843F" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="25.5" cy="33" r="2.4" fill="#2B2233"/><circle cx="38.5" cy="33" r="2.4" fill="#2B2233"/><path d="M30 38h4l-2 2.4z" fill="#C2665A"/><path d="M32 40.4c-1 2-3 2.4-4.5 1.6M32 40.4c1 2 3 2.4 4.5 1.6" stroke="#8A5040" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M14 36l8 1M14 41l8-1M50 36l-8 1M50 41l-8-1" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/></svg>';
    return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
  }
  if(style===1)s+='<path d="M16 36c-2-14 6-22 16-22s18 8 16 22l-2 16H18z" fill="'+hr+'"/>';
  s+='<path d="M10 64c2-12 11-18 22-18s20 6 22 18z" fill="'+cl+'"/>';
  s+='<rect x="27" y="38" width="10" height="9" rx="4" fill="'+sk+'"/>';
  s+='<ellipse cx="32" cy="29" rx="12" ry="13.5" fill="'+sk+'"/>';
  if(style===0)s+='<path d="M19 28c0-9 6-14 13-14s13 5 13 14c-3-4-8-6-13-6s-10 2-13 6z" fill="'+hr+'"/>';
  if(style===1)s+='<path d="M19 27c1-8 6-12 13-12s12 4 13 12c-4-5-9-6-13-2-4-4-9-3-13 2z" fill="'+hr+'"/>';
  if(style===2)s+='<circle cx="32" cy="12" r="6" fill="'+hr+'"/><path d="M19 28c0-9 6-14 13-14s13 5 13 14c-2-6-7-9-13-9s-11 3-13 9z" fill="'+hr+'"/>';
  if(style===3)s+='<path d="M19 30c-1-10 5-16 13-16s14 6 13 16c-2-3-4-5-6-5l-1-3c-5 3-12 4-17 3-1 2-2 3-2 5z" fill="'+hr+'"/><circle cx="44" cy="40" r="0"/>';
  s+='<ellipse cx="27" cy="30.5" rx="1.6" ry="2" fill="#2B2233"/><ellipse cx="37" cy="30.5" rx="1.6" ry="2" fill="#2B2233"/>';
  s+='<path d="M28.5 36.5c2 1.8 5 1.8 7 0" stroke="#A35D4E" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  s+='<ellipse cx="23.5" cy="34.5" rx="2.4" ry="1.4" fill="#FF8A5B" opacity=".22"/><ellipse cx="40.5" cy="34.5" rx="2.4" ry="1.4" fill="#FF8A5B" opacity=".22"/>';
  if(h(11)%3===0)s+='<rect x="22" y="27" width="8.5" height="7" rx="3" fill="none" stroke="#2B2233" stroke-width="1.3"/><rect x="33.5" y="27" width="8.5" height="7" rx="3" fill="none" stroke="#2B2233" stroke-width="1.3"/><path d="M30.5 30h3" stroke="#2B2233" stroke-width="1.3"/>';
  s+='</svg>';
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
}

export function coverSrc(t: string, authorHint?: string): string {
  var B={
   '운수 좋은 날':['현진건','#2E3A55','#F2C14E','rain'],
   '소년이 온다':['한강','#EEE8DF','#3E5C76','candle'],
   '동백꽃':['김유정','#F6EEE3','#C8323C','camellia'],
   '메밀꽃 필 무렵':['이효석','#1E2747','#F4F1E6','buckwheat'],
   '날개':['이상','#1C1B20','#E9E6E0','wing'],
   '데미안':['헤르만 헤세','#23463A','#E8C873','bird'],
   '봄봄':['김유정','#E9F0D8','#5E8C3A','spring'],
   '감자':['김동인','#5A4030','#E3C48C','potato']
  };
  var b=B[t];
  if(!b){ var h=0; for(var i0=0;i0<t.length;i0++) h=(h*31+t.charCodeAt(i0))>>>0; var P=[['#2E3A55','#F2C14E','rain'],['#F6EEE3','#7954D8','camellia'],['#1E2747','#F4F1E6','buckwheat'],['#1C1B20','#E9E6E0','wing'],['#23463A','#E8C873','bird'],['#E9F0D8','#5E8C3A','spring'],['#32224F','#DCD2FA','buckwheat']][h%7]; b=[authorHint||'',P[0],P[1],P[2]]; }
  var au=b[0],bg=b[1],ac=b[2],m=b[3],dark=['#2E3A55','#1E2747','#1C1B20','#23463A','#5A4030','#32224F'].indexOf(bg)>=0;
  var ink=dark?'#F6F1E7':'#2A2622', sub=dark?'rgba(246,241,231,.7)':'rgba(42,38,34,.6)';
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180"><defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".06" stop-color="#fff" stop-opacity=".18"/><stop offset=".1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="120" height="180" fill="'+bg+'"/>';
  if(m==='rain'){for(var i=0;i<26;i++){var x=(i*37)%120,y=(i*53)%110;s+='<path d="M'+x+' '+y+'l-4 12" stroke="#9FB3D1" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>';}
    s+='<circle cx="62" cy="118" r="22" fill="none" stroke="'+ac+'" stroke-width="2.4"/><circle cx="62" cy="118" r="3" fill="'+ac+'"/>';for(var k=0;k<8;k++){var a=k*Math.PI/4;s+='<path d="M62 118L'+(62+22*Math.cos(a)).toFixed(1)+' '+(118+22*Math.sin(a)).toFixed(1)+'" stroke="'+ac+'" stroke-width="1.2"/>';}
    s+='<path d="M40 100h44l6-16" stroke="'+ac+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';}
  if(m==='candle'){s+='<rect x="54" y="92" width="12" height="44" rx="2" fill="#FBF8F3" stroke="'+ac+'" stroke-opacity=".3"/><path d="M60 92v-6" stroke="#3a3a3a" stroke-width="1"/><path d="M60 70c6 7 6 13 0 16-6-3-6-9 0-16z" fill="#F2B34C"/><circle cx="60" cy="80" r="16" fill="#F2B34C" opacity=".18"/><path d="M30 140h60" stroke="'+ac+'" stroke-opacity=".4"/>';}
  if(m==='camellia'){for(var p=0;p<6;p++){var a2=p*Math.PI/3;s+='<ellipse cx="'+(60+13*Math.cos(a2)).toFixed(1)+'" cy="'+(112+13*Math.sin(a2)).toFixed(1)+'" rx="14" ry="11" transform="rotate('+(p*60)+' '+(60+13*Math.cos(a2)).toFixed(1)+' '+(112+13*Math.sin(a2)).toFixed(1)+')" fill="'+ac+'" opacity=".92"/>';}
    s+='<circle cx="60" cy="112" r="7" fill="#F4C542"/><path d="M78 128c12 4 18 12 20 20" stroke="#3F6B3A" stroke-width="2" fill="none"/><ellipse cx="92" cy="138" rx="9" ry="4.5" transform="rotate(40 92 138)" fill="#3F6B3A"/>';}
  if(m==='buckwheat'){s+='<circle cx="88" cy="76" r="13" fill="#F4F1E6" opacity=".95"/>';for(var j=0;j<70;j++){var x2=(j*29)%118+1,y2=110+((j*17)%60);s+='<circle cx="'+x2+'" cy="'+y2+'" r="'+(1+(j%3)*0.5)+'" fill="#fff" opacity="'+(0.55+(j%4)*0.1)+'"/>';}
    s+='<path d="M0 112c30-8 70-8 120 0" stroke="#fff" stroke-opacity=".25" fill="none"/>';}
  if(m==='wing'){s+='<path d="M36 140c10-34 34-58 62-66-12 10-18 20-20 30 6-4 12-6 18-6-10 8-16 16-18 26 4-2 8-3 12-3-14 10-30 16-54 19z" fill="'+ac+'" opacity=".92"/><path d="M36 140c18-20 34-34 52-46" stroke="'+bg+'" stroke-width="1.2" fill="none"/>';}
  if(m==='spring'){s+='<path d="M0 150c30-22 80-22 120-6v36H0z" fill="'+ac+'" opacity=".85"/><path d="M0 162c40-14 80-14 120 0v18H0z" fill="#3F6B2A"/>';for(var q=0;q<7;q++){s+='<circle cx="'+(18+q*15)+'" cy="'+(128-(q%2)*8)+'" r="4" fill="#F4C542"/><path d="M'+(18+q*15)+' '+(132-(q%2)*8)+'v14" stroke="#5E8C3A" stroke-width="1.4"/>';}s+='<circle cx="92" cy="80" r="10" fill="#F4C542" opacity=".8"/>';}
  if(m==='potato'){s+='<ellipse cx="60" cy="122" rx="30" ry="21" fill="'+ac+'"/><ellipse cx="60" cy="122" rx="30" ry="21" fill="none" stroke="#3A281C" stroke-opacity=".3"/><circle cx="50" cy="116" r="1.8" fill="#8A6A44"/><circle cx="68" cy="126" r="1.8" fill="#8A6A44"/><circle cx="62" cy="112" r="1.4" fill="#8A6A44"/><path d="M60 101c-4-10 2-18 10-20" stroke="#6E9A4A" stroke-width="2" fill="none"/>';}
  if(m==='bird'){s+='<ellipse cx="60" cy="122" rx="18" ry="24" fill="none" stroke="'+ac+'" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M42 112c10-14 26-16 36-8 8-10 20-12 28-8-10 2-16 8-20 16 6 0 10 2 12 6-10-2-20 0-28 8-6-10-16-14-28-14z" fill="'+ac+'"/>';}
  s+='<text x="12" y="'+(m==='candle'||m==='camellia'||m==='potato'?30:34)+'" font-family="Gowun Batang,Nanum Myeongjo,serif" font-weight="700" font-size="'+(t.length>5?14:17)+'" fill="'+ink+'">'+t+'</text>';
  s+='<text x="12" y="'+(m==='candle'||m==='camellia'||m==='potato'?46:50)+'" font-family="Pretendard,sans-serif" font-size="8.5" fill="'+sub+'">'+au+'</text>';
  s+='<text x="12" y="170" font-family="Pretendard,sans-serif" font-size="6.5" letter-spacing="1.2" fill="'+sub+'">HORONG CLASSICS</text>';
  s+='<rect width="120" height="180" fill="url(#sh)"/></svg>';
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
}
