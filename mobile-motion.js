(()=>{'use strict';
const mq=matchMedia('(hover:none) and (pointer:coarse) and (prefers-reduced-motion:no-preference)');
if(!mq.matches)return;
const h=document.querySelector('.hero'), word=h?.querySelector('.hero-word'), machine=h?.querySelector('.hero-machine');
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('ws-photo-visible');observer.unobserve(e.target)}},{threshold:.15});document.querySelectorAll('.photo,.gallery-grid button').forEach(el=>observer.observe(el));}
if(!h||!word||!machine)return;
h.classList.add('ws-touch');
const letters=[...word.children];letters.forEach((l,i)=>l.style.setProperty('--ws-i',i));
const glow=document.createElement('div');glow.className='ws-touch-light';glow.setAttribute('aria-hidden','true');h.append(glow);
let active=false, frame=0, point=null, tiltX=0,tiltY=0, visible=true;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function render(){frame=0;if(!visible||document.hidden||!mq.matches)return;const r=h.getBoundingClientRect();if(!r.width||!r.height)return;const x=point?clamp((point.x-r.left)/r.width-.5,-.5,.5):tiltX;const y=point?clamp((point.y-r.top)/r.height-.5,-.5,.5):tiltY;const scroll=clamp(-r.top*.055,0,24);
word.style.setProperty('--wx',(-x*25)+'px');word.style.setProperty('--wy',(-y*16)+'px');
machine.style.setProperty('--machine-x',(x*18)+'px');machine.style.setProperty('--machine-y',(y*12+scroll)+'px');h.style.setProperty('--ws-bg-x',(-x*10)+'px');h.style.setProperty('--ws-bg-y',(scroll*.6-y*8)+'px');
if(point){h.style.setProperty('--ws-x',(point.x-r.left)+'px');h.style.setProperty('--ws-y',(point.y-r.top)+'px');}
for(const l of letters){const b=l.getBoundingClientRect();const a=point?Math.max(0,1-Math.hypot(point.x-b.left-b.width/2,point.y-b.top-b.height/2)/180):0;l.style.setProperty('--lift',(-a*12)+'px');l.style.setProperty('--tilt',(a*7)+'deg');l.style.setProperty('--shine',1+a*.65);}
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function end(){active=false;point=null;h.classList.remove('ws-active');schedule()}
h.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('a,button,input'))return;active=true;point={x:e.clientX,y:e.clientY};h.classList.add('ws-active');const r=h.getBoundingClientRect(),p=document.createElement('span');p.className='ws-ripple';p.setAttribute('aria-hidden','true');p.style.left=(e.clientX-r.left)+'px';p.style.top=(e.clientY-r.top)+'px';h.append(p);setTimeout(()=>p.remove(),750);schedule()},{passive:true});
h.addEventListener('pointermove',e=>{if(active&&e.isPrimary&&e.pointerType==='touch'){point={x:e.clientX,y:e.clientY};schedule()}},{passive:true});
window.addEventListener('pointerup',end,{passive:true});window.addEventListener('pointercancel',end,{passive:true});window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
if('IntersectionObserver' in window){new IntersectionObserver(([e])=>{visible=e.isIntersecting;h.classList.toggle('ws-paused',!visible||document.hidden);if(visible)schedule()}).observe(h)}
document.addEventListener('visibilitychange',()=>{h.classList.toggle('ws-paused',document.hidden||!visible);if(!document.hidden)schedule()});
function orient(e){if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;tiltX=clamp(e.gamma/60,-.5,.5);tiltY=clamp((e.beta-45)/90,-.5,.5);schedule()}
if(window.DeviceOrientationEvent&&window.isSecureContext){if(typeof DeviceOrientationEvent.requestPermission==='function'){const b=document.createElement('button');b.type='button';b.className='ws-motion-toggle';b.textContent='Enable tilt';h.append(b);b.addEventListener('click',async()=>{try{if(await DeviceOrientationEvent.requestPermission()==='granted'){window.addEventListener('deviceorientation',orient,{passive:true});b.remove()}else{b.textContent='Tilt unavailable';b.disabled=true}}catch{b.textContent='Tilt unavailable';b.disabled=true}})}else window.addEventListener('deviceorientation',orient,{passive:true})}
schedule();
})();