const $=id=>document.getElementById(id);
// Invitation mode: a non-empty ?to= value means personal; otherwise use the neutral public version.
const TEMPLATE_CONFIG=window.JALIN_TEMPLATE_CONFIG||{};
const TEMPLATE=window.JALIN_TEMPLATE_CONFIG||{};
const JALIN_LOGO='/jalin/assets/images/jalin-logo.png';
const escapeHTML=value=>String(value).replace(/[&<>\"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]));
const guestParam=new URLSearchParams(location.search).get('to');
const guest=(guestParam||'').trim();
const isPersonalInvitation=guest.length>0;
const displayGuest=isPersonalInvitation?guest:'Bapak/Ibu/Saudara/i';
const coupleTitle=[TEMPLATE.brideName||'Nama Mempelai Wanita',TEMPLATE.groomName||'Nama Mempelai Pria'].join(' & ');
document.title=coupleTitle+' — Undangan';
const coupleHeading=document.querySelector('.elegant-couple');if(coupleHeading)coupleHeading.innerHTML='<span class="bride-name">'+escapeHTML(TEMPLATE.brideName||'Nama Mempelai Wanita')+'</span><span class="couple-amp">&amp;</span><span class="groom-name">'+escapeHTML(TEMPLATE.groomName||'Nama Mempelai Pria')+'</span>';
const dateHeading=document.querySelector('.date-pill span');if(dateHeading&&TEMPLATE.eventDateShort)dateHeading.textContent=TEMPLATE.eventDateShort;
const ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.content=coupleTitle+' — The Wedding';
const twTitle=document.querySelector('meta[name="twitter:title"]');if(twTitle)twTitle.content=coupleTitle+' — The Wedding';
const greetingLabel=$('guestGreetingLabel');
if(greetingLabel) greetingLabel.textContent=isPersonalInvitation?'TERUNTUK':'KEPADA YTH.';
$('startGuest').textContent=displayGuest;

if(!TEMPLATE_CONFIG.musicUrl){const musicButton=$('musicBtn');if(musicButton)musicButton.style.display='none';}
function fillTemplate(value){return String(value||'').replace(/\{\{([A-Za-z0-9_]+)\}\}/g,(_,key)=>escapeHTML(TEMPLATE_CONFIG[key]??''));}
let audioCtx=null,musicOn=true,currentTrack=1,lampOn=true,started=false,commentIndex=0,commentTimer=null;
function unlockAudio(){if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}
const sfxAudio={
  chair:document.getElementById('sfxChair'),
  lamp:document.getElementById('sfxLamp'),
  object:document.getElementById('sfxObject'),
  start:document.getElementById('sfxStart'),
  popup:document.getElementById('sfxPopup')
};
function sfx(type='object'){unlockAudio();const a=sfxAudio[type];if(!a)return;try{a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
window.addEventListener('pointerdown',unlockAudio,{once:true,passive:true});
if(!TEMPLATE.musicUrl){const musicControl=$('musicBtn');if(musicControl)musicControl.hidden=true;}

/* Ambient butterflies + slow natural roaming fireflies */
function initAmbient(){
  document.querySelectorAll('.ambient-layer').forEach((layer,idx)=>{
    if(layer.dataset.ready)return;
    layer.dataset.ready='1';

    const roam=(el,points,duration,delay)=>{
      el.animate(points.map(p=>({left:p[0]+'%',top:p[1]+'%',transform:p[2]||'translate3d(0,0,0)'})),{
        duration,delay,easing:'ease-in-out',iterations:Infinity,direction:'alternate'
      });
    };

    // Exactly 3 fireflies: small, visible, and very slow.
    const fireflyPaths=[
      [[12,72],[22,55],[39,63],[53,42],[70,55],[84,38],[68,21],[45,31],[26,18]],
      [[78,78],[67,61],[52,70],[35,51],[20,62],[15,39],[34,25],[58,18],[81,31]],
      [[47,84],[58,70],[73,76],[87,61],[76,46],[61,54],[48,39],[31,48],[18,34]]
    ];
    fireflyPaths.forEach((path,i)=>{
      const f=document.createElement('span');
      f.className='firefly';
      layer.appendChild(f);
      const points=path.map(([x,y],n)=>[x,y,`scale(${n%3===0?.78:1})`]);
      roam(f,points,56000+i*9000,-i*9000-idx*2500);
    });

    // Exactly 2 butterflies: modest size, very slow, exploring the full screen.
    const butterflyPaths=[
      [[5,78],[16,63],[31,70],[48,52],[69,64],[88,48],[77,27],[56,18],[35,31],[17,17]],
      [[90,76],[79,60],[63,69],[45,56],[26,65],[10,47],[22,29],[43,20],[66,30],[82,14]]
    ];
    butterflyPaths.forEach((path,i)=>{
      const b=document.createElement('span');
      b.className='butterfly';
      b.textContent='🦋';
      layer.appendChild(b);
      const points=path.map(([x,y],n)=>[x,y,`rotate(${n%2?-6:6}deg) scale(${n%3===0?.9:1})`]);
      roam(b,points,72000+i*11000,-i*17000-idx*4000);
    });
  });
}
initAmbient();

/* loading — wait for the artwork, but never leave the guest stuck on this screen */
const loadingStage=$('loadingStage');
const loadingImages=[...loadingStage.querySelectorAll('img')];
const loadingProgress=$('loadingProgress');
const loadingLabel=$('loadingLabel');
let loadingDone=false;
function finishLoading(){
  if(loadingDone)return;
  loadingDone=true;
  loadingProgress.style.width='100%';
  loadingLabel.textContent='LOADING 100%';
  setTimeout(()=>{
    loadingStage.classList.add('loading-stage-open');
    setTimeout(()=>{
      $('loading').classList.add('hidden');
      $('start').classList.remove('hidden');
    },950);
  },180);
}
loadingImages.forEach(img=>{
  img.addEventListener('error',()=>{img.style.visibility='hidden';},{once:true});
});
let progress=0;
const progressTimer=setInterval(()=>{
  progress=Math.min(progress+8,92);
  loadingProgress.style.width=progress+'%';
  loadingLabel.textContent='LOADING '+progress+'%';
  if(progress>=92)clearInterval(progressTimer);
},160);
const artworkReady=Promise.all(loadingImages.map(img=>new Promise(resolve=>{
  if(img.complete){resolve();return;}
  img.addEventListener('load',resolve,{once:true});
  img.addEventListener('error',resolve,{once:true});
})));
Promise.race([artworkReady,new Promise(resolve=>setTimeout(resolve,2600))]).then(()=>{
  clearInterval(progressTimer);
  finishLoading();
});
$('startBtn').onclick=()=>{unlockAudio();sfx('start');$('start').classList.add('hidden');$('tutorial').classList.remove('hidden')};
$('continueBtn').onclick=()=>{unlockAudio();sfx('start');$('tutorial').classList.add('hidden');$('scene').classList.remove('hidden');startExperience()};
/* music */
const m1=$('m1'),m2=$('m2');
function updateMusicIcon(){$('musicIcon').src=musicOn?'assets/MUSIC.png':'assets/MUTE.png'}
function startMusic(){if(!TEMPLATE_CONFIG.musicUrl){musicOn=false;updateMusicIcon();return}m1.src=TEMPLATE_CONFIG.musicUrl;musicOn=true;currentTrack=1;m1.volume=.78;m1.play().catch(()=>{});updateMusicIcon()}
$('musicBtn').onclick=()=>{unlockAudio();const a=currentTrack===1?m1:m2;if(musicOn){a.pause();musicOn=false}else{musicOn=true;a.play().catch(()=>{});}updateMusicIcon()};
let musicWasPlaying=false;function duckMusic(){musicWasPlaying=musicOn && (!m1.paused || !m2.paused);m1.pause();m2.pause()}function restoreMusic(){if(musicOn && musicWasPlaying){const a=currentTrack===1?m1:m2;a.play().catch(()=>{})}else{m1.pause();m2.pause()};m1.volume=musicOn?.78:0;m2.volume=musicOn?.78:0}
/* lamp controls all interactive glow */
function toggleLamp(){lampOn=!lampOn;$('lampImg').src=lampOn?'assets/LAMPU DEKOR UTAMA.png':'assets/LAMPU DEKOR MATI.png';$('lampGlow').classList.toggle('lamp-off',!lampOn);$('objectLayers').classList.toggle('glow-off',!lampOn);sfx('lamp')}
$('lampHit').onclick=toggleLamp;$('lampHit').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleLamp()}};
/* objects: people BELOW love story */
const objects=[
 ['couple','YHOLA & ARDAN OBJEK INTERAKTIF.png','YHOLA & ARDAN glow.png',[642,341,870,763]],
 ['people','KARAKTER ORANG OBJEK INTERAKTIF.png','KARAKTER ORANG glow.png',[354,520,673,807]],
 ['story','LOVE STORY OBJEK INTERAKTIF.png','love story glow.png',[185,740,395,990]],
 ['gallery','GALLERY OBJEK INTERAKTIF.png','GALLERY glow.png',[155,310,315,405]],
 ['rsvp','RSVP UTK OBJEK INTERAKTIF.png','rsvp glow.png',[700,930,1045,1150]],
 ['date','DATE & VENUE OBJEK INTERAKTIF.png','date venue glow.png',[795,1205,1080,1495]],
 ['gift','GIFT OBJEK INTERAKTIF.png','gift glow.png',[750,1490,1045,1890]],
 ['chair','KURSI BERGERAK.png',null,[300,1100,825,1785]]
];
const pct=(v,total)=>v/total*100;
function addLayer(id,file,glow){if(glow){const g=document.createElement('img');g.className='scene-layer scene-glow';g.src='assets/'+glow;g.dataset.id='glow-'+id;g.style.setProperty('--dur',(5.1+(id.length%3)*.55)+'s');g.style.setProperty('--delay',((id.length%4)*-.6)+'s');$('objectLayers').appendChild(g)}const im=document.createElement('img');im.className='scene-layer scene-object';im.src='assets/'+file;im.dataset.id=id;im.style.setProperty('--dur',(4.6+(id.length%4)*.65)+'s');im.style.setProperty('--delay',((id.length%5)*-.7)+'s');$('objectLayers').appendChild(im)}
function addHot(id,rect){const [x1,y1,x2,y2]=rect,h=document.createElement('button');h.className='hot';h.setAttribute('aria-label',id);h.style.left=pct(x1,1080)+'%';h.style.top=pct(y1,1920)+'%';h.style.width=pct(x2-x1,1080)+'%';h.style.height=pct(y2-y1,1920)+'%';h.onclick=()=>{unlockAudio();if(id==='chair'){sfx('chair')}else{sfx('object')}h.blur();setTimeout(()=>openPopup(id),170)};h.onfocus=()=>h.blur();$('hotspots').appendChild(h)}
objects.forEach(([id,file,glow,rect])=>{addLayer(id,file,glow);addHot(id,rect)});
/* chair */
function chairJolt(){const chair=document.querySelector('[data-id="chair"]');if(!chair)return;chair.animate([{transform:'translateY(0)'},{transform:'translateY(-6px) scale(1.008)'},{transform:'translateY(1px) scale(.997)'},{transform:'translateY(0)'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})}
function scheduleChair(){setTimeout(()=>{if(!document.hidden){chairJolt();sfx('chair')}scheduleChair()},8000+Math.random()*5000)}
/* popup */
const popupData={
 couple:{art:'YHOLA & ARDAN UTK POP UP.png',body:`<p class="couple-intro">Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.</p><div class="person-block bride-block"><span class="person-role">Mempelai Wanita</span><b>{{brideName}}</b><span class="person-parent-label">Putri dari</span><strong>{{brideParents}}</strong></div><div class="couple-separator" aria-label="dan">&amp;</div><div class="person-block groom-block"><span class="person-role">Mempelai Pria</span><b>{{groomName}}</b><span class="person-parent-label">Putra dari</span><strong>{{groomParents}}</strong></div><div class="instagram-row" id="coupleInstagram" hidden><a class="ig-link bride-instagram" target="_blank" rel="noopener"><span>{{brideShortName}}</span><span class="ig-icon">◎</span></a><a class="ig-link groom-instagram" target="_blank" rel="noopener"><span>{{groomShortName}}</span><span class="ig-icon">◎</span></a></div>`},
 people:{body:`<p class="center"><b>Pesan dari Kami</b></p><p class="center">Semoga hari bahagia ini menjadi awal perjalanan yang penuh cinta dan kebaikan.</p>`},
 story:{art:'LOVE STORY UTK POP UP.png',body:`<img class="hero-photo" src="gallery/Love Story Sedang.jpeg" alt="Cerita Kami"><p>Berawal dari sebuah pertemuan sederhana, dua cerita perlahan tumbuh menjadi satu perjalanan.</p><p>Seiring waktu, kami memilih untuk melangkah bersama dan saling menguatkan.</p><p>Kami adalah dua pribadi dengan karakter yang cukup berbeda. Mempelai wanita memiliki karakter yang unik, sementara mempelai pria melengkapinya dengan caranya sendiri. Namun, justru dari perbedaan itulah kami belajar untuk saling memahami, melengkapi, dan menikmati setiap perjalanan bersama.</p><p>Dalam perjalanan ini, kami belajar untuk saling memahami, melengkapi, dan menjaga. Ada banyak cerita, tawa, perbedaan, dan momen sederhana yang akhirnya menjadi bagian dari perjalanan kami.</p><p>Kini, kami berharap cerita ini tidak berhenti sampai di sini. Semoga romansa yang telah kami bangun terus membara, dipenuhi canda tawa, kasih sayang, dan kebahagiaan dalam setiap langkah yang akan kami jalani bersama.</p>`},
 date:{art:'DATE & VENUE UTK POP UP.png',body:`<div class="date-venue-body"><img class="map-photo" src="gallery/venue.jpg" alt="Lokasi acara"><div class="date-venue-date">{{eventDate}}</div><div class="date-venue-divider">✦</div><div class="date-venue-times"><div><span>Akad</span><b>{{akadTime}}</b></div><div><span>Resepsi</span><b>{{receptionTime}}</b></div></div><div class="date-venue-divider">✦</div><div class="date-venue-venue"><strong>{{venueName}}</strong><span>{{venueAddress}}</span></div><div class="date-venue-dress"><strong>Dress Code</strong><span>“Pakaian Ternyaman, Versi Terbaikmu”</span></div><button class="maps-image" id="mapsBtn"><img src="assets/BUKA MAPS.png" alt="Buka Maps"></button></div>`},
 gallery:{art:'GALLERY UTK POP UP.png',body:`<div class="gallery"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"><img src="gallery/placeholder.svg" alt="Foto pasangan"></div>`},
 gift:{art:'GIFT UTK POP UP.png',body:`<p>Kehadiran dan doa restumu sudah menjadi hadiah yang sangat berarti bagi kami. Jika berkenan memberikan tanda kasih, berikut rekening yang dapat digunakan:</p><div class="accounts"><div class="account"><span class="bank">BRI</span><span><span class="num">{{bankAccount1}}</span><br>a/n {{brideName}}</span><button class="copy-btn" data-copy="{{bankAccount1}}">COPY</button></div><div class="account"><span class="bank">MANDIRI</span><span><span class="num">{{bankAccount2}}</span><br>a/n {{brideName}}</span><button class="copy-btn" data-copy="{{bankAccount2}}">COPY</button></div><div class="account"><span class="bank">BCA</span><span><span class="num">{{bankAccount3}}</span><br>a/n {{groomName}}</span><button class="copy-btn" data-copy="{{bankAccount3}}">COPY</button></div></div><div class="address"><b>Kirim hadiah</b><br>{{giftAddress}}</div>`},
 rsvp:{art:'RSVP UTK POP UP.png',body:`<div class="form"><input id="rsvpName" placeholder="Nama"><div class="choices"><button id="attYes">Hadir</button><button id="attNo">Tidak Hadir</button></div><div id="count"><input id="guestCount" type="number" min="1" max="10" placeholder="Jumlah tamu"></div><textarea id="rsvpMsg" rows="3" placeholder="Ucapan (opsional)"></textarea><button class="pill" id="rsvpSend">Kirim RSVP</button></div>`},
 chair:{body:`<p><b>Hai! 🤍</b></p><p>Terima kasih ya sudah jadi salah satu orang baik yang kami kenal.</p><p>Senang pernah dipertemukan dan berbagi cerita denganmu.</p><p>Sampai ketemu di hari bahagia kami!</p>`}
};
Object.keys(popupData).forEach(key=>{const item=popupData[key];if(item&&item.body)item.body=item.body.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g,(_,name)=>escapeHTML(TEMPLATE_CONFIG[name]??''));});
function arrangeGalleryByOrientation(){const g=document.querySelector('.gallery');if(!g||g.dataset.arranged==='1')return;const imgs=[...g.querySelectorAll(':scope > img')];const build=()=>{if(!imgs.every(im=>im.complete))return;const portraits=imgs.filter(im=>im.naturalWidth>0&&im.naturalHeight>=im.naturalWidth);const landscapes=imgs.filter(im=>im.naturalWidth>0&&im.naturalHeight<im.naturalWidth);const unknown=imgs.filter(im=>im.naturalWidth===0);const groups=[portraits,landscapes,unknown];g.replaceChildren();for(const group of groups){for(let i=0;i<group.length;i+=2){const row=document.createElement('div');row.className='gallery-row';group.slice(i,i+2).forEach(im=>{const cell=document.createElement('div');cell.className='gallery-item';cell.appendChild(im);row.appendChild(cell)});g.appendChild(row)}}g.dataset.arranged='1'};imgs.forEach(im=>{if(!im.complete)im.addEventListener('load',build,{once:true}),im.addEventListener('error',build,{once:true})});build()}
function openPopup(id){const d=popupData[id];if(!d)return;const pc=$('popupContent');pc.className='popup-content '+(id==='couple'?'couple-popup':'');pc.innerHTML=(d.art?`<img class="popup-art" src="assets/${d.art}" alt="">`:'')+fillTemplate(d.body);$('backdrop').classList.remove('hidden');$('backdrop').setAttribute('aria-hidden','false');if(id==='couple'){const social=$('coupleInstagram');const brideLink=TEMPLATE_CONFIG.brideInstagram||'';const groomLink=TEMPLATE_CONFIG.groomInstagram||'';social.hidden=!(brideLink||groomLink);const brideAnchor=pc.querySelector('.bride-instagram');const groomAnchor=pc.querySelector('.groom-instagram');if(brideLink){brideAnchor.href=brideLink;}else{brideAnchor.hidden=true;}if(groomLink){groomAnchor.href=groomLink;}else{groomAnchor.hidden=true;}}if(id==='gallery')arrangeGalleryByOrientation();if(id==='date')$('mapsBtn').onclick=()=>{if(TEMPLATE_CONFIG.mapsUrl)window.open(TEMPLATE_CONFIG.mapsUrl,'_blank');else alert('Tautan Google Maps belum diisi.');};if(id==='gift')document.querySelectorAll('.copy-btn').forEach(b=>b.onclick=()=>copyNumber(b));if(id==='rsvp')wireRsvp();if(id==='people'){const a=$('vnPlayer');duckMusic();a.onplay=duckMusic;a.onpause=restoreMusic;a.onended=restoreMusic}if(id==='chair'){chairJolt();sfx('chair');setTimeout(chairJolt,300)}}
function copyNumber(btn){const n=btn.dataset.copy,done=()=>{btn.textContent='✓';setTimeout(()=>btn.textContent='COPY',1500)};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(n).then(done).catch(()=>fallbackCopy(n,done));else fallbackCopy(n,done)}function fallbackCopy(n,done){const t=document.createElement('textarea');t.value=n;document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}finally{t.remove()}}
const RSVP_API_URL=TEMPLATE_CONFIG.rsvpEndpoint||''; // Diisi oleh sistem pesanan Jalin.
async function sendRsvpToSheet(payload){
  if(!RSVP_API_URL) throw new Error('Endpoint RSVP Jalin belum dikonfigurasi.');
  const body=new URLSearchParams(payload);
  await fetch(RSVP_API_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body});
}
function wireRsvp(){
  const y=$('attYes'),n=$('attNo'),c=$('count'),send=$('rsvpSend');
  y.onclick=()=>{y.classList.add('on');n.classList.remove('on');c.style.display='block'};
  n.onclick=()=>{n.classList.add('on');y.classList.remove('on');c.style.display='none'};
  send.onclick=async()=>{
    if(send.dataset.sending==='1')return;
    const name=$('rsvpName').value.trim();
    const msg=$('rsvpMsg').value.trim();
    if(!name){alert('Silakan isi nama terlebih dahulu.');return}
    if(!y.classList.contains('on')&&!n.classList.contains('on')){alert('Silakan pilih kehadiran terlebih dahulu.');return}
    const attendance=y.classList.contains('on')?'Hadir':'Tidak Hadir';
    const count=attendance==='Hadir'?Math.max(1,Math.min(10,parseInt($('guestCount').value||'1',10)||1)):0;
    send.dataset.sending='1';
    send.disabled=true;
    send.textContent='Mengirim...';
    try{
      await sendRsvpToSheet({name,attendance,guests:String(count),message:msg,guestParam:location.search||''});
      if(msg){comments.unshift([name,msg]);commentIndex=0;showComment(0)}
      alert('RSVP berhasil dikirim. Terima kasih! 🤍');
      closePopup();
    }catch(err){
      alert('RSVP belum berhasil dikirim. Silakan coba lagi.');
    }finally{
      send.dataset.sending='0';
      send.disabled=false;
      send.textContent='Kirim RSVP';
    }
  }
}

/* Jalin signature is added to every dynamically opened popup. */
const jalinPopupObserver=new MutationObserver(()=>{const pc=$('popupContent');if(!pc||!pc.childElementCount||pc.querySelector('.jalin-popup-brand'))return;const brand=document.createElement('a');brand.className='jalin-popup-brand';brand.href='https://jalinundangan.github.io/jalin/';brand.target='_blank';brand.rel='noopener';brand.innerHTML='<img src="'+JALIN_LOGO+'" alt="Logo Jalin"><span>Jalin Undangan</span>';pc.appendChild(brand)});
jalinPopupObserver.observe($('popupContent'),{childList:true});
function closePopup(){const a=$('vnPlayer');if(a){a.pause();restoreMusic()}$('backdrop').classList.add('hidden');$('backdrop').setAttribute('aria-hidden','true')}$('close').onclick=()=>{sfx('popup');closePopup()};$('backdrop').onclick=e=>{if(e.target===e.currentTarget)closePopup()};$('popupContent').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sfx('popup')});
/* info */
const mini={yh:'YHOLA & ARDAN UTK POP UP.png',story:'LOVE STORY UTK POP UP.png',date:'DATE & VENUE UTK POP UP.png',gallery:'GALLERY UTK POP UP.png',gift:'GIFT UTK POP UP.png',rsvp:'RSVP UTK POP UP.png'};function infoMini(file){return `<span class="info-mini"><img src="assets/${file}" alt=""></span>`}
$('infoBtn').onclick=()=>{sfx('popup');$('popupContent').className='popup-content info-popup';$('popupContent').innerHTML=`<h2>Yuk, jelajahi cerita kami!</h2><p>${isPersonalInvitation?`👋 Hai, <b>${escapeHTML(guest)}</b>!`:'🌿 Selamat datang di cerita kami!'}</p><p>Bingung mulai dari mana? Coba klik satu-satu objek di sekitar.</p><div class="info-list"><div class="info-row">${infoMini(mini.yh)}<div class="info-label"><b>YHOLA & ARDAN</b><span>Tentang kami</span></div></div><div class="info-row">${infoMini(mini.story)}<div class="info-label"><b>Cerita Kami</b><span>Cerita perjalanan kami</span></div></div><div class="info-row">${infoMini(mini.date)}<div class="info-label"><b>Date & Venue</b><span>Hari dan tempat perayaan</span></div></div><div class="info-row">${infoMini(mini.gallery)}<div class="info-label"><b>Gallery</b><span>Potret kecil cerita kami</span></div></div><div class="info-row">${infoMini(mini.gift)}<div class="info-label"><b>Gift</b><span>Tanda kasihmu</span></div></div><div class="info-row">${infoMini(mini.rsvp)}<div class="info-label"><b>RSVP</b><span>Konfirmasi kehadiran</span></div></div></div><div class="lamp-tip-info">💡 Jika ingin mematikan glow objek interaktif, coba matikan lampunya.</div><div class="info-credit"><p class="info-credit-title">Tertarik dengan konsep undangan ini?</p><p class="info-credit-text">Ingin membuat undangan digital yang interaktif dan personal seperti ini?</p><a class="creator-link" href="https://jalinundangan.github.io/jalin/" target="_blank" rel="noopener"><img src="/jalin/assets/images/jalin-logo.png" alt="Logo Jalin"><strong>Jalin Undangan</strong></a><div class="creator-or">atau</div><a class="whatsapp-link" href="https://wa.me/62881081180300" target="_blank" rel="noopener"><img src="assets/WHATSAPP.png" alt="WhatsApp"><span>WhatsApp 0881-0811-8030</span></a></div>`;$('backdrop').classList.remove('hidden');$('backdrop').setAttribute('aria-hidden','false')};
/* comments — loaded from Google Sheets via Apps Script JSONP */
const comments=[];
const RSVP_API_URL_FOR_GET=RSVP_API_URL;
let commentsLoaded=false;
function showComment(i){
  const b=$('commentBubble');
  if(!comments.length){b.classList.add('hidden');return}
  const item=comments[i%comments.length];
  b.innerHTML=`<b></b><span></span>`;
  b.querySelector('b').textContent=item[0];
  b.querySelector('span').textContent=item[1];
  b.classList.remove('hidden');
}
function hideComment(){ $('commentBubble').classList.add('hidden') }
function nextComment(){if(!comments.length)return;commentIndex=(commentIndex+1)%comments.length;showComment(commentIndex)}
function renderComments(list){
  comments.length=0;
  (Array.isArray(list)?list:[]).forEach(item=>{
    const name=String(item&&item.nama||'').trim();
    const msg=String(item&&item.ucapan||'').trim();
    if(name&&msg)comments.push([name,msg]);
  });
  commentsLoaded=true;
  commentIndex=0;
  if(comments.length)showComment(0);else hideComment();
}
function loadComments(){
  if(!RSVP_API_URL)return;
  const cb='__yhaUcapan_'+Date.now()+'_'+Math.random().toString(36).slice(2);
  const script=document.createElement('script');
  window[cb]=data=>{try{renderComments(data&&data.ok?data.ucapan:[])}finally{delete window[cb];script.remove()}};
  script.onerror=()=>{delete window[cb];script.remove();if(!comments.length)hideComment()};
  script.src=RSVP_API_URL_FOR_GET+'?action=ucapan&callback='+encodeURIComponent(cb);
  document.body.appendChild(script);
}
$('commentNext').onclick=()=>{sfx('object');nextComment()};
$('ucapanBtn').onclick=()=>{sfx('object');if($('commentBubble').classList.contains('hidden'))showComment(commentIndex);else hideComment()};
async function sendUcapanToSheet(name,message){
  if(!RSVP_API_URL)throw new Error('Endpoint RSVP Jalin belum dikonfigurasi.');
  const body=new URLSearchParams({type:'ucapan',name, message, guestParam:location.search||''});
  await fetch(RSVP_API_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body});
}
function openUcapanForm(){
  sfx('object');
  $('popupContent').innerHTML=`<p class="center"><b>Tulis Ucapan</b></p><div class="form"><input id="ucName" placeholder="Nama"><textarea id="ucMsg" rows="4" placeholder="Tulis ucapan untuk kedua mempelai"></textarea><button class="pill" id="ucSend">Kirim Ucapan</button></div>`;
  $('backdrop').classList.remove('hidden');$('backdrop').setAttribute('aria-hidden','false');
  $('ucSend').onclick=async()=>{
    const n=$('ucName').value.trim()||'Tamu';
    const m=$('ucMsg').value.trim();
    if(!m)return;
    const btn=$('ucSend');
    btn.disabled=true;btn.textContent='Mengirim...';
    try{
      await sendUcapanToSheet(n,m);
      comments.unshift([n,m]);commentIndex=0;
      closePopup();showComment(0);
      setTimeout(loadComments,800);
    }catch(err){
      alert('Ucapan belum berhasil dikirim. Silakan coba lagi.');
      btn.disabled=false;btn.textContent='Kirim Ucapan';
    }
  };
}
$('plusBtn').onclick=openUcapanForm;
function startExperience(){if(started)return;started=true;startMusic();scheduleChair();loadComments();commentTimer=setInterval(()=>{if(!$('commentBubble').classList.contains('hidden'))nextComment()},7000)}
