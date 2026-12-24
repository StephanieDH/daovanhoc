'use strict';
/* Đảo Câu Văn — phần chạy game. Câu hỏi nằm trong data/*.js (window.BANK). */

const ISLANDS=[
 {name:'Đảo Mở rộng câu',blurb:'Làm câu ngắn dài ra, hiểu từng thành phần của câu.'},
 {name:'Đảo Câu ghép',blurb:'Nối các ý bằng kết từ, cặp kết từ cho đúng nghĩa.'},
 {name:'Đảo Tu từ',blurb:'So sánh, nhân hóa, điệp ngữ: nhận ra và dùng biện pháp tu từ.'},
 {name:'Đảo Từ ngữ',blurb:'Từ gợi tả, từ láy, thành ngữ và tục ngữ.'},
 {name:'Đảo Viết đoạn',blurb:'Ghép câu thành đoạn văn và làm bài thi thử.'},
 {name:'Đảo Cảm thụ',blurb:'Đọc ca dao, câu thơ; hiểu cái hay và viết đoạn cảm nhận theo khung Mở – Tìm – Thấy – Hiểu – Cảm – Kết.'}
];
// trò sắp có: chỉ hiện thẻ "Sắp có" trên bản đồ, chưa vào GAMES (Cập bến cảm xúc, Phòng khám bạn Gà đã vào GAMES theo H-EXC-005)
const SOON=TRO14.filter(g=>!tro14Has(g)).map(({id,...g})=>g);  // 14 trò mới (tro-moi.js): chưa có câu hỏi thì hiện "Sắp có", có câu hỏi thì tự vào GAMES
// nhãn nhịp của khung cảm thụ (màu theo biến CSS)
const NHIP={mo:'Mở',tim:'Tìm',thay:'Thấy',hieu:'Hiểu',cam:'Cảm',ket:'Kết',soat:'Soát lỗi'};
const nhTag=k=>`<i class="nh k-${k==='mo'||k==='ket'?'mk':k}">${NHIP[k]}</i>`;
const nhs=g=>g.nh?`<div class="nhs">${g.nh.map(nhTag).join('')}</div>`:'';
const NEW_IDS=new Set(['bac-cau','diep-ngu','dan-y','tho-lan','mo-khoa','cap-ben','phong-kham']);
// thứ tự thẻ trò (cả thẻ "Sắp có") trên trang đảo
const ISL_ORDER={5:['Thợ lặn tìm ngọc','Kính lúp cảm thụ','Mở khóa bí mật','Cập bến cảm xúc','Bắc cầu vồng','Phòng khám bạn Gà','Vũ điệu vần thơ','Chân dung bí ẩn']};
const GAMES=[
 {id:'cay-cau',is:0,name:'Cây câu',skill:'Thêm thành phần phụ: khi nào, ở đâu, như thế nào, để làm gì.'},
 {id:'tau-chu',is:0,name:'Tàu chữ',skill:'Nhận ra trạng ngữ chỉ thời gian, nơi chốn, nguyên nhân, mục đích, phương tiện.'},
 {id:'tham-tu',is:0,name:'Thám tử câu',skill:'Tìm trạng ngữ, chủ ngữ và vị ngữ trong câu.'},
 {id:'ghep-cau',is:1,name:'Ghép đôi câu',skill:'Nối hai câu đơn thành câu ghép bằng cặp kết từ đúng nghĩa.'},
 {id:'cau-noi',is:1,name:'Cầu nối',skill:'Chọn vế sau hợp nghĩa với cặp kết từ, cặp từ hô ứng.'},
 {id:'sua-cau',is:1,name:'Sửa câu sai',skill:'Phát hiện và sửa kết từ bị dùng sai.'},
 {id:'so-sanh',is:2,name:'Xưởng so sánh',skill:'Chọn hình ảnh so sánh vừa hợp lý, vừa gợi tả.'},
 {id:'nhan-hoa',is:2,name:'Phép thuật nhân hóa',skill:'Phân biệt nhân hóa với so sánh, chọn câu nhân hóa hay.'},
 {id:'diep-ngu',is:2,name:'Hang tiếng vọng',skill:'Tìm từ ngữ được lặp lại, hiểu điệp từ, điệp ngữ nhấn mạnh điều gì và phân biệt với lỗi lặp từ.'},
 {id:'cam-thu',is:5,name:'Kính lúp cảm thụ',nh:['thay','hieu'],skill:'Soi kỹ hình ảnh, biện pháp tu từ, nghĩa của từ và dấu câu trong ca dao, câu thơ.'},
 {id:'noi-doi',is:3,name:'Nối đôi bạn thân',skill:'Nối sự vật với từ gợi tả phù hợp.'},
 {id:'kinh-lup',is:3,name:'Kính lúp từ ngữ',skill:'Thay từ còn nhạt bằng từ gợi tả hay và đúng nghĩa.'},
 {id:'tu-lay',is:3,name:'Nhà máy từ láy',skill:'Ghép tiếng thành từ láy, phân biệt với từ ghép.'},
 {id:'thanh-ngu',is:3,name:'Giải mã thành ngữ',skill:'Hoàn thành thành ngữ, tục ngữ và hiểu nghĩa.'},
 {id:'xep-doan',is:4,name:'Xếp đoạn văn',skill:'Sắp xếp các câu thành đoạn văn mạch lạc, có liên kết.'},
 {id:'dan-y',is:4,name:'Dàn ý tốc ký',skill:'Xếp nhanh các ý vào dàn bài Mở, Thân, Kết theo đúng gợi ý của Phòng thi thử, loại ý lạc đề.'},
 {id:'thi-thu',is:4,name:'Phòng thi thử',skill:'Viết đoạn văn theo đề, máy kiểm tra các yêu cầu của đề.'},
 {id:'dau-cau',is:0,name:'Nhà máy dấu câu',skill:'Đặt dấu câu đúng chỗ, nhận biết câu kể, câu hỏi, câu cảm, câu khiến.'},
 {id:'phan-loai',is:3,name:'Phân loại từ',skill:'Xếp từ vào giỏ: danh từ, động từ, tính từ, đại từ.'},
 {id:'nhieu-nghia',is:3,name:'Một từ, nhiều nghĩa',skill:'Phân biệt nghĩa gốc, nghĩa chuyển của từ đa nghĩa; từ đồng âm (mở rộng).'},
 {id:'cap-tu',is:3,name:'Cặp từ đối đầu',skill:'Tìm từ đồng nghĩa, trái nghĩa và chọn từ đúng sắc thái.'},
 {id:'chinh-ta',is:3,name:'Thợ săn chính tả',skill:'Bắt lỗi l/n, s/x, tr/ch, dấu hỏi/ngã và viết hoa.'},
 {id:'doc-hieu',is:4,name:'Đọc hiểu nhanh',skill:'Đọc đoạn văn, đoạn thơ ngắn và trả lời câu hỏi như trong đề thi.'},
 {id:'tho-lan',is:5,name:'Thợ lặn tìm ngọc',nh:['tim'],skill:'Lặn vào câu văn, mò ra từ ngữ “đắt” nhất, đáng giá nhất, rồi soi xem vì sao nó hay.'},
 {id:'mo-khoa',is:5,name:'Mở khóa bí mật',nh:['hieu'],skill:'Mở 3 ổ khóa: biện pháp, hình ảnh, tác dụng để tìm ra bí mật: câu văn hay ở đâu.'},
 {id:'cap-ben',is:5,name:'Cập bến cảm xúc',nh:['cam'],skill:'Lái thuyền cập đúng bến: cảm xúc thật, đúng mức, có lý do.'},
 {id:'phong-kham',is:5,name:'Phòng khám bạn Gà',nh:['soat'],skill:'Khám đoạn cảm thụ của bạn Gà: thiếu nhịp, nhầm biện pháp, cảm xúc lệch.'},
 {id:'bac-cau',is:5,name:'Bắc cầu vồng',nh:['mo','tim','thay','hieu','cam','ket'],skill:'Đi từ chân cầu Mở, qua 4 sắc cầu vồng, tới chân cầu Kết: thành đoạn văn cảm nhận hoàn chỉnh.'}
];
GAMES.push(...TRO14.filter(tro14Has));
const MIXED=(()=>{const by=ISLANDS.map((_,k)=>GAMES.filter(g=>g.is===k)),out=[];for(let r=0;out.length<GAMES.length;r++)by.forEach(a=>{if(a[r])out.push(a[r])});return out})();
/* Số câu mỗi lượt chơi */
const PER={'cay-cau':3,'tau-chu':4,'tham-tu':5,'noi-doi':3,'xep-doan':3,'phan-loai':4,'chinh-ta':6,'dau-cau':5,'doc-hieu':2,'bac-cau':3,'diep-ngu':5,'dan-y':3,'tho-lan':5,'mo-khoa':4};
const QUIZ_N=6;

const $app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const lc=s=>s?s.charAt(0).toLowerCase()+s.slice(1):s;
const noComma=s=>s.replace(/[,.]$/,'');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuffle(a).slice(0,n);
// câu (số thứ tự trong ngân hàng) em đã trả lời đúng ngay lần đầu ở trò đang chơi
const solvedSet=()=>new Set(G&&G.g&&isStudent()?((((xu&&xu.stats)||{}).solved||{})[G.g.id]||[]):[]);
// bốc n câu, ưu tiên câu chưa làm đúng; hết câu mới mới lấy lại câu cũ
const triedSet=()=>new Set(G&&G.g&&isStudent()?((((xu&&xu.stats)||{}).tried||{})[G.g.id]||[]):[]);
// bốc n câu: câu chưa gặp → câu đã từng sai → câu đã đúng; rồi trộn đều thứ tự trong lượt
function pickNew(a,n,kf){const S=solvedSet(),T=triedSet(),sh=shuffle(a);return shuffle([...sh.filter(x=>!S.has(kf(x))&&!T.has(kf(x))),...sh.filter(x=>!S.has(kf(x))&&T.has(kf(x))),...sh.filter(x=>S.has(kf(x)))].slice(0,n))}
const bank=id=>((window.BANK||{})[id]||[]);
const size=id=>baseId(id)==='noi-doi'?bank(id).reduce((a,s)=>a+s.split(';').length,0):baseId(id)==='nhieu-nghia'?bank(id).reduce((a,s)=>a+(s.startsWith('P|')?1:s.split('|').length-2),0):bank(id).length;
const unit=id=>(id=baseId(id))==='noi-doi'?'cặp':id==='thi-thu'?'đề':id==='xep-doan'||id==='bac-cau'?'đoạn':id==='doc-hieu'?'bài đọc':id==='cap-tu'?'lượt':'câu';
const rows=id=>bank(id).map(s=>s.split('|'));
// mức Nâng cao: ngân hàng BANK['<trò>-nc'], dùng chung cách chơi với trò gốc
let LV='';const qbank=id=>bank(id+LV),qrows=id=>qbank(id).map(s=>s.split('|'));
const baseId=id=>String(id).replace(/-(nc|tt)$/,'');
const NCG=()=>GAMES.filter(g=>bank(g.id+'-nc').length).map(g=>({...g,id:g.id+'-nc',base:g.id,nc:true}));
// Thử thách (Thách đấu): chỉ hiện khi đã có câu trong data/tt-*.js
const L3G=()=>GAMES.filter(g=>bank(g.id+'-tt').length).map(g=>({...g,id:g.id+'-tt',base:g.id,l3:true}));
const lvMul=g=>g&&g.l3?3:g&&g.nc?2:1;
const STAR='<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/>';
function stars(n,big){let h=`<span class="stars${big?' big':''}" role="img" aria-label="${n} trên 3 sao">`;for(let i=0;i<3;i++)h+=`<svg viewBox="0 0 24 24" class="${i<n?'on':''}" aria-hidden="true">${STAR}</svg>`;return h+'</span>'}
const starsFrom=(c,n)=>c===n?3:c>=Math.ceil(n*.75)?2:c>=1?1:0;
// sao của trò = độ phủ + độ chính xác (khớp máy chủ): ★ ≥10% câu; ★★ ≥40% và lượt tốt nhất ≥2 sao; ★★★ ≥70% và đã có lượt đúng hết
function covStars(id,roundSt,extra){const st=(xu&&xu.stats)||{},n=bank(id).length,br=Math.max(((st.bestRound||{})[id])||0,roundSt||0);if(!n||baseId(id)==='thi-thu')return roundSt;const c=new Set([...((st.solved||{})[id]||[]),...(extra||[])]).size/n;return c>=.7&&br>=3?3:c>=.4&&br>=2?2:c>=.1&&br>=1?1:0}

/* ---------- Tài khoản và lưu sao (dùng chung tài khoản với app tiếng Anh) ---------- */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let me=null;   /* {role:'student'|'teacher'|'parent'|'admin', ...}; null = chơi thử, không đăng nhập */
let progErr=false;  /* học sinh đã đăng nhập nhưng chưa tải được tiến độ */
let net='';    /* 'ok' có máy chủ, 'off' không kết nối được */
let best=LS.get('dcv-best-guest',{})||{};
let essays=[];
const COIN='<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6"/></svg>';
const FLAME='<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.4 4.5 5.2 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3.4 2.2-4.4-.1 1.6.6 2.7 1.7 3.1C11.2 9 10.9 5.6 12 2.5z"/></svg>';
const XU={first:10,second:5,later:0,wrong:-2,s5:50,s10:100,star:10,thiSubmit:20,thiFull:30};
let xu=LS.get('dcv-xu-guest',{total:0,peak:0})||{total:0,peak:0};
const isStudent=()=>!!me&&me.role==='student';
const isStaff=()=>!!me&&['teacher','admin','parent'].includes(me.role);
const ROLE_VI={student:'Học sinh',teacher:'Thầy cô',parent:'Phụ huynh',admin:'Admin'};
async function call(a,body,q){
  const r=await fetch('api/app?a='+a+(q||''),{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,credentials:'same-origin'});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(d.error||'Không kết nối được máy chủ.');e.status=r.status;throw e}
  return d;
}
async function boot(){
  try{const m=await call('me');me=m.role?m:null;net='ok'}catch(e){me=null;net='off'}
  if(isStudent())await loadMine();else best=me?{}:(LS.get('dcv-best-guest',{})||{});
  renderTotal();route();
}
async function loadMine(){
  best=LS.get('dcv-best-'+me.code,{})||{};xu={total:0,peak:0,gifts:[],req:[]};
  progErr=false;
  for(let k=0;k<2;k++){   // lỗi mạng lúc tải tiến độ: thử lại 1 lần; vẫn lỗi thì báo, không im lặng (BUG-TT-LOCK b)
    try{const d=await call('progress');for(const k in d.best)if(!(best[k]>=d.best[k]))best[k]=d.best[k];essays=d.essays||[];xu=d.xu||xu;LS.set('dcv-best-'+me.code,best);return}
    catch(e){if(k===0)await new Promise(r=>setTimeout(r,1200))}}
  progErr=true;
}
async function saveRound(id,s,essay){
  const delta=G?G.xu:0;if(G)G.xu=0;
  if(isStaff())return {bonus:[],total:null};   /* thầy cô, phụ huynh chơi thử: không lưu */
  if(!(best[id]>=s))best[id]=s;LS.set(isStudent()?'dcv-best-'+me.code:'dcv-best-guest',best);
  if(isStudent()){
    const before=new Set(badgeList(xu,essays).filter(b=>b.ok).map(b=>b.id));
    const solved=solvedKeys(),perfect=!!(G&&G.seen&&G.seen.size&&!G.anyDirty&&baseId(id)!=='thi-thu');
    try{const d=await call('save',{game:id,stars:s,round:G&&G.roundSt!=null?G.roundSt:s,essay,xu:delta,solved,tried:G&&G.dirty?[...G.dirty]:[],maxStreak:G?G.maxStreak||0:0,perfect});essays=d.essays||essays;xu=d.xu||xu;renderTotal();if(G&&baseId(G.g.id)==='thi-thu')renderEssays();
      // thưởng xu cho huy hiệu mới mở (và huy hiệu mở từ trước khi có thưởng), mỗi huy hiệu một lần
      const now=badgeList(xu,essays),fresh=new Set(now.filter(b=>b.ok&&!before.has(b.id)).map(b=>b.id)),bonus=[...(d.bonus||[])];
      const unpaid=now.filter(b=>b.ok&&!(xu.paid||[]).includes(b.id));
      if(unpaid.length){try{const c=await call('badge.claim',{ids:unpaid.map(b=>b.id)});xu=c.xu||xu;renderTotal();
        (c.got||[]).forEach(([bid,n])=>{const b=unpaid.find(z=>z.id===bid),lab=(fresh.has(bid)?'Huy hiệu mới: ':'Thưởng huy hiệu: ')+(b?b.name:bid);bonus.push([lab,n]);toast(n,lab,'badge')})}catch(e){}}
      return {bonus,total:xu.total,badges:[],inJar:!!d.inJar,jarOpened:d.jarOpened||0}}
    catch(e){renderTotal();return {bonus:[],total:null,err:e.message}}
  }
  xu.total=Math.max(0,(xu.total||0)+delta);xu.peak=Math.max(xu.peak||0,xu.total);LS.set('dcv-xu-guest',{total:xu.total,peak:xu.peak});renderTotal();
  return {bonus:[],total:xu.total};
}
async function logout(){try{await call('logout',{})}catch(e){}me=null;essays=[];DASH=null;best=LS.get('dcv-best-guest',{})||{};xu=LS.get('dcv-xu-guest',{total:0,peak:0})||{total:0,peak:0};renderTotal();if(location.hash)location.hash='';else renderMap()}
function renderTotal(){
  // tổng sao gộp Cơ bản + Nâng cao (khớp với báo cáo)
  const ids=[...GAMES.map(g=>g.id),...NCG().map(g=>g.id),...L3G().map(g=>g.id)],t=ids.reduce((a,id)=>a+(best[id]||0),0);
  const box=document.getElementById('total');box.closest('.top').classList.toggle('stu',isStudent());
  // học sinh: máy tính một hàng như cũ; điện thoại tên lên cạnh logo, sao · xu · hũ thành ba ô (mockup 31)
  if(isStudent()){const nm=String(me.name).trim(),inJar=jarOn(),g=(G&&G.xu)||0;
    box.innerHTML=`<span class="who"><span class="nm-full">${esc(nm)}</span><span class="nm-short">${esc(nm.split(/\s+/).slice(-2).join(' '))}</span><span class="cd"> · ${esc(me.code)}</span></span>
      <div class="stats"><span class="st"><span class="lb">Sao</span><span class="vl"><svg viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg><span>${t}/${ids.length*3}</span></span></span><a class="xu-link" href="#qua" title="Kệ quà"><span class="lb">Xu</span><span class="vl">${COIN}<b>${Math.max(0,(xu.total||0)+(inJar?0:g))}</b><span class="u"> xu</span></span></a>${!xu.wrote?`<a class="jar-pill" href="#thi-thu" title="Viết 1 đoạn văn để mở hũ"><span class="lb">Hũ hôm nay</span><span class="vl"><span>🔒<span class="u"> Hũ hôm nay:</span></span><b>${Math.max(0,(xu.jar||0)+(inJar?g:0))}</b><span>xu</span></span></a>`:''}</div>`;return}
  box.innerHTML=(me?`<span class="who">${esc(me.name)}</span>`:'')+
    (isStaff()?`<a class="who-link" href="#theo-doi">${me.role==='parent'?'Báo cáo của con':'Bảng theo dõi'}</a>${aiPill()}`:`<svg viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg>${t}/${ids.length*3}<a class="xu-link" href="#qua" title="Kệ quà">${COIN}<b>${Math.max(0,(xu.total||0)+(jarOn()?0:((G&&G.xu)||0)))}</b> xu</a>`);
}

let G=null;

/* ---------- Bản đồ ---------- */
/* Mục tiêu tiếp theo: món quà gần nhất chưa đủ xu và huy hiệu sắp đạt nhất */
function goalsHtml(L){
  const tot=xu.total||0,gifts=xu.gifts||[],g=gifts.find(x=>tot<x.m);
  const UNIT={'Bộ câu hỏi':'câu','Đảo':'trò','Chuỗi đúng':'câu liền','Hoàn hảo':'lượt','Chăm chỉ':'ngày','Viết văn':'bài','Tối thượng':'huy hiệu'};
  const b=L.filter(x=>!x.ok&&x.grp!=='Chăm chỉ').sort((a,c)=>(c.have/c.need-a.have/a.need)||((a.need-a.have)-(c.need-c.have)))[0];
  const giftRow=g?`<div class="gl"><span>Quà tiếp theo: <b>${esc(g.name)}</b> · còn ${vn(g.m-tot)} xu</span><div class="gbar"><i class="gold" style="width:${Math.min(100,Math.round(tot/g.m*100))}%"></i></div></div>`
    :gifts.length?'<div class="gl"><span>Em đã đủ xu cho mọi món quà. Vào Kệ quà để đổi nhé!</span></div>':'';
  const badgeRow=b?`<div class="gl"><span>Huy hiệu gần nhất: <b>${esc(b.name)}</b> · còn ${b.need-b.have} ${UNIT[b.grp]||''}</span><div class="gbar"><i style="width:${Math.round(b.have/b.need*100)}%"></i></div></div>`
    :`<div class="gl"><span>Em đã có đủ ${L.length} huy hiệu. Tuyệt vời!</span></div>`;
  // chuỗi chăm học: số ngày chơi liên tiếp, mốc thưởng mỗi 7 ngày
  const sk=xu.streak||0,left=7-(sk%7);
  const streakRow=`<div class="gl"><span>Chuỗi chăm học: <b>🔥 ${sk} ngày liên tiếp</b> · ${sk&&sk%7===0?'vừa nhận +100 xu, giữ chuỗi nhé!':`còn ${left} ngày tới +100 xu`}</span><div class="gbar"><i class="flame" style="width:${Math.round((sk%7||(sk?7:0))/7*100)}%"></i></div></div>`;
  // gợi ý kiếm thêm xu (máy chủ chọn trò bé ít chơi; xong một lượt có câu mới +50 xu, tối đa 3 lần/ngày)
  const gl=xu.goal,gg=gl&&([...GAMES,...NCG(),...L3G()].find(x=>x.id===gl.game)),gleft=xu.goalLeft??3;
  const goalRow=gg?`<div class="gl"><span>Gợi ý kiếm thêm xu</span><div class="goalbox"><span>Chơi 1 lượt <b>${esc(gg.name)}${gg.nc?' · Nâng cao':gg.l3?' · Thử thách':''}</b></span><a class="primary sm" href="#${gg.id}">Chơi ngay →</a></div><span class="fine">${gleft>0?`Xong một lượt có câu mới: +50 xu · hôm nay còn ${gleft} lần`:'Hôm nay đã nhận đủ 3 lần thưởng, mai thưởng tiếp nhé.'}</span></div>`:'';
  const jarRow=`<div class="gl"><span class="jar-t">🔒 Hũ xu hôm nay đang chờ mở</span><div class="goalbox"><span>Viết 1 đoạn văn ở Phòng thi thử để mở hũ <b>${vn(xu.jar||0)} xu</b> + thưởng <b>50 xu</b></span><a class="primary sm" href="#thi-thu">Viết ngay ✍️</a></div><span class="fine">Viết đủ số câu tối thiểu của đề là mở được. Hũ hôm qua (nếu có) cũng mở cùng lúc.</span></div>`;
  return `<div class="goals">${giftRow}${badgeRow}${streakRow}${isStudent()&&!xu.wrote?jarRow:goalRow}</div>`;
}
function rulesHtml(cls){
  const R=[['up','+10','Đúng ngay lần đầu'],['dn','−2','Mỗi lần sai'],['gr','0','Câu đã làm đúng rồi'],['fl','+50','Đúng liền 5 câu'],['fl','+100','Đúng liền 10 câu'],['up','+10','Mỗi sao mới của trò'],['up','+50','Lần đầu đạt 3 sao ở trò'],['up','+10','Mỗi điểm tự luận ngắn (Thử thách)']];
  const T=[['up','+20','Nộp bài lần đầu (mỗi đề)'],['up','+15','Mỗi sao mới của bài'],['up','+45','Bài đạt đủ 3 sao'],['fl','3 sao','Đủ hình thức và Cô Chấm AI 8–10 điểm'],['fl','2 sao','Cô Chấm AI 6–7,9 điểm (hoặc thiếu 1 yêu cầu)'],['fl','1 sao','Cô Chấm AI 5–5,9 điểm']];
  const F=[['gr','+15','Chơi mỗi ngày'],['gr','+100','Chơi đều 7 ngày liền'],['gr','+50','Làm gợi ý kiếm thêm xu (3 lần/ngày)'],['gr','+50','Mở hũ xu']];
  const g=(t,L)=>`<p class="rs">${t}</p><div class="rg">${L.map(([c,n,l])=>`<div class="rr ${c}"><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
  return `<div class="rules${cls?' '+cls:''}"><p class="rt">${COIN}Cách kiếm xu đổi quà</p>${g('Mỗi câu, mỗi trò',R)}${g('Phòng thi thử (viết đoạn) · sao = mức thấp hơn giữa hình thức và điểm Cô Chấm AI; mỗi đề chỉ tính phần tăng so với lần trước',T)}<div class="rmul"><p>Nhân theo mức và theo đảo (cho các số ở hai phần trên)</p><span class="isl-tag lvt">Cơ bản ×1</span><span class="isl-tag lvt">Nâng cao ×2 · sai −4</span><span class="isl-tag lvt">Thử thách ×3 · sai −6</span></div><div class="rmul">${islMulTags()}<p class="fine" style="font-weight:600">Hệ số đảo chỉ nhân xu cộng, không nhân xu bị trừ.</p></div>${g('Thưởng cố định (không nhân hệ số)',F)}<p class="rjar">🔒 <b>Hũ xu mỗi ngày:</b> ngày nào chưa viết đoạn văn thì xu kiếm được vào hũ. Viết 1 đoạn ở Phòng thi thử để mở hũ và được thêm 50 xu. Hũ hôm nay và hôm qua giữ đủ; hũ cũ hơn còn 50%; quá 7 ngày thì mất.</p><p class="rjar">📖 <b>Hùng biện, Gương thần, Bút đỏ, Đạo diễn:</b> chọn đúng xong, em đọc hết đoạn văn hoàn chỉnh thì mới được cộng xu.</p><p class="rgi">🏅 Mỗi huy hiệu có thưởng xu riêng (xem trang Huy hiệu). Đủ xu thì đổi quà ngay hoặc để dành; đổi quà sẽ trừ xu.</p></div>`;
}
function acct(){
  if(isStudent()){const L=badgeList(xu,essays);
    return `<div class="acct hello"><div class="top2"><div><p class="hi">Xin chào <b>${esc(me.name)}</b></p><p class="sub">Sao, xu và huy hiệu của em được lưu ở đây.</p>
      <div class="row"><a class="pill main" href="#qua">${COIN}Kệ quà · ${vn(xu.total)} xu</a><a class="pill" href="#huy-hieu">${MEDAL}Huy hiệu · ${L.filter(b=>b.ok).length}/${L.length}</a></div>${goalsHtml(L)}</div>${rulesHtml()}</div>
      <div class="foot"><span class="fine">Mã của em: ${esc(me.code)}</span><button class="out" data-act="logout"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/></svg>Đăng xuất</button></div></div>`}
  if(isStaff())return `<div class="acct"><span>Đang đăng nhập: <b>${esc(me.name)}</b> · ${ROLE_VI[me.role]}.</span><span class="fine">Chơi thử ở đây không lưu sao.</span><a class="primary sm" href="#theo-doi">${me.role==='parent'?'Xem báo cáo của con':'Bảng theo dõi'}</a><button class="ghost sm" data-act="logout">Đăng xuất</button></div>`;
  return `<div class="doors">
    <form class="acct door" data-form="student"><b>Em là học sinh</b><span class="fine">Nhập mã thầy cô đã cho, đúng mã em dùng ở app tiếng Anh.</span>
      <div class="row"><input id="codein" maxlength="20" placeholder="AN0307" autocomplete="off" aria-label="Mã học sinh"><button class="primary" type="submit">Vào chơi</button></div><span class="fine err" id="err-s"></span></form>
    <form class="acct door" data-form="staff"><b>Thầy cô · Bố mẹ · Admin</b><span class="fine">Đăng nhập bằng tài khoản của app tiếng Anh.</span>
      <div class="row"><input id="login" class="plain-in" placeholder="Tên đăng nhập" autocomplete="username" aria-label="Tên đăng nhập"><input id="pw" class="plain-in" type="password" placeholder="Mật khẩu" autocomplete="current-password" aria-label="Mật khẩu"><button class="primary" type="submit">Đăng nhập</button></div><span class="fine err" id="err-t"></span></form>
  </div><p class="fine guest">${net==='off'?'Chưa kết nối được máy chủ. ':''}Chưa đăng nhập vẫn chơi thử được, nhưng sao và xu chỉ lưu trên máy này và chưa đổi được quà.</p>`;
}
// sao dạng chữ: sao đã đạt tô vàng, sao chưa đạt mờ
const starTxt=n=>`<span class="sy">${'★'.repeat(n||0)}</span><span class="se">${'☆'.repeat(3-(n||0))}</span>`;
const lvSumTT=x=>{const sv=((x&&x.stats)||{}).solved||{};let got=0,n=0;L3G().forEach(g=>{if(g.base==='thi-thu')return;const m=bank(g.id).length;n+=m;got+=Math.min((sv[g.id]||[]).length,m)});return n?` · <b>Thử thách ${vn(got)}/${vn(n)} (${Math.round(got/n*100)}%)</b>`:''};
// địa chỉ trang riêng của từng đảo: #dao-<slug>
const ISL_SLUG=['mo-rong-cau','cau-ghep','tu-tu','tu-ngu','viet-doan','cam-thu'];
function renderMap(k){
  G=null;LV='';
  const NC=NCG(),L3=L3G(),total=[...GAMES,...NC,...L3].reduce((a,g)=>a+size(g.id),0),sv=((xu&&xu.stats)||{}).solved||{};
  const pct=id=>{const n=bank(id).length;return n&&isStudent()&&baseId(id)!=='thi-thu'?' · '+Math.round(Math.min(1,(sv[id]||[]).length/n)*100)+'%':''},st3=starTxt;
  // nút mức: tên + % (hoặc ✓ Xong), thanh tiến độ, dòng đã làm/tổng · Kỷ lục sao
  const lvBtn=(id,cls,name,u)=>{const n=bank(id).length,sz=size(id),tr=n&&isStudent()&&baseId(id)!=='thi-thu',f=tr?Math.min(1,(sv[id]||[]).length/n):0,p=Math.round(f*100),done=tr&&f>=1;
    return `<a class="lv ${cls}${done?' done':''}" href="#${id}" title="${name}${tr?': '+p+'%':''}"><b>${name}</b><span class="lvn">${done?'✓ ':''}${tr?Math.min(sz,Math.round(f*sz))+'/':''}${sz}${tr?'':' '+u}</span><span class="lvst">${st3(best[id])}</span>${tr?`<span class="lvtrack"><i class="${done?'g':''}" style="width:${p}%"></i></span>`:''}</a>`};
  const card=g=>{const nc=NC.find(x=>x.base===g.id);if(!nc)return `<a class="island tinted c${g.is}" href="#${g.id}"><span class="card-isl">${ISLANDS[g.is].name}</span><h3>${g.name}${NEW_IDS.has(g.id)?'<span class="new">Mới</span>':''}</h3>${nhs(g)}<p>${g.skill}</p><span class="count">${size(g.id)} ${unit(g.id)}</span>${stars(best[g.id]||0)}</a>`;
    return `<div class="island tinted c${g.is}"><span class="card-isl">${ISLANDS[g.is].name}</span><h3>${g.name}${NEW_IDS.has(g.id)?'<span class="new">Mới</span>':''}</h3>${nhs(g)}<p>${g.skill}</p><div class="lvs">${lvBtn(g.id,'b','Cơ bản',unit(g.id))}${lvBtn(nc.id,'n','Nâng cao',unit(g.id))}${(l3=>!l3?'':ttOpen(g.id)?lvBtn(l3.id,'l','Thử thách',unit(g.id)):`<a class="lv l lock" href="#${l3.id}" title="Làm đúng trên 85% câu Nâng cao để mở"><b>🔒 Thử thách</b><span class="lvn">${Math.round(ncPct(g.id)*100)}%/85%</span><span class="lvst"></span><span class="lvk">Mở khi Nâng cao đạt trên 85%</span></a>`)(L3.find(x=>x.base===g.id))}</div></div>`};
  // tiến độ một trò: % câu đã làm đúng trên cả 3 mức (chỉ học sinh), Phòng thi thử: số đề đã nộp
  const ids=g=>[g.id,...['-nc','-tt'].map(x=>g.id+x).filter(id=>bank(id).length)];
  const gPct=g=>{if(!isStudent())return 0;let got=0,n=0;ids(g).forEach(id=>{const m=bank(id).length;n+=m;got+=Math.min((sv[id]||[]).length,m)});return n?Math.round(got/n*100):0};
  const gameRows=k=>{const all=[...GAMES.filter(g=>g.is===k),...SOON.filter(s=>s.is===k)],ord=ISL_ORDER[k];if(ord)all.sort((a,b)=>ord.indexOf(a.name)-ord.indexOf(b.name));return all};
  if(k==null){
    const isle=(isl,k)=>{const rows=gameRows(k),live=rows.filter(g=>g.id),soon=rows.length-live.length,S=live.reduce((a,g)=>a+(best[g.id]||0),0),pc=live.filter(g=>g.id!=='thi-thu'),P=pc.length?Math.round(pc.reduce((a,g)=>a+gPct(g),0)/pc.length):0;
      const row=g=>!g.id?`<li class="soon"><span class="gn">${g.name}</span><span class="sc">Sắp có</span></li>`
        :`<li><span class="gn">${g.name}${NEW_IDS.has(g.id)?' <em>Mới</em>':''}</span><span class="gs">${starTxt(best[g.id]||0)}</span>${g.id==='thi-thu'?`<span class="gp2">${new Set((essays||[]).map(e=>e.de)).size} đề đã nộp</span>`:`<span class="gbar"><i style="width:${gPct(g)}%"></i></span><span class="gp">${gPct(g)}%</span>`}</li>`;
      return `<a class="isle c${k}" href="#dao-${ISL_SLUG[k]}"><div class="ih">${islIco(k,'isl-big')}<div class="ib"><h3>${isl.name}</h3><p>${isl.blurb}</p><div class="im"><span class="chip">${live.length} trò${soon?` · ${soon} sắp có`:''}</span><span class="chip">★ ${S}/${live.length*3}</span>${isStudent()?`<span class="chip">Đã làm ${P}%</span>`:''}</div></div></div><ul class="glist">${rows.map(row).join('')}</ul><span class="go">Vào đảo →</span></a>`};
    $app.innerHTML=`<section class="hero"><h1>Chọn một hòn đảo để luyện câu văn</h1>
    <p>Mỗi đảo là một kỹ năng. Vào đảo để chơi các trò của đảo đó.</p></section>
    ${acct()}
    <div class="isles">${ISLANDS.map(isle).join('')}</div>
    <p class="note">Ngân hàng có ${total} câu hỏi. Mỗi lượt chơi bốc ngẫu nhiên vài câu, nên mỗi lần chơi sẽ khác nhau.</p>`;
    return;
  }
  // trang riêng của một đảo
  const isl=ISLANDS[k],rows=gameRows(k),live=rows.filter(g=>g.id),soon=rows.length-live.length,S=live.reduce((a,g)=>a+(best[g.id]||0),0),pc=live.filter(g=>g.id!=='thi-thu'),P=pc.length?Math.round(pc.reduce((a,g)=>a+gPct(g),0)/pc.length):0;
  const soonCard=s=>`<div class="island tinted c${k} soon" aria-disabled="true"><span class="card-isl">${isl.name}</span><h3>${s.name}</h3>${nhs(s)}<p>${s.skill}</p><span class="soon-tag">Sắp có</span></div>`;
  $app.innerHTML=`<div class="bar"><a class="back" href="#">← Các đảo</a><div class="gtitle"><span class="isl-tag c${k}">Đảo ${k+1}</span>${isl.name}</div><div class="prog">${live.length} trò${soon?` · ${soon} sắp có`:''}</div></div>
  <div class="isl-hero c${k}">${islIco(k,'isl-big')}<div><p>${isl.blurb}</p>${k===5?`<div class="nhs">Luyện đủ khung: ${['mo','tim','thay','hieu','cam','ket'].map(nhTag).join('')}</div>`:''}${isStudent()?`<div class="itrack"><i style="width:${P}%"></i></div><span class="ipct">★ ${S}/${live.length*3} · Đã làm ${P}% câu hỏi</span>`:`<span class="ipct">★ ${S}/${live.length*3}</span>`}</div></div>
  <nav class="isl-nav" aria-label="Các đảo">${ISLANDS.map((x,j)=>`<a class="isl-tag c${j}${j===k?' on':''}" href="#dao-${ISL_SLUG[j]}"${j===k?' aria-current="page"':''}>${shortIsl(j)}</a>`).join('')}</nav>
  <div class="islands">${rows.map(g=>g.id?card(g):soonCard(g)).join('')}</div>`;
}
const streakHtml=()=>G&&G.streak>=2?`${FLAME}Chuỗi ${G.streak}`:'';
function bar(g,prog){return `<div class="bar"><a class="back" href="#dao-${ISL_SLUG[g.is]}">← ${ISLANDS[g.is].name}</a><div class="gtitle"><span class="isl-tag c${g.is}">${ISLANDS[g.is].name}</span>${g.name}${g.nc?'<span class="nc-tag">Nâng cao</span>':g.l3?'<span class="nc-tag l3">Thử thách</span>':''}</div><span class="streak" id="streak" aria-live="polite">${streakHtml()}</span>${prog?`<div class="prog">${prog}</div>`:''}</div>`}
function msgHtml(m){if(!m)return '';const t={ok:'Đúng rồi!',bad:'Chưa đúng.',weak:'Gần đúng.',info:'Gợi ý:'}[m.k];return `<div class="msg ${m.k}" role="status"><b>${t}</b><span>${m.t}</span></div>`}
const nextBtn=(last,a,b)=>`<div class="actions"><button class="primary" data-act="next">${last?'Xem kết quả':a}</button></div>`;

/* ---------- Khung chung ---------- */
// khóa Thử thách: học sinh mở Thử thách của một trò khi Nâng cao của trò đó làm đúng trên 85% câu (Phòng thi thử: đã viết trên 85% đề Nâng cao); người lớn luôn xem được
const TT_OPEN=.85;
function ncPct(base){if(base==='thi-thu')return new Set((essays||[]).filter(e=>!e.tt&&e.nc).map(e=>e.de)).size/Math.max(1,bank('thi-thu-nc').length);const n=bank(base+'-nc').length;return n?Math.min(1,((((xu&&xu.stats)||{}).solved||{})[base+'-nc']||[]).length/n):0}
// H-EXC-006 Q2a: thêm câu Nâng cao không được khóa lại Thử thách đã mở — mở khi (1) trên 85% câu NC, hoặc (2) đúng ít nhất 40 câu NC,
// hoặc (3) đã đạt trên 85% số câu NC cũ (số câu trước 21/12/2026; câu mới luôn thêm vào CUỐI ngân hàng nên chỉ số câu cũ giữ nguyên)
const NC_OLD={"cay-cau-nc":105,"tau-chu-nc":101,"tham-tu-nc":100,"ghep-cau-nc":101,"cau-noi-nc":100,"sua-cau-nc":100,"so-sanh-nc":102,"nhan-hoa-nc":100,"diep-ngu-nc":40,"cam-thu-nc":104,"noi-doi-nc":25,"kinh-lup-nc":104,"tu-lay-nc":114,"thanh-ngu-nc":104,"xep-doan-nc":100,"dan-y-nc":50,"dau-cau-nc":100,"phan-loai-nc":104,"nhieu-nghia-nc":100,"cap-tu-nc":101,"chinh-ta-nc":101,"doc-hieu-nc":35,"tho-lan-nc":20,"mo-khoa-nc":10,"cap-ben-nc":50,"phong-kham-nc":50,"bac-cau-nc":20,"hung-bien-nc":25,"guong-than-nc":25,"but-do-nc":30,"dao-dien-nc":30},TT_MIN=40;
function ncSolved(base){return ((((xu&&xu.stats)||{}).solved||{})[base+'-nc'])||[]}
const ttOpen=base=>isStaff()||ncPct(base)>TT_OPEN||(base!=='thi-thu'&&(ncSolved(base).length>=TT_MIN||(NC_OLD[base+'-nc']&&ncSolved(base).filter(n=>n<NC_OLD[base+'-nc']).length/NC_OLD[base+'-nc']>TT_OPEN)));
function startGame(g){
  if(g.l3&&!ttOpen(g.base)){G=null;const pc=Math.round(ncPct(g.base)*100);$app.innerHTML=`<div class="board lockbox"><div class="lk">🔒</div><h2>Thử thách · ${esc(g.name)} chưa mở</h2><p>${g.base==='thi-thu'?'Viết trên 85% số đề <b>Nâng cao</b> để mở.':'Làm đúng trên 85% câu <b>Nâng cao</b> của trò này (hoặc đúng ít nhất 40 câu) để mở.'}</p>${me&&!progErr?`<div class="lkbar"><div class="meter"><div style="width:${pc}%"></div></div><i style="left:85%"></i></div>`:''}${!me?`<div class="msg info lknote"><b>Em chưa đăng nhập.</b><span>Đăng nhập bằng mã của em để mở Thử thách theo tiến độ đã lưu.</span></div><div class="lkbtn"><button class="primary sm" data-act="go-login">Đăng nhập</button><a class="ghost sm" href="#">Về bản đồ</a></div></div>`
    :progErr?`<div class="msg info lknote"><b>Chưa tải được tiến độ của em.</b><span>Kiểm tra mạng rồi bấm Tải lại.</span></div><div class="lkbtn"><button class="primary sm" data-act="reload">Tải lại</button><a class="ghost sm" href="#">Về bản đồ</a></div></div>`
    :`<p class="fine">Hiện em đạt <b>${pc}%</b>${g.base==='thi-thu'?' · cần trên 85%':` (${ncSolved(g.base).length} câu) · cần trên 85% hoặc 40 câu`}</p><div class="lkbtn"><a class="primary sm" href="#${g.base}-nc">Luyện Nâng cao</a><a class="ghost sm" href="#">Về bản đồ</a></div></div>`}`;return}
  G={g,i:0,correct:0,total:0,msg:null,shake:null,xu:0,xuLines:[],streak:0,since:0};
  LV=g.l3?'-tt':g.nc?'-nc':'';
  if(!qbank(g.base||g.id).length){$app.innerHTML=bar(g)+'<div class="board"><p>Chưa tải được câu hỏi. Hãy tải lại trang.</p></div>';return}
  BUILD[g.base||g.id]();render();
}
function render(){if(!G)return renderMap();(G.view||renderQuiz)()}
function rowKey(){return G.qs?(G.qs[G.i]||{}).key:(G.rowKeys||[])[G.i]}
function markDirty(){const k=rowKey();if(k!=null)(G.dirty=G.dirty||new Set()).add(k);G.anyDirty=true}
function markRow(){const k=rowKey();if(k!=null)(G.seen=G.seen||new Set()).add(k)}
function solvedKeys(){return G?[...(G.seen||[])].filter(k=>!(G.dirty||new Set()).has(k)):[]}
function pickK(arr,n){const p=pickNew(arr.map((r,ix)=>[r,ix]),n,x=>x[1]);G.rowKeys=p.map(x=>x[1]);return p.map(x=>x[0])}
function next(){
  if(G.boXu)G.boXu=false;else markRow();  // bỏ qua đoạn văn, chưa nhận xu: câu này chưa tính là xong, lần sau gặp lại vẫn có xu
  if(G.onNext)G.onNext();else{G.total++;G.i++;resetQuiz()}
  render();window.scrollTo(0,0);
}
// hũ xu: chưa viết đoạn văn hôm nay thì xu cộng (ngoài Phòng thi thử) vào hũ
const jarOn=()=>isStudent()&&!(xu&&xu.wrote)&&!(G&&G.g&&baseId(G.g.id)==='thi-thu');
function toast(n,label,cls){
  let box=document.getElementById('toasts');if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  while(box.children.length>=2)box.firstChild.remove();
  const el=document.createElement('div');el.className='toast '+(cls||(n>0?'up':n<0?'down':'zero'));const J=jarOn()?' vào hũ 🔒':'';el.textContent=cls==='badge'?label+' · +'+n+' xu'+J:(n>0?'+'+n+' xu'+J+' · ':n<0?n+' xu · ':'')+label;if(J&&n>0&&cls!=='badge')el.className='toast jarT';box.appendChild(el);setTimeout(()=>el.remove(),2300);
}
// hệ số xu theo đảo (phương án A, 25/11/2026): Mở rộng câu ×1; Câu ghép, Tu từ, Từ ngữ ×½; Viết đoạn ×2; Cảm thụ ×1,5 (01/12/2026)
const ISL_MUL=[1,0.5,0.5,0.5,2,1.5];
// chữ hệ số đảo, nhóm theo hệ số từ cao xuống thấp: "Viết đoạn ×2, Cảm thụ ×1,5, Mở rộng câu ×1, Câu ghép, Tu từ, Từ ngữ ×½"
const mulTxt=m=>m===0.5?'×½':'×'+String(m).replace('.',',');
const islMulGroups=()=>[...new Set(ISL_MUL)].sort((a,b)=>b-a).map(m=>({m,ks:ISLANDS.map((_,k)=>k).filter(k=>ISL_MUL[k]===m)}));
const islMulTxt=()=>islMulGroups().map(({m,ks})=>ks.map(shortIsl).join(', ')+' '+mulTxt(m)).join(', ');
const islMulTags=()=>islMulGroups().map(({m,ks})=>ks.map(k=>`<span class="isl-tag c${k}">${shortIsl(k)} ${mulTxt(m)}</span>`).join('')).join('');
const gameIsl=id=>{const g=GAMES.find(x=>x.id===baseId(id));return g?g.is:0};
function xuAdd(n,label,quiet){if(!G||isStaff())return;if(G.g)n*=lvMul(G.g);if(n>0&&G.g)n=Math.floor(n*(ISL_MUL[G.g.is]??1));  /* hệ số xu theo đảo (chỉ áp cho xu cộng) */  /* mức Nâng cao: xu thưởng và xu trừ đều gấp đôi */
  if(n>0&&G.giu&&G.i<G.n){G.giu.push([label,n]);return}  // trò phải đọc hết đoạn văn mới được cộng: xu chờ ở đây (tro-moi.js, xuNhan)
  G.xu+=n;G.xuLines.push([label,n]);if(!quiet)toast(n,label);renderTotal()}
// cộng số xu đang chờ sau khi bé đọc xong đoạn văn
function xuNhan(label){const L=(G&&G.giu)||[],n=L.reduce((a,x)=>a+x[1],0);if(!n)return;G.xu+=n;G.xuLines.push(...L);G.giu=[];toast(n,label);renderTotal()}
function xuJudge(prev){
  if(!G||isStaff()||G.ended)return;const m=G.msg;if(!m||m===prev)return;
  // đơn vị tính xu: mỗi câu hỏi; trò nhiều bước (một câu có nhiều bước) chỉ tính xu một lần, ở bước đúng đầu tiên
  const u=G.qs?'q'+G.i:rowKey(),paid=(G.paidU=G.paidU||new Set());
  if(G.lastU!==u){G.lastU=u;G.since=0}  // sang câu mới thì đếm lại số lần trả lời
  if(m.k==='ok'){const tries=G.since;G.since=0;
    if(u!=null&&paid.has(u)){if(tries>0)G.streak=0}
    else{if(u!=null)paid.add(u);
      const k=rowKey(),old=k!=null&&solvedSet().has(k);
      if(old){if(tries===0&&!(G.oldNoted=G.oldNoted||new Set()).has(k)){G.oldNoted.add(k);toast(0,'Câu này em đã làm đúng rồi · không cộng xu')}if(tries>0)G.streak=0}
      else if(tries===0){xuAdd(XU.first,'Đúng ngay lần đầu');G.streak++;G.maxStreak=Math.max(G.maxStreak||0,G.streak);if(G.streak%10===0)xuAdd(XU.s10,`Chuỗi ${G.streak} câu đúng liên tiếp!`);else if(G.streak%5===0)xuAdd(XU.s5,`Chuỗi ${G.streak} câu đúng liên tiếp!`)}
      else G.streak=0}}  // mỗi câu chỉ trả lời 1 lần: đã sai thì không còn xu cho câu đó
  else if(m.k==='bad'||m.k==='weak'){G.since++;markDirty();const w=m.k==='weak'?'Gần đúng':'Trả lời sai';xuAdd(XU.wrong,G.streak>=2?w+', mất chuỗi':w);G.streak=0}
  const el=document.getElementById('streak');if(el)el.innerHTML=streakHtml();
}
function groupLines(L){const m=new Map();L.forEach(([l,n])=>{const k=l+'|'+n,o=m.get(k)||{l,n,c:0};o.c++;m.set(k,o)});return [...m.values()]}
function xuSumHtml(lines,delta,r){
  const rows=lines.map(o=>`<li><span>${esc(o.l)}${o.c>1?` × ${o.c}`:''}</span><b class="${o.n<0?'neg':''}">${o.n>0?'+':''}${o.n*o.c}</b></li>`).join('');
  const bon=r?(r.bonus||[]).map(([l,n])=>`<li class="bonus"><span>${esc(l)}</span><b>+${n}</b></li>`).join(''):'';
  const sum=delta+(r?(r.bonus||[]).reduce((a,b)=>a+b[1],0):0);
  return `<h3>Xu của lượt này</h3><ul>${rows||'<li><span>Chưa có xu nào</span><b>0</b></li>'}${bon}</ul><p class="xu-total">${sum>=0?'+':''}${sum} xu${r&&r.inJar?` · đã vào hũ 🔒 (hũ hôm nay: ${vn(xu.jar||0)} xu, viết 1 đoạn văn để mở)`:r&&r.total!=null?` · Tổng: ${r.total} xu`:r&&r.err?' · Chưa lưu được, kiểm tra mạng.':r?'':' · Đang lưu…'}</p>${r&&r.badges&&r.badges.length?`<p class="newb">Huy hiệu mới: ${r.badges.map(esc).join(', ')}</p>`:''}${isStudent()?'<a class="ghost sm" href="#qua">Xem kệ quà</a> <a class="ghost sm" href="#huy-hieu">Xem huy hiệu</a>':me?'':'<p class="fine">Nhập mã học sinh ở trang chủ để được đổi quà.</p>'}`;
}
function renderEnd(){
  if(G.endHtml){$app.innerHTML=G.endHtml;return}
  const rst=starsFrom(G.correct,G.total),st=isStudent()?covStars(G.g.id,rst,solvedKeys()):rst;G.roundSt=rst;
  // xu sao: chỉ thưởng sao mới chưa từng được trả (theo luật sao độ phủ + độ chính xác)
  const gain=Math.max(0,st-Math.max(best[G.g.id]||0,(((xu&&xu.stats&&xu.stats.starPaid)||{})[G.g.id])||0));
  if(gain&&!isStaff())xuAdd(gain*XU.star,`Thêm ${gain} sao mới (kỷ lục ${st} sao)`,true);
  G.ended=true;const lines=groupLines(G.xuLines),delta=G.xu,gid=G.g.id;
  const lst=(G.g.l3?L3G():G.g.nc?NCG():GAMES).filter(x=>x.is===G.g.is).sort((a,b)=>{const o=ISL_ORDER[G.g.is];return o?o.indexOf(a.name)-o.indexOf(b.name):0}),idx=lst.findIndex(x=>x.id===G.g.id),nx=lst[idx+1];
  $app.innerHTML=bar(G.g)+`<div class="board end">
    <div class="stamp"><span><span class="big">${st}</span>sao</span></div>${stars(st,true)}
    <h2>Hoàn thành “${G.g.name}”!</h2>
    <p>Bé làm đúng ngay lần đầu ${G.correct}/${G.total} lần (lượt này ${rst} sao).${isStudent()&&baseId(G.g.id)!=='thi-thu'?` Sao của trò tính theo số câu đã làm đúng: ${Math.round(Math.min(1,new Set([...((((xu&&xu.stats)||{}).solved||{})[G.g.id]||[]),...solvedKeys()]).size/Math.max(1,bank(G.g.id).length))*100)}% (★ 10% · ★★ 40% · ★★★ 70% và có lượt đúng hết).`:st<3?' Chơi lại để lấy đủ 3 sao nhé.':''}</p>
    ${isStaff()?'':`<div class="xu-sum" id="xusum">${xuSumHtml(lines,delta,null)}</div>`}
    <div class="actions" style="justify-content:center"><button class="ghost" data-act="again">Chơi lượt mới</button>${nx?`<a class="primary" href="#${nx.id}">Chơi tiếp: ${nx.name}</a>`:`<a class="primary" href="#dao-${ISL_SLUG[G.g.is]}">Về ${ISLANDS[G.g.is].name}</a>`}</div></div>`;
  const g0=G;saveRound(gid,st).then(r=>{const el=document.getElementById('xusum');if(el)el.innerHTML=xuSumHtml(lines,delta,r);if(G===g0)G.endHtml=$app.innerHTML});
}

/* Trắc nghiệm dùng chung */
const opt=(label,ok,why)=>({label,ok,why});
const pt=o=>`<span class="pt ${o.ok===true?'good':o.ok==='weak'?'weak':'bad'}">${o.label}</span>`;
const BLANK='<span class="blank">?</span>';
function resetQuiz(){G.sel=null;G.tried=[];G.done=false;G.msg=null;G.tlText='';G.tlRes=null;G.tlWait=false;G.tlErr=''}
function quiz(id,map){G.qs=pickNew(qrows(id).map((r,ix)=>[r,ix]),QUIZ_N,x=>x[1]).map(([r,ix])=>Object.assign(map(r),{key:ix}));resetQuiz()}
// câu tự luận ngắn mức Thử thách (bảng <trò>-tt-tl): thay câu cuối của lượt, ưu tiên câu chưa làm
function addTL(id,keep){
  const T=LV==='-tt'?bank(id+'-tt-tl'):[];if(!T.length||!G.qs.length)return;
  const lk='dcv-tl-'+(me&&me.code||'guest')+'-'+id,done=new Set(LS.get(lk,[])||[]),fresh=T.map((r,ix)=>ix).filter(ix=>!done.has(ix)),pool=fresh.length?fresh:T.map((r,ix)=>ix),ix=pool[Math.floor(Math.random()*pool.length)];
  const [p,src,q,rub,ref]=T[ix].split('|');if(!keep)G.qs=G.qs.slice(0,QUIZ_N-1);G.qs.push({tl:{p,src,q,rub,ref,ix,lk}});
}
function renderTL(q){
  const T=q.tl,R=G.tlRes;
  const yh=R?R.y.map((y,i)=>`<div class="tly ${y.diem>=1?'ok':y.diem>0?'half':'no'}"><b>${y.diem>=1?'✓':y.diem>0?'½':'✗'}</b><span><i>${esc(T.rub.split('~')[i]||'')}</i><br>${esc(y.nhan_xet)}</span></div>`).join(''):'';
  $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.qs.length}`)+`<div class="board"><p class="ask"><span class="tltag">Tự luận ngắn</span> Đọc kĩ rồi viết câu trả lời của em.</p>
    <div class="sentence"><div class="poem">${esc(T.p).split('/').map(x=>x.trim()).join('<br>')}${T.src&&T.src!=='Câu mẫu'?`<div class="by">${esc(T.src)}</div>`:''}<div class="q">${esc(T.q)}</div></div></div>
    ${R?`<div class="tlans"><b>Bài của em:</b> ${esc(G.tlText)}</div><div class="tlres"><div class="tlsc">${String(R.score).replace('.',',')} / 3 ý</div>${yh}${R.tong?`<p class="aitong">${esc(R.tong)}</p>`:''}<div class="tlref"><b>Gợi ý câu trả lời đủ ý:</b> ${esc(T.ref)}</div></div>${nextBtn(G.i+1>=G.qs.length,'Câu tiếp theo')}`
    :`<textarea id="tltext" rows="4" placeholder="Em viết 2–3 câu trả lời ở đây…" ${G.tlWait?'disabled':''}>${esc(G.tlText||'')}</textarea>
    <div class="actions"><button class="primary" data-act="tlsend" ${G.tlWait?'disabled':''}>${G.tlWait?'Cô Chấm AI đang đọc…':'Nộp câu trả lời'}</button></div>${G.tlErr?`<div class="msg weak"><span>${esc(G.tlErr)}</span></div>`:''}
    <p class="fine">Mỗi câu chỉ nộp một lần. Cô Chấm AI chấm theo 3 ý: gọi đúng biện pháp, chỉ ra cái hay, nêu cảm xúc hoặc ý nghĩa.</p>`}</div>`;
  const ta=document.getElementById('tltext');if(ta)ta.addEventListener('input',()=>{G.tlText=ta.value});
}
async function sendTL(){
  const q=G.qs[G.i];if(!q||!q.tl||G.tlWait||G.tlRes)return;const T=q.tl,text=(G.tlText||'').trim();
  if(text.length<15){G.tlErr='Em viết thêm rồi hãy nộp nhé.';return render()}
  G.tlWait=true;G.tlErr='';render();
  try{const d=await call('tlgrade',{game:G.g.id,p:T.p,q:T.q,rub:T.rub,text});G.tlRes=d;G.done=true;if(d.score>=2)G.correct++;
    const done=new Set(LS.get(T.lk,[])||[]);
    // xu tự luận ngắn: 10 xu mỗi điểm (×3 Thử thách, × hệ số đảo), chỉ lần đầu làm câu này, không trừ
    if(!done.has(T.ix)&&d.score>0)xuAdd(Math.round(d.score*10),`Cô Chấm: ${String(d.score).replace('.',',')}/3 điểm`);
    done.add(T.ix);LS.set(T.lk,[...done])}
  catch(e){G.tlErr=e.message}
  G.tlWait=false;render();
}
function renderQuiz(){
  if(G.i>=G.qs.length)return renderEnd();
  if(G.qs[G.i].tl)return renderTL(G.qs[G.i]);
  const q=G.qs[G.i],sel=G.sel!=null?q.options[G.sel]:null;
  const opts=q.options.map((o,j)=>{let c='';if(G.done&&G.sel===j)c='on';else if(G.tried.includes(j))c=o.ok==='weak'?'weak':'bad';
    return `<button class="opt ${c}${G.shake===j?' shake':''}" data-act="pick" data-j="${j}" ${G.done||G.tried.includes(j)?'disabled':''}>${o.label}</button>`}).join('');
  $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.qs.length}`)+`<div class="board">${q.intro}
    <div class="sentence" aria-live="polite">${q.view(sel)}</div>
    <div class="opts${q.col?' col':''}">${opts}</div>${msgHtml(G.msg)}
    ${G.done?nextBtn(G.i+1>=G.qs.length,'Câu tiếp theo'):''}</div>`;
  G.shake=null;
}
function clickPick(j){
  if(G.done)return;const o=G.qs[G.i].options[j];G.sel=j;
  if(o.ok===true){if(!G.tried.length)G.correct++;G.done=true;G.msg={k:'ok',t:o.why}}
  else{const opts=G.qs[G.i].options,r=opts.findIndex(x=>x.ok===true);G.tried.push(j);G.shake=j;G.sel=r;G.done=true;  // chỉ trả lời 1 lần
    G.msg={k:o.ok==='weak'?'weak':'bad',t:`${String(o.why).replace(/\s*(Thử|Hãy thử|Hãy nghĩ lại|Thử nghĩ)[^.]*[.?]\s*$/,'')} Đáp án đúng: “${opts[r].label}”.`}}
  render();
}

const BUILD={...BUILD14};

/* ---------- Cây câu ---------- */
const SL={t:{q:'Khi nào?',ph:'khi nào',c:'time'},p:{q:'Ở đâu?',ph:'ở đâu',c:'place'},m:{q:'Như thế nào?',ph:'như thế nào',c:'manner'},r:{q:'Để làm gì? Vì sao?',ph:'để làm gì',c:'reason'}};
BUILD['cay-cau']=()=>{
  G.rounds=pickK(qrows('cay-cau'),PER['cay-cau']).map(([core,t,p,m,r])=>{
    const src={t:t.split(';'),p:p.split(';'),m:m.split(';'),r:r.split(';')},opts={};
    for(const s of ['t','p','m','r']){
      const others=['t','p','m','r'].filter(x=>x!==s);let d,o,n=0;
      do{o=others[Math.floor(Math.random()*3)];d=src[o][Math.floor(Math.random()*src[o].length)];n++}while(src[s].some(x=>noComma(x).toLowerCase()===noComma(d).toLowerCase())&&n<20);
      opts[s]=shuffle([...src[s].map(x=>[x,s]),[d,o]]);
    }
    return {core,opts};
  });
  G.n=G.rounds.length;
  const reset=()=>{G.pick={};G.wrong={};G.res={};G.msg=null};reset();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.rounds[G.i];let first=true;const parts=[];
    for(const s of ['t','core','m','p','r']){
      if(s==='core'){parts.push(first?cap(R.core):R.core);first=false;continue}
      const j=G.pick[s];
      if(j!=null){let t=R.opts[s][j][0];t=first?cap(t):lc(t);parts.push(`<span class="pt ${SL[s].c}">${t}</span>`);first=false}
      else parts.push(`<span class="slot ${SL[s].c}">${SL[s].ph}</span>`);
    }
    const filled=Object.keys(G.pick).length;
    const rws=['t','p','m','r'].map(s=>`<div class="row"><span class="lg ${SL[s].c}">${SL[s].q}</span>${R.opts[s].map((o,j)=>{
      const c=G.pick[s]===j?'on':(G.wrong[s]||[]).includes(j)?'bad':'';
      return `<button class="opt ${c}${G.shake===s+j?' shake':''}" data-act="x" data-s="${s}" data-j="${j}">${lc(noComma(o[0]))}</button>`}).join('')}</div>`).join('');
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board">
      <p class="ask">Câu gốc còn ngắn quá. Với mỗi câu hỏi, chọn một cụm từ trả lời đúng câu hỏi đó để câu văn lớn lên.</p>
      <div class="sentence" aria-live="polite">${parts.join(' ')}.</div>
      <div class="meter-row"><span>Độ hay của câu</span><div class="meter"><div style="width:${(filled+1)*20}%"></div></div><span>${filled+1}/5</span></div>
      <div class="rows">${rws}</div>${msgHtml(G.msg)}
      ${filled===4?`<div class="msg info"><b>Tuyệt!</b><span>Câu văn đã đủ 5 phần. Bé hãy đọc to cả câu lên nhé.</span></div>`+nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{
    const s=d.s,j=+d.j,o=G.rounds[G.i].opts[s][j],label=lc(noComma(o[0]));if(G.res[s]===false)return;
    if(o[1]===s){const had=G.pick[s]!=null;G.pick[s]=j;if(!(s in G.res))G.res[s]=true;G.msg=had?{k:'info',t:`Đã đổi sang “${label}”, câu vẫn đúng.`}:{k:'ok',t:`“${label}” trả lời câu hỏi ${SL[s].q}`}}
    else{const R=G.rounds[G.i].opts[s],r=R.findIndex(x=>x[1]===s);G.wrong[s]=(G.wrong[s]||[]).concat(j);G.res[s]=false;G.pick[s]=r;G.shake=s+j;G.msg={k:'bad',t:`“${label}” trả lời câu hỏi ${SL[o[1]].q} Cụm đúng cho câu hỏi ${SL[s].q} là “${lc(noComma(R[r][0]))}”.`}}
    render();
  };
  G.onNext=()=>{G.correct+=Object.values(G.res).filter(Boolean).length;G.total+=4;G.i++;reset()};
};

/* ---------- Tàu chữ ---------- */
const KINDS={time:{n:'Thời gian',c:'time',q:'Khi nào?'},place:{n:'Nơi chốn',c:'place',q:'Ở đâu?'},cause:{n:'Nguyên nhân',c:'reason',q:'Vì sao? Nhờ đâu?'},purpose:{n:'Mục đích',c:'purpose',q:'Để làm gì?'},means:{n:'Phương tiện',c:'manner',q:'Bằng gì? Với cái gì?'}};
const KLET={T:'time',P:'place',N:'cause',D:'purpose',C:'means',_:null};
BUILD['tau-chu']=()=>{
  G.trains=pickK(qbank('tau-chu'),PER['tau-chu']).map(s=>s.split('|').map(x=>[x.slice(2),KLET[x[0]]]));
  G.n=G.trains.length;G.k=0;G.tried=[];
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.trains[G.i],cars=R.filter(p=>p[1]),done=G.k>=cars.length,cur=cars[G.k];let ci=-1;
    const train=R.map(p=>{if(!p[1])return `<div class="car engine">${p[0]}</div>`;ci++;
      if(ci<G.k)return `<div class="car painted ${KINDS[p[1]].c}">${p[0]}</div>`;
      if(ci===G.k)return `<div class="car cur${G.shake?' shake':''}">${p[0]}</div>`;
      return `<div class="car">${p[0]}</div>`}).join('');
    const kinds=Object.entries(KINDS).map(([k,v])=>`<button class="opt${G.tried.includes(k)?' bad':''}" data-act="x" data-k="${k}" ${G.tried.includes(k)?'disabled':''}><span class="dot ${v.c}"></span>${v.n}</button>`).join('');
    $app.innerHTML=bar(G.g,`Đoàn tàu ${G.i+1}/${G.n}`)+`<div class="board">
      <p class="ask">${done?'Đoàn tàu đã sơn xong mọi toa!':`Toa đang chờ: <b>“${noComma(cur[0])}”</b>. Toa này là trạng ngữ chỉ gì? Chọn màu sơn cho toa.`}</p>
      <div class="train">${train}</div>${done?'':`<div class="kinds">${kinds}</div>`}${msgHtml(G.msg)}
      ${done?`<div class="sentence">${R.map(p=>p[1]?`<span class="pt ${KINDS[p[1]].c}">${p[0]}</span>`:p[0]).join(' ')}.</div>`+nextBtn(G.i+1>=G.n,'Đoàn tàu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{const c=G.trains[G.i].filter(p=>p[1])[G.k];if(!c)return;const k=d.k;
    if(k===c[1]){if(!G.tried.length)G.correct++;G.total++;G.k++;G.tried=[];G.msg={k:'ok',t:`“${noComma(c[0])}” trả lời câu hỏi ${KINDS[k].q} Đây là trạng ngữ chỉ ${KINDS[k].n.toLowerCase()}.`}}
    else{G.total++;G.k++;G.tried=[];G.shake=1;G.msg={k:'bad',t:`Toa “${noComma(c[0])}” trả lời câu hỏi ${KINDS[c[1]].q} Đây là trạng ngữ chỉ ${KINDS[c[1]].n.toLowerCase()}.`}}
    render()};
  G.onNext=()=>{G.i++;G.k=0;G.tried=[];G.msg=null};
};

/* ---------- Thám tử câu ---------- */
const ROLES={tn:{n:'trạng ngữ',c:'time',ab:'TN',h:'Trạng ngữ là phần phụ, thường đứng đầu câu và ngăn cách với phần chính bằng dấu phẩy.'},cn:{n:'chủ ngữ',c:'purpose',ab:'CN',h:'Chủ ngữ trả lời câu hỏi Ai? Cái gì? Con gì?'},vn:{n:'vị ngữ',c:'place',ab:'VN',h:'Vị ngữ trả lời câu hỏi Làm gì? Thế nào? Là gì?'}};
const PHASES=['tn','cn','vn'],RLET={t:'tn',c:'cn',v:'vn'};
BUILD['tham-tu']=()=>{
  G.sents=pickK(qbank('tham-tu'),PER['tham-tu']).map(s=>s.split('|').map(x=>[x.slice(2),RLET[x[0]]]));
  G.n=G.sents.length;G.ph=0;G.tried=[];
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const S=G.sents[G.i],done=G.ph>=3,role=ROLES[PHASES[G.ph]];
    const chunks=S.map((c,j)=>PHASES.indexOf(c[1])<G.ph?`<span class="pt ${ROLES[c[1]].c}">${c[0]}<sup>${ROLES[c[1]].ab}</sup></span>`
      :`<button class="chunk${G.shake===j?' shake':''}${G.tried.includes(j)?' miss':''}" data-act="x" data-j="${j}">${c[0]}</button>`).join(' ');
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board">
      <p class="ask">${done?'Bé đã tìm đủ các thành phần của câu.':`Chạm vào phần là <span class="lg ${role.c}">${role.n}</span> của câu.`}</p>
      <div class="sentence">${chunks}</div>${msgHtml(G.msg)}
      ${done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{if(G.ph>=3)return;const S=G.sents[G.i],j=+d.j,want=PHASES[G.ph];
    if(S[j][1]===want){if(!G.tried.length)G.correct++;G.total++;G.ph++;G.tried=[];G.msg={k:'ok',t:`“${noComma(S[j][0])}” là ${ROLES[want].n}. ${ROLES[want].h}`}}
    else{const r=S.find(c=>c[1]===want);G.total++;G.ph++;G.tried=[];G.shake=j;G.msg={k:'bad',t:`Đây chưa phải ${ROLES[want].n}. ${cap(ROLES[want].n)} là “${noComma(r[0])}”. ${ROLES[want].h}`}}
    render()};
  G.onNext=()=>{G.i++;G.ph=0;G.tried=[];G.msg=null};
};

/* ---------- Ghép đôi câu ---------- */
const PAIRS=[
 {a:'vì',b:'nên',k:'nguyên nhân – kết quả',d:'Vế đầu là nguyên nhân, vế sau là kết quả.'},
 {a:'tuy',b:'nhưng',k:'tương phản (hai ý trái ngược nhau)',d:'Hai vế nêu hai ý trái ngược nhau.'},
 {a:'nếu',b:'thì',k:'giả thiết – kết quả (điều chưa xảy ra)',d:'Vế đầu là điều kiện hoặc giả thiết, vế sau là kết quả.'},
 {a:'không những',b:'mà còn',k:'tăng tiến (ý sau nâng cao ý trước)',d:'Ý ở vế sau nâng cao, bổ sung cho vế trước.'}
];
BUILD['ghep-cau']=()=>quiz('ghep-cau',([s1,s2,tpl,ans,why])=>{
  const fill=(A,a,b)=>tpl.replace('{A}',A).replace('{a}',a).replace('{b}',b);
  return {intro:`<div class="pair-src"><span>Câu 1: ${s1}</span><span>Câu 2: ${s2}</span></div><p class="ask">Chọn cặp kết từ để nối hai câu thành một câu ghép.</p>`,
    options:PAIRS.map((p,k)=>({label:`${cap(p.a)} … ${p.b}`,ok:k===+ans,pair:p,why:k===+ans?(why||p.d):`Cặp “${p.a} … ${p.b}” dùng cho quan hệ ${p.k}. Hai câu này có quan hệ đó không? Thử cặp khác nhé.`})),
    view:o=>{if(!o)return fill(BLANK,BLANK,BLANK);const w=t=>`<span class="pt ${o.ok?'good':'bad'}">${t}</span>`;return fill(w(cap(o.pair.a)),w(o.pair.a),w(o.pair.b))}};
});

/* ---------- Cầu nối ---------- */
const marks=s=>s.replace(/\*([^*]+)\*/g,'<span class="nhu">$1</span>');
BUILD['cau-noi']=()=>quiz('cau-noi',([lead,r,wr,w1,y1,w2,y2])=>({intro:'<p class="ask">Chọn vế sau phù hợp để câu ghép có nghĩa.</p>',col:true,
  options:shuffle([opt(r,true,wr),opt(w1,false,y1),opt(w2,false,y2)]),view:o=>`${marks(lead)} ${o?pt(o):BLANK}.`}));

/* ---------- Sửa câu sai ---------- */
const DESC={'vì':'chỉ nguyên nhân, thường đi với “nên”','do':'chỉ nguyên nhân, thường đi với “nên”','bởi':'chỉ nguyên nhân, thường đi với “nên”','tại':'chỉ nguyên nhân dẫn tới điều không tốt','nhờ':'chỉ nguyên nhân dẫn tới kết quả tốt, thường đi với “mà”',
 'tuy':'chỉ sự trái ngược, thường đi với “nhưng”','mặc dù':'chỉ sự trái ngược, thường đi với “nhưng”','nếu':'chỉ điều kiện, giả thiết, thường đi với “thì”','giá':'chỉ điều kiện, giả thiết, thường đi với “thì”','hễ':'chỉ điều kiện lặp lại, thường đi với “là” hoặc “thì”',
 'không những':'chỉ sự tăng tiến, thường đi với “mà còn”','không chỉ':'chỉ sự tăng tiến, thường đi với “mà còn”','chẳng những':'chỉ sự tăng tiến, thường đi với “mà còn”',
 'nên':'chỉ kết quả, thường đi với “vì”, “do”','nhưng':'chỉ sự trái ngược','thì':'chỉ kết quả của điều kiện, thường đi với “nếu”','mà':'thường đi với “nhờ” hoặc trong cặp “không những … mà còn”','là':'thường đi với “hễ”',
 'và':'nối các ý ngang hàng, cùng chiều','hay':'chỉ sự lựa chọn','hoặc':'chỉ sự lựa chọn','của':'chỉ sự sở hữu','bằng':'chỉ chất liệu hoặc phương tiện','với':'chỉ người cùng làm hoặc đối tượng','để':'chỉ mục đích','cho':'chỉ người nhận, đối tượng hướng tới','rồi':'chỉ việc xảy ra nối tiếp'};
BUILD['sua-cau']=()=>quiz('sua-cau',([pre,w,post,r,why,d1,d2])=>({intro:'<p class="ask">Từ gạch chân bị dùng sai. Chọn từ đúng để sửa lại câu.</p>',
  options:shuffle([opt(r,true,why),...[d1,d2].map(d=>opt(d,false,`“${lc(d)}” ${DESC[lc(d)]||'không hợp với câu này'}, nên không hợp với câu này.`))]),
  view:o=>o?`${pre}<span class="was">${w}</span>${pt(o)}${post}`:`${pre}<span class="plain">${w}</span>${post}`}));

/* ---------- Xưởng so sánh ---------- */
BUILD['so-sanh']=()=>quiz('so-sanh',([lead,b,wb,k,wk,x,wx])=>({intro:'<p class="ask">Chọn hình ảnh so sánh hay nhất để hoàn thành câu.</p>',
  options:shuffle([opt(b,true,wb),opt(k,'weak',wk),opt(x,false,wx)]),view:o=>`${lead} <span class="nhu">như</span> ${o?pt(o):BLANK}.`}));

/* ---------- Phép thuật nhân hóa ---------- */
BUILD['nhan-hoa']=()=>quiz('nhan-hoa',([base,nh,words,ss,plain])=>({intro:`<p class="ask">Câu gốc: “${base}” Chọn cách viết lại có dùng phép nhân hóa.</p>`,col:true,
  options:shuffle([opt(nh,true,`Câu dùng từ ngữ vốn dành cho người: ${words}.`),opt(ss,false,'Câu này dùng so sánh (có từ “như”), chưa phải nhân hóa.'),opt(plain,false,'Câu này tả bình thường, chưa có từ ngữ dùng cho người.')]),
  view:o=>o?pt(o):BLANK}));

/* ---------- Kính lúp cảm thụ ---------- */
BUILD['cam-thu']=()=>{quiz('cam-thu',([lines,by,q,r,wr,w1,y1,w2,y2])=>({intro:'<p class="ask">Đọc kĩ rồi chọn câu trả lời đúng nhất.</p>',col:true,
  options:shuffle([opt(r,true,wr),opt(w1,false,y1),opt(w2,false,y2)]),
  view:()=>`<div class="poem">${lines.split('/').map(s=>s.trim()).join('<br>')}${by?`<div class="by">${by}</div>`:''}<div class="q">${q}</div></div>`}));
  addTL('cam-thu');};

/* ---------- Nối đôi bạn thân ---------- */
BUILD['noi-doi']=()=>{
  G.sets=pickK(qbank('noi-doi'),PER['noi-doi']).map(s=>s.split(';').map(p=>p.split('=')));
  G.n=G.sets.length;
  const init=()=>{const m=(G.sets[G.i]||[]).length;G.left=shuffle([...Array(m).keys()]);G.right=shuffle([...Array(m).keys()]);G.selL=null;G.matched=[];G.miss=[]};init();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const S=G.sets[G.i],done=G.matched.length===S.length;
    const L=G.left.map(j=>`<button class="opt${G.matched.includes(j)?' on':G.selL===j?' sel':''}" data-act="x" data-side="L" data-j="${j}" ${G.matched.includes(j)?'disabled':''}>${S[j][0]}</button>`).join('');
    const R=G.right.map(j=>`<button class="opt${G.matched.includes(j)?' on':''}${G.shake===j?' shake':''}" data-act="x" data-side="R" data-j="${j}" ${G.matched.includes(j)?'disabled':''}>${S[j][1]}</button>`).join('');
    $app.innerHTML=bar(G.g,`Lượt ${G.i+1}/${G.n}`)+`<div class="board">
      <p class="ask">Chạm một sự vật ở cột trái, rồi chạm từ gợi tả hợp với nó ở cột phải.</p>
      <div class="match"><div>${L}</div><div>${R}</div></div>${msgHtml(G.msg)}
      ${done?`<div class="msg info"><b>Đọc to:</b><span>${S.map(p=>p[0]+' '+p[1]).join(' · ')}</span></div>`+nextBtn(G.i+1>=G.n,'Lượt tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{const S=G.sets[G.i],j=+d.j;
    if(d.side==='L'){G.selL=j;G.msg=null;return render()}
    if(G.selL==null){G.msg={k:'info',t:'Chạm vào một sự vật ở cột trái trước nhé.'};return render()}
    if(j===G.selL){G.matched.push(j);G.total++;if(!G.miss.includes(j))G.correct++;G.msg={k:'ok',t:`${S[j][0]} ${S[j][1]}.`};G.selL=null}
    else{const L=G.selL;G.miss.push(L);G.matched.push(L);G.total++;G.shake=j;G.selL=null;G.msg={k:'bad',t:`“${S[L][0]} ${S[j][1]}” nghe chưa hợp. Đúng là: ${S[L][0]} ${S[L][1]}.`}}
    render()};
  G.onNext=()=>{G.i++;init();G.msg=null};
};

/* ---------- Kính lúp từ ngữ ---------- */
BUILD['kinh-lup']=()=>quiz('kinh-lup',([pre,plain,post,b,wb,w1,y1,w2,y2])=>({intro:'<p class="ask">Từ gạch chân còn nhạt. Soi kính lúp và chọn từ gợi tả hay, đúng nghĩa để thay vào.</p>',
  options:shuffle([opt(b,true,wb),opt(w1,false,y1),opt(w2,false,y2)]),
  view:o=>o?`${pre}<span class="was">${plain}</span>${pt(o)}${post}`:`${pre}<span class="plain">${plain}</span>${post}`}));

/* ---------- Nhà máy từ láy ---------- */
const LAY={'âm đầu':'láy âm đầu (lặp lại âm đầu)','vần':'láy vần (lặp lại vần)','toàn bộ':'láy toàn bộ (lặp lại cả tiếng, có thể đổi thanh)'};
BUILD['tu-lay']=()=>quiz('tu-lay',([g,r,kind,d1,d2])=>({intro:'<p class="ask">Chọn tiếng ghép với tiếng gốc để tạo thành từ láy.</p>',
  options:shuffle([opt(r,true,`“${g} ${r}” là từ ${LAY[kind]||'láy'}.`),...[d1,d2].map(d=>d[0]==='+'?opt(d.slice(1),false,`“${g} ${d.slice(1)}” là từ ghép: hai tiếng đều có nghĩa, không lặp âm hay vần.`):opt(d,false,`Tiếng Việt không có từ “${g} ${d}”.`))]),
  view:o=>`<span class="pt time">${g}</span> + ${o?pt(o):BLANK}${o&&o.ok===true?` → <b>${g} ${o.label}</b>`:''}`}));

/* ---------- Giải mã thành ngữ ---------- */
BUILD['thanh-ngu']=()=>quiz('thanh-ngu',([text,ans,mean,d1,d2])=>{
  const end=s=>/[.!?…]$/.test(s)?s:s+'.';
  return {intro:'<p class="ask">Điền từ còn thiếu để hoàn thành câu thành ngữ, tục ngữ.</p>',
    options:shuffle([opt(ans,true,`“${end(text.replace('_',ans))}” ${mean}`),...[d1,d2].map(d=>opt(d,false,`Chưa đúng. Gợi ý: câu này nói về ${lc(mean)}`))]),
    view:o=>end(text.replace('_',o?pt(o):BLANK))};
});

/* ---------- Xếp đoạn văn ---------- */
BUILD['xep-doan']=()=>{
  G.paras=pickK(qrows('xep-doan'),PER['xep-doan']).map(([topic,...s])=>({topic,s}));
  G.n=G.paras.length;
  const init=()=>{if(G.i<G.n)G.order=shuffle(G.paras[G.i].s.map((_,j)=>j));G.placed=[];G.miss=false};init();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const X=G.paras[G.i],done=G.placed.length===X.s.length;
    const para=G.placed.length?G.placed.map(j=>X.s[j]).join(' '):'<span class="fine">Chạm vào câu mở đầu đoạn văn.</span>';
    const rest=G.order.filter(j=>!G.placed.includes(j)).map(j=>`<button class="opt${G.shake===j?' shake':''}" data-act="x" data-j="${j}">${X.s[j]}</button>`).join('');
    $app.innerHTML=bar(G.g,`Đoạn ${G.i+1}/${G.n}`)+`<div class="board">
      <p class="ask">Đề tài: <b>${X.topic}</b>. Chạm vào các câu theo đúng thứ tự để tạo thành đoạn văn.</p>
      <div class="sentence">${para}</div>${done?'':`<div class="opts col">${rest}</div>`}${msgHtml(G.msg)}
      ${done?nextBtn(G.i+1>=G.n,'Đoạn tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{const X=G.paras[G.i],j=+d.j,want=G.placed.length;
    if(j===want){G.placed.push(j);G.total++;if(!G.miss)G.correct++;G.miss=false;G.msg=G.placed.length===X.s.length?{k:'ok',t:'Đoạn văn đã mạch lạc. Bé đọc to cả đoạn nhé.'}:{k:'ok',t:'Câu này đúng vị trí. Câu tiếp theo là câu nào?'}}
    else{G.placed.push(want);G.total++;G.miss=false;G.shake=j;G.msg={k:'bad',t:`${want===0?'Câu này chưa phải câu mở đầu.':'Câu này chưa phải câu tiếp theo.'} Câu đúng ở vị trí này: “${X.s[want]}”`}}
    render()};
  G.onNext=()=>{G.i++;init();G.msg=null};
};

/* ---------- Dàn ý tốc ký (Đảo Viết đoạn) ----------
   Ô dàn ý = đúng câu hỏi "Gợi ý dàn bài" (GOIY) của Phòng thi thử cho cùng đề. Con chạm ý rồi chạm ô; mỗi lần đặt kiểm tra ngay,
   đặt sai thì "Cô sửa giúp" và giải thích. Một đề = 1 câu: đặt đúng hết ngay lần đầu mới được xu. Đồng hồ chỉ đếm, không trừ xu. */
const DY_TL={cay:'Văn tả cây',vat:'Văn tả con vật',nguoi:'Văn tả người',canh:'Văn tả cảnh',dovat:'Văn tả đồ vật',ykien:'Nêu ý kiến',ke:'Văn kể chuyện',camxuc:'Bày tỏ cảm xúc',gioithieu:'Giới thiệu'};
const DY_NUM='①②③④⑤⑥';
let DY_DE=null;  // đề con bấm "Viết bài này ở Phòng thi thử"
// đề Dàn ý ghép cùng mức với Phòng thi thử: Cơ bản ↔ thi-thu, Nâng cao ↔ thi-thu-nc, Thử thách ↔ thi-thu-tt
const dyRow=de=>{for(const k of ['thi-thu','thi-thu-nc','thi-thu-tt']){const r=bank(k).map(x=>x.split('|')).find(x=>x[0]===de);if(r)return {k,r}}return null};
function dyGo(de){const k='thi-thu'+(G.g.l3?'-tt':G.g.nc?'-nc':''),r=bank(k).map(x=>x.split('|')).find(x=>x[0]===de),f=r&&{k,r};
  // không có đề này ở Phòng thi thử: báo lỗi, không tự mở đề khác
  if(!f){G.msg={k:'bad',t:'Đề này chưa có trong Phòng thi thử nên chưa viết được. Em báo bố mẹ hoặc thầy cô nhé.'};return render()}
  DY_DE=de;clearInterval(window.dyTick);location.hash=f.k}
BUILD['dan-y']=()=>{
  if(LV==='-tt')return dyTT();
  const nc=LV==='-nc';  // Nâng cao: ô không hiện câu hỏi gợi ý; xong đề mới hiện để đối chiếu
  const q=(t,s)=>t.replace(/\{s\}/g,s).replace(/\s*\[(tn|gh|ss|lk)\]/g,'');
  G.paras=pickK(qrows('dan-y').filter(f=>GOIY[f[0]]),PER['dan-y']).map(f=>{
    const g=GOIY[f[0]],n=g[2].length,[mo,ket]=GOIY_MAU[g[0]];
    const slots=[{k:'mo',l:'Mở',q:q(mo,g[1])},...g[2].map((t,j)=>({k:String(j+1),l:'Thân '+DY_NUM[j],q:q(t,g[1])})),{k:'ket',l:'Kết',q:q(ket,g[1])}];
    const ideas=[{t:f[1],s:'mo'},...f.slice(2,2+n).map((t,j)=>({t,s:String(j+1)})),{t:f[2+n],s:'ket'},
      ...(f[3+n]||'').split('^').filter(Boolean).map(x=>{const [like,t,why]=x.split('~');return {t,s:'trash',like,why}})];
    return {de:f[0],tl:DY_TL[g[0]]||'',obj:g[1],slots,ideas,order:shuffle(ideas.map((_,j)=>j))}});
  G.n=G.paras.length;
  const init=()=>{G.at={};G.fix=new Set();G.sel=null;G.miss=false;G.t0=Date.now();G.tEnd=null};init();
  const lbl=(X,k)=>k==='trash'?'Ý lạc đề':(X.slots.find(s=>s.k===k)||{}).l;
  const tm=()=>{const s=Math.floor(((G.tEnd||Date.now())-G.t0)/1000);return '⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  clearInterval(window.dyTick);window.dyTick=setInterval(()=>{const el=document.getElementById('dytimer');if(!G||G.g.id.replace(/-(nc|tt)$/,'')!=='dan-y'){clearInterval(window.dyTick);return}if(el&&!G.tEnd)el.textContent=tm()},1000);
  G.view=()=>{
    if(G.i>=G.n){clearInterval(window.dyTick);return renderEnd()}
    const X=G.paras[G.i],done=Object.keys(G.at).length===X.ideas.length;
    const head=bar(G.g,`Đề ${G.i+1}/${G.n}`).replace('<div class="prog">',`<span class="dy-timer${G.tEnd?' done':''}" id="dytimer">${tm()}</span><div class="prog">`);
    const deBox=`<div class="sentence"><span class="tl">${X.tl}</span> ${esc(X.de)}</div>`;
    if(done){
      const li=(j,pre)=>`<li${G.fix.has(j)?' class="fixd"':''}>${pre||''}${esc(X.ideas[j].t)}${G.fix.has(j)?' <span class="fixtag">Cô sửa giúp</span>':''}${nc?`<div class="gq">↳ ${esc((X.slots.find(s=>s.k===X.ideas[j].s)||{}).q||'')}</div>`:''}</li>`;
      const by=k=>X.ideas.map((o,j)=>o.s===k?j:-1).filter(j=>j>=0);
      $app.innerHTML=head+`<div class="board dy">${deBox}${msgHtml(G.msg)}
        <p class="ask">${nc?'Dàn ý hoàn chỉnh, kèm câu hỏi gợi ý của từng ô:':'Dàn ý hoàn chỉnh (giống bố cục gợi ý ở Phòng thi thử):'}</p>
        <div class="outline">
          <div class="ol"><b>Mở</b><ul>${by('mo').map(j=>li(j)).join('')}</ul></div>
          <div class="ol"><b>Thân</b><ul>${X.slots.filter(s=>/^\d$/.test(s.k)).map(s=>by(s.k).map(j=>li(j,DY_NUM[+s.k-1]+' ')).join('')).join('')}</ul></div>
          <div class="ol"><b>Kết</b><ul>${by('ket').map(j=>li(j)).join('')}</ul></div>
          <div class="ol trash"><b>🗑 Ý lạc đề, vì sao?</b><ul class="why">${by('trash').map(j=>`<li><s>${esc(X.ideas[j].t)}</s> → ${esc(X.ideas[j].why)}</li>`).join('')}</ul></div>
        </div>
        <div class="actions"><button class="${G.i+1>=G.n?'primary':'ghost'}" data-act="next">${G.i+1>=G.n?'Xem kết quả':'Đề tiếp theo'}</button><button class="${G.i+1>=G.n?'ghost':'primary'}" data-act="x" data-op="write">✍️ Viết bài này ở Phòng thi thử</button></div>
        <p class="fine">Mở Phòng thi thử với đúng đề này; ô gợi ý ở đó có cùng các câu hỏi Mở · Thân · Kết.</p></div>`;
      return;
    }
    const pool=X.order.filter(j=>!(j in G.at)).map(j=>`<button class="idea${G.sel===j?' sel':''}${G.shake===j?' shake':''}" data-act="x" data-op="pick" data-j="${j}" aria-pressed="${G.sel===j}">${esc(X.ideas[j].t)}</button>`).join('');
    const slot=s=>{const got=X.ideas.map((o,j)=>j).filter(j=>G.at[j]===s.k);
      return `<button class="slot${G.sel!=null?' now':''}${s.k==='trash'?' trash':''}" data-act="x" data-op="put" data-s="${s.k}">${s.l?`<span class="sl">${s.l}</span>`:''}${nc&&s.k!=='trash'?'':`<span class="sq">${esc(s.q)}</span>`}${got.map(j=>`<span class="chipx${G.fix.has(j)?' fixd':''}">${s.k==='trash'?'<s>':''}${esc(X.ideas[j].t)}${s.k==='trash'?'</s>':''}</span>`).join('')}${s.k==='trash'||!got.length?`<span class="drop">${s.k==='trash'?'Thả ý lạc đề vào đây':'Thả ý vào đây'}</span>`:''}</button>`};
    $app.innerHTML=head+`<div class="board dy">${deBox}
      ${nc?'<p class="ask"><b>Kéo</b> từng ý thả vào ô. Mức Nâng cao: ô <b>không có câu hỏi gợi ý</b>. Tự nghĩ xem mỗi ô cần ý gì: tả bao quát trước, rồi đến chi tiết, hoạt động. Cẩn thận với những ý <b>nghe rất giống</b> nhưng lạc đề.</p>':`<p class="ask"><b>Kéo</b> một ý thả vào ô gợi ý hợp với nó (hoặc chạm ý rồi chạm ô). Cẩn thận: có những ý <b>nghe rất giống</b> nhưng lạc đề, hãy bỏ vào <b>Ý lạc đề</b>.</p>`}
      <div class="pool">${pool}</div>${msgHtml(G.msg)}
      <div class="dysecs">${[['Mở',X.slots.filter(t=>t.k==='mo').map(t=>({...t,l:''}))],['Thân',X.slots.filter(t=>/^\d$/.test(t.k)).map(t=>({...t,l:DY_NUM[+t.k-1]}))],['Kết',X.slots.filter(t=>t.k==='ket').map(t=>({...t,l:''}))],['🗑 Ý lạc đề',[{k:'trash',l:'',q:`Ý không nói đúng ${X.obj} của đề này`}]]].map(([h,ss])=>`<section class="dysec${ss[0].k==='trash'?' trash':''}"><h4>${h}</h4><div class="slots${ss.length>1?' many':''}">${ss.map(slot).join('')}</div></section>`).join('')}</div>
      ${nc?'':`<p class="fine">Các câu hỏi trong ô giống hệt phần “Gợi ý dàn bài” khi con viết đề này ở Phòng thi thử.</p>`}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{const X=G.paras[G.i];
    if(d.op==='write'){dyGo(X.de);return}
    if(d.op==='pick'){G.sel=G.sel===+d.j?null:+d.j;if(G.msg&&G.msg.k==='info')G.msg=null;return render()}
    if(G.sel==null){G.msg={k:'info',t:'Chạm vào một ý trước, rồi mới chạm vào ô.'};return render()}
    const j=G.sel,o=X.ideas[j],s=d.s;G.sel=null;G.at[j]=o.s;
    if(o.s===s)G.msg={k:'info',t:`Đúng ô “${lbl(X,s)}”. Kéo ý tiếp theo nhé.`};
    else{G.miss=true;G.fix.add(j);G.shake=j;
      const right=s!=='trash'?X.ideas.find(x=>x.s===s):null,rt=right?` Ý đúng cho ô “${lbl(X,s)}”: “${esc(right.t)}”`:'';
      G.msg={k:'bad',t:o.s==='trash'?`${esc(o.why)} Đây là ý lạc đề, cô bỏ giúp vào “Ý lạc đề”.${rt}`
        :s==='trash'?`Ý này không lạc đề: nó trả lời đúng câu hỏi của ô “${lbl(X,o.s)}”, cô đặt giúp vào đó.`
        :`Ý này hợp với ô “${lbl(X,o.s)}” hơn${nc?'':` (${esc((X.slots.find(x=>x.k===o.s)||{}).q)})`}, cô đặt giúp vào đó.`}}
    if(Object.keys(G.at).length===X.ideas.length){G.tEnd=Date.now();G.total++;
      if(!G.miss){G.correct++;G.msg={k:'ok',t:`Dàn ý chuẩn, không sai ô nào! (${tm().slice(2)})`}}
      else if(G.msg.k!=='bad')G.msg={k:'info',t:'Xong dàn ý. Xem lại những chỗ cô sửa giúp nhé.'}}
    render()};
  G.onNext=()=>{G.i++;init();G.msg=null};
};

/* Dàn ý tốc ký mức Thử thách: con tự viết một ý cho mỗi ô (Mở, Thân, Kết), Cô Chấm AI chấm theo 3 ý của DY_RUB.
   Bấm "Xem gợi ý" thì hiện câu hỏi dẫn ý, nhưng lượt đó xu tính tối đa 2/3 điểm. Mỗi đề chỉ thưởng xu lần đầu làm. */
const DY_RUB='Đúng đề: mọi ý đều nói về đúng đối tượng, đúng yêu cầu của đề~Đủ bố cục và đúng chỗ: ý Mở giới thiệu, các ý Thân theo trình tự hợp lý, ý Kết nêu cảm xúc hoặc ý kiến~Ý cụ thể, có chi tiết, hình ảnh riêng, không chung chung';
function dyTT(){
  const q=(t,s)=>t.replace(/\{s\}/g,s).replace(/\s*\[(tn|gh|ss|lk)\]/g,'');
  G.paras=pickK(qrows('dan-y').filter(f=>GOIY[f[0]]),2).map(f=>{const g=GOIY[f[0]],[mo,ket]=GOIY_MAU[g[0]];
    return {de:f[0],tl:DY_TL[g[0]]||'',slots:[{k:'mo',l:'Mở',q:q(mo,g[1])},...g[2].map((t,j)=>({k:String(j+1),l:'Thân '+DY_NUM[j],q:q(t,g[1])})),{k:'ket',l:'Kết',q:q(ket,g[1])}]}});
  G.n=G.paras.length;
  const init=()=>{G.txt={};G.hint=false;G.res=null;G.wait=false;G.err=''};init();
  const lk='dcv-dytt-'+(me&&me.code||'guest');
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const X=G.paras[G.i],R=G.res;
    const deBox=`<div class="sentence"><span class="tl">${X.tl}</span> ${esc(X.de)}</div>`;
    let body;
    if(R){const yh=R.y.map((y,i)=>`<div class="tly ${y.diem>=1?'ok':y.diem>0?'half':'no'}"><b>${y.diem>=1?'✓':y.diem>0?'½':'✗'}</b><span><i>${esc(DY_RUB.split('~')[i]||'')}</i><br>${esc(y.nhan_xet)}</span></div>`).join('');
      body=`<div class="tlres"><div class="tlsc">Cô Chấm AI: ${String(R.score).replace('.',',')} / 3 ý</div>${yh}${R.tong?`<p class="aitong">${esc(R.tong)}</p>`:''}</div>
        <p class="ask">Dàn ý của em, kèm câu hỏi gợi ý để đối chiếu:</p>
        <div class="outline">${X.slots.map(s=>`<div class="ol"><b>${s.l}</b><ul><li>${esc(G.txt[s.k]||'')}<div class="gq">↳ ${esc(s.q)}</div></li></ul></div>`).join('')}</div>
        ${msgHtml(G.msg)}<div class="actions"><button class="${G.i+1>=G.n?'primary':'ghost'}" data-act="next">${G.i+1>=G.n?'Xem kết quả':'Đề tiếp theo'}</button><button class="${G.i+1>=G.n?'ghost':'primary'}" data-act="x" data-op="write">✍️ Viết bài này ở Phòng thi thử</button></div>`}
    else body=`<p class="ask">Tự viết dàn ý: mỗi ô <b>một ý ngắn</b> (một câu hoặc một cụm từ). Cô Chấm AI sẽ xem ý có đúng đề, đúng chỗ, cụ thể không.</p>
        <div class="tt-dy">${X.slots.map(s=>`<label><span class="sl">${s.l}</span>${G.hint?`<span class="gq">↳ ${esc(s.q)}</span>`:''}<textarea rows="2" data-k="${s.k}" placeholder="Ý ${s.l}…"${G.wait?' disabled':''}>${esc(G.txt[s.k]||'')}</textarea></label>`).join('')}</div>
        ${G.err?`<div class="msg weak"><span>${esc(G.err)}</span></div>`:''}
        <p class="fine">Mức Thử thách không có câu hỏi gợi ý. Bí quá thì bấm “Xem gợi ý” (lượt này không được thưởng điểm tối đa).</p>
        <div class="actions"><button class="primary" data-act="x" data-op="send"${G.wait?' disabled':''}>${G.wait?'Cô Chấm AI đang đọc…':'Nộp cho Cô Chấm'}</button>${G.hint?'':'<button class="ghost" data-act="x" data-op="hint">Xem gợi ý</button>'}</div>`;
    $app.innerHTML=bar(G.g,`Đề ${G.i+1}/${G.n}`)+`<div class="board dy">${deBox}${body}</div>`;
    $app.querySelectorAll('.tt-dy textarea').forEach(t=>t.addEventListener('input',()=>{G.txt[t.dataset.k]=t.value}));
  };
  G.onAct=async d=>{const X=G.paras[G.i];if(!X)return;
    if(d.op==='write'){dyGo(X.de);return}
    if(d.op==='hint'){G.hint=true;return render()}
    if(d.op!=='send'||G.wait||G.res)return;
    const miss=X.slots.filter(s=>(G.txt[s.k]||'').trim().length<4);
    if(miss.length){G.err=`Em viết thêm ý cho ô: ${miss.map(s=>s.l).join(', ')}.`;return render()}
    G.wait=true;G.err='';render();
    const p=`Đề: ${X.de}\nCâu hỏi dẫn ý của từng ô (để cô đối chiếu): ${X.slots.map(s=>s.l+': '+s.q).join(' | ')}`;
    const text=X.slots.map(s=>s.l+': '+G.txt[s.k].trim()).join('\n');
    try{const r=await call('tlgrade',{game:G.g.id,p,q:'Lập dàn ý ngắn cho đề trên: mỗi ô Mở, Thân, Kết viết một ý.',rub:DY_RUB,text});G.res=r;
      const sc=G.hint?Math.min(r.score,2):r.score,done=new Set(LS.get(lk,[])||[]);
      if(r.score>=2)G.correct++;
      if(!done.has(X.de)&&sc>0)xuAdd(Math.round(sc*10),`Cô Chấm: ${String(r.score).replace('.',',')}/3 điểm${G.hint?' (đã xem gợi ý)':''}`);
      done.add(X.de);LS.set(lk,[...done])}
    catch(e){G.err=e.message}
    G.wait=false;render()};
  G.onNext=()=>{G.total++;G.i++;init()};
}

/* ---------- Bắc cầu vồng (Đảo Cảm thụ) ----------
   Khung Mở – Tìm – Thấy – Hiểu – Cảm – Kết. Cơ bản: Mở và Kết đặt sẵn, con ghép 4 nhịp giữa (có gợi ý trong ô).
   Nâng cao: con ghép cả 6 nhịp, không có gợi ý, mỗi nhịp 2 mảnh bẫy. Mỗi nhịp kiểm tra ngay như Xếp đoạn văn:
   chọn sai thì máy đặt mảnh đúng ("Cô sửa giúp") và giải thích. Một đoạn = 1 câu khi tính xu. */
const CV_GEN={  // bẫy chung (cùng cụm nối và độ dài với ngân hàng), dùng khi đoạn không có bẫy riêng cho nhịp đó
  mo:['Hôm ấy, cô giáo giao cho cả lớp một bài tập về nhà khá khó, và em phải ngồi viết về hai câu thơ này đến tận khuya mới xong, mắt díp cả lại.','Câu mở kể chuyện làm bài, chưa giới thiệu hai câu thơ và ấn tượng của em.'],
  tim:['Câu trả lời nằm ở chỗ hai câu thơ có thật nhiều từ ngữ hay và nhiều hình ảnh đẹp, đọc lên nghe rất êm tai, khiến ai đọc cũng thấy thích.','Nói chung chung: nhịp Tìm phải gọi đúng biện pháp (so sánh, nhân hóa, điệp từ) hoặc chỉ ra từ ngữ đặc sắc.'],
  thay:['Theo những vần thơ ấy, em đọc đi đọc lại nhiều lần nhưng vẫn không tưởng tượng ra được hình ảnh nào, chỉ thấy những con chữ nằm im trên trang giấy.','Nhịp Thấy phải tả lại hình ảnh, âm thanh hiện ra trong đầu em khi đọc thơ.'],
  hieu:['Bức tranh ấy giúp em hiểu rằng hai câu thơ rất hay, rất đẹp, và em rất thích hai câu thơ này vì đọc lên nghe thật êm tai.','Lời khen chung chung: nhịp Hiểu phải nói tác giả muốn ca ngợi, gửi gắm điều gì.'],
  cam:['Hiểu được điều đó, em xúc động đến mức òa khóc nức nở suốt cả buổi tối, không sao nín được, đến nỗi cả nhà phải dỗ dành mãi.','Cảm xúc quá đà, nghe không thật. Nhịp Cảm cần cảm xúc chân thành, vừa phải và có lý do.'],
  ket:['Tóm lại, hai câu thơ đã sử dụng biện pháp tu từ rất hay và hiệu quả, giúp câu thơ thêm sinh động, hấp dẫn người đọc.','Câu kết chỉ nhắc lại nhịp Tìm. Câu kết cần đọng lại cảm xúc, suy nghĩ hoặc điều em mong muốn.']};
const CV_HINT={mo:'Giới thiệu hai câu thơ và ấn tượng chung',tim:'Tác giả dùng biện pháp gì, từ ngữ nào hay?',thay:'Em tưởng tượng thấy hình ảnh gì?',hieu:'Tác giả muốn nói điều gì, gửi tình cảm gì?',cam:'Em cảm thấy thế nào, vì sao?',ket:'Khẳng định lại, em mong muốn hay hứa điều gì?'};
const CV_OK={mo:'Câu mở giới thiệu câu thơ và ấn tượng chung.',tim:'Nhịp Tìm gọi đúng biện pháp, từ ngữ đặc sắc.',thay:'Nhịp Thấy nói hình ảnh hiện ra trong đầu em.',hieu:'Nhịp Hiểu nói điều tác giả muốn gửi gắm.',cam:'Nhịp Cảm nói cảm xúc thật của em, có lý do.',ket:'Câu kết khẳng định lại và nói điều em mong muốn.'};
const CV_ALL=['mo','tim','thay','hieu','cam','ket'];
BUILD['bac-cau']=()=>{
  const nc=!!(G.g.nc||G.g.l3),  // Thử thách: đủ 6 nhịp như Nâng cao, bẫy riêng mọi nhịp
  steps=nc?CV_ALL:['tim','thay','hieu','cam'];
  G.paras=pickK(qrows('bac-cau'),PER['bac-cau']).map(([poem,by,...f])=>{const X={poem,by,traps:{}};CV_ALL.forEach((k,j)=>X[k]=f[j]);
    (f[6]||'').split('^').filter(Boolean).forEach(t=>{const [k,s,w]=t.split('~');(X.traps[k]=X.traps[k]||[]).push({t:s,why:w})});return X});
  G.n=G.paras.length;
  // mảnh cho nhịp đang chờ: mảnh đúng + bẫy (Cơ bản 1, Nâng cao 2) + mảnh đúng của nhịp khác chưa đặt, tối đa 4 mảnh
  const opts=()=>{const X=G.paras[G.i],s=steps[G.k],own=X.traps[s]||[],gen={t:CV_GEN[s][0],why:CV_GEN[s][1]};
    const traps=(nc?[...own,gen]:[own[0]||gen]).slice(0,2).map(o=>({t:o.t,why:o.why,kind:'trap'}));
    const others=shuffle(steps.slice(G.k+1)).map(k=>({t:X[k],kind:'step',step:k}));
    const list=[{t:X[s],kind:'ok'},...traps,...others].slice(0,4);
    if(list.length<3&&!traps.some(o=>o.t===gen.t))list.push({t:gen.t,why:gen.why,kind:'trap'});
    G.opts=shuffle(list)};
  const init=()=>{G.k=0;G.res={};G.miss=false;if(G.i<G.n)opts()};init();
  const plank=(X,s,j)=>{const r=G.res[s],now=G.k===j&&!r,txt=r?`<div class="txt">${esc(X[s])}</div>`:!nc?`<div class="phint">${CV_HINT[s]}</div>`:'';
    return `<div class="plank k-${s}${r==='ok'?' done':r?' fix':''}${now?' now':''}"><div class="lb"><i>${j+1-(nc?1:0)}</i>${NHIP[s]}</div>${r&&r!=='ok'?'<span class="fixtag">Cô sửa giúp</span>':''}${txt}</div>`};
  const end=(X,s)=>{const pre=!nc,r=pre?'ok':G.res[s],j=steps.indexOf(s),now=!pre&&G.k===j&&!r;
    return `<div class="endrow k-mk${r==='ok'?' done':r?' fix':''}${now?' now':''}"><div class="lb">${NHIP[s]} · chân cầu</div>${r?`<div class="txt">${esc(X[s])}</div>`:''}${pre?'<span class="pre">Đặt sẵn</span>':r&&r!=='ok'?'<span class="fixtag">Cô sửa giúp</span>':''}</div>`};
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const X=G.paras[G.i],done=G.k>=steps.length,mid=['tim','thay','hieu','cam'];
    const poem=X.poem.split('/').map(esc).join('<br>');
    const opt=done?'':`<p class="ask">Chạm vào mảnh ghép đúng cho nhịp <b>${NHIP[steps[G.k]]}</b>.</p><div class="opts col">${G.opts.map((o,j)=>`<button class="opt" data-act="x" data-j="${j}">${esc(o.t)}</button>`).join('')}</div>`;
    const para=done?`<p class="ask">Cây cầu vồng đã bắc xong. Bé đọc to cả đoạn văn nhé:</p><div class="para">${CV_ALL.map(k=>`<mark class="k-${k==='mo'||k==='ket'?'mk':k}">${esc(X[k])}</mark>`).join(' ')}</div>
      <div class="khung">Nhớ khung: ${CV_ALL.map(nhTag).join('→')}</div>`:'';
    $app.innerHTML=bar(G.g,`Đoạn ${G.i+1}/${G.n}`)+`<div class="board">
      <div class="sentence"><div class="poem">${poem}<div class="by">${esc(X.by)}</div><div class="q">Viết đoạn văn ngắn nêu cảm nhận của em về hai câu thơ.</div></div></div>
      <div class="khung">Khung cảm thụ: ${CV_ALL.map(nhTag).join('→')}</div>
      ${end(X,'mo')}<div class="bridge">${mid.map(s=>plank(X,s,steps.indexOf(s))).join('')}</div>${end(X,'ket')}
      ${done?msgHtml(G.msg)+para:opt+msgHtml(G.msg)}
      ${done?nextBtn(G.i+1>=G.n,'Đoạn tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{const X=G.paras[G.i],s=steps[G.k],o=G.opts[+d.j];if(!o)return;G.total++;
    if(o.kind==='ok'){G.res[s]='ok';G.correct++;const last=G.k+1>=steps.length;G.msg={k:'ok',t:CV_OK[s]+(last?' Cây cầu vồng đã bắc xong!':` Giờ tới nhịp ${NHIP[steps[G.k+1]]}.`)}}
    else{G.res[s]='fix';
      const why=o.kind==='step'?`Mảnh này thuộc nhịp ${NHIP[o.step]}, chưa phải nhịp ${NHIP[s]}.`:o.why;
      G.msg={k:'bad',t:`${esc(why)} Cô đặt mảnh đúng: “${esc(X[s])}”`}}
    G.k++;if(G.k<steps.length)opts();render()};
  G.onNext=()=>{G.i++;init();G.msg=null};
};

/* ---------- Hang tiếng vọng (Đảo Tu từ: điệp từ, điệp ngữ) ----------
   T: bước 1 chạm vào từ ngữ được lặp lại, bước 2 chọn tác dụng. L: điệp ngữ hay lỗi lặp từ. D: điền một từ vào mọi chỗ trống. */
const DN_GEN=[['Làm cho câu dài hơn, đủ chữ.','Điệp từ, điệp ngữ không dùng để kéo dài câu mà để nhấn mạnh.'],['Vì người viết quên nên nhắc lại.','Đây là lặp lại có chủ ý, để nhấn mạnh ý hoặc cảm xúc.']];
const dnNorm=w=>w.toLowerCase().replace(/[.,!?;:“”"()…]/g,'');
// tách câu thành từng tiếng, đánh dấu các tiếng thuộc từ ngữ được lặp
function dnToks(text,phrase){const ph=phrase.toLowerCase().split(' '),out=[];
  text.split('/').forEach((line,li)=>{if(li)out.push({br:true});line.split(/\s+/).filter(Boolean).forEach(w=>out.push({w,n:dnNorm(w)}))});
  const T=out.filter(t=>!t.br);for(let k=0;k+ph.length<=T.length;k++)if(ph.every((w,j)=>T[k+j].n===w))for(let j=0;j<ph.length;j++)T[k+j].hit=true;
  return out}
// tô cả cụm lặp trong một khung (các tiếng liền nhau gộp lại)
function dnMark(text,phrase,cls){let out='',open=false;
  dnToks(text,phrase).forEach(t=>{if(t.br){if(open){out+='</span>';open=false}out+='<br>';return}
    if(t.hit&&!open){out+=(out&&!out.endsWith('<br>')?' ':'')+`<span class="${cls}">`;open=true}else if(!t.hit&&open){out+='</span> ';open=false}else if(out&&!out.endsWith('<br>')&&!out.endsWith('">'))out+=' ';
    out+=esc(t.w)});
  return out+(open?'</span>':'')}
BUILD['diep-ngu']=()=>{
  G.qsx=pickK(qrows('diep-ngu'),PER['diep-ngu']);G.n=G.qsx.length;
  const init=()=>{G.ph=0;G.tried=[];G.miss=false;G.done=false;G.info=null;
    const R=G.qsx[G.i];if(!R)return;
    if(R[0]==='T'){const own=(R[6]||'').split('^').filter(Boolean).map(x=>x.split('~'));const pool=[...own,...shuffle(DN_GEN)].slice(0,2);
      G.opts=shuffle([{t:R[5],ok:true},...pool.map(([t,why])=>({t,why}))])}
    else if(R[0]==='D'){G.opts=shuffle([{t:R[2],ok:true},...R[3].split('^').map(x=>{const [t,why]=x.split('~');return {t,why}})])}
    else G.opts=[{t:'🔊 Điệp từ, điệp ngữ: nhấn mạnh',v:'d'},{t:'✂️ Lặp từ thừa: cần sửa',v:'l'}]};
  init();
  const optBtns=()=>`<div class="opts ${G.qsx[G.i][0]==='L'?'two':'col'}">${G.opts.map((o,j)=>`<button class="opt${G.tried.includes(j)?' miss':''}" data-act="x" data-j="${j}"${G.tried.includes(j)?' disabled':''}>${esc(o.t)}</button>`).join('')}</div>`;
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.qsx[G.i],k=R[0];let body='';
    if(k==='T'){const kind=R[4]==='tu'?'điệp từ':'điệp ngữ';
      const words=G.ph===0?dnToks(R[1],R[3]).map((t,j)=>t.br?'<br>':`<button class="chunk${G.tried.includes('w'+j)?' miss':''}" data-act="x" data-w="${j}">${esc(t.w)}</button>`).join(' ').replace(/ <br> /g,'<br>'):dnMark(R[1],R[3],'echo');
      body=`<div class="steps2"><span class="st ${G.ph>0?'ok':'now'}">1 · Nghe tiếng vọng${G.ph>0?' ✓':''}</span><span class="st ${G.done?'ok':G.ph===1?'now':''}">2 · Vì sao lặp lại?${G.done?' ✓':''}</span></div>
        ${G.ph===0?'<p class="ask">Chạm vào từ ngữ được <b>lặp lại</b> để nhấn mạnh.</p>':''}
        <div class="sentence poem">${words}<div class="by">${esc(R[2])}</div></div>
        ${G.ph===0?msgHtml(G.msg):`${G.info?msgHtml(G.info):''}<p class="ask">${cap(kind)} “${esc(R[3])}” giúp nhấn mạnh điều gì?</p>${G.done?`<div class="opts col"><span class="pt good">${esc(R[5])}</span></div>`:optBtns()}${G.msg&&!G.msg.s1?msgHtml(G.msg):''}`}`}
    else if(k==='L'){
      body=`<p class="ask">Câu này lặp từ để <b>nhấn mạnh</b> (điệp từ, điệp ngữ) hay lặp từ <b>thừa</b> cần sửa?</p>
        <div class="sentence">${dnMark(R[1],R[3],'rep')}</div>${G.done?'':optBtns()}${msgHtml(G.msg)}${G.done?`<div class="fine-cmp">${esc(R[5])}</div>`:''}`}
    else{const P=R[1].split('___'),w=R[2];
      // chữ điền viết hoa khi đứng đầu câu, viết thường khi ở giữa câu
      const fill=P.map((p,i)=>esc(p)+(i<P.length-1?(G.done?`<span class="echo">${esc(/(^|[.!?]\s*)$/.test(p)?cap(w):lc(w))}</span>`:'<span class="blank">?</span>'):'')).join('');
      body=`<p class="ask">Chọn <b>một từ</b> điền vào tất cả chỗ trống để câu hay hơn (tạo điệp từ).</p>
        <div class="sentence">${fill}</div>${G.done?'':optBtns()}${msgHtml(G.msg)}`}
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board">${body}${G.done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
  };
  G.onAct=d=>{const R=G.qsx[G.i],k=R[0];
    if(k==='T'&&G.ph===0){const T=dnToks(R[1],R[3]),t=T[+d.w];if(!t||t.br)return;
      if(t.hit){G.ph=1;G.msg=null;G.info={k:'ok',t:`${R[4]==='tu'?'Từ':'Cụm từ'} “${esc(R[3])}” được lặp lại: đó là <b>${R[4]==='tu'?'điệp từ':'điệp ngữ'}</b>.`};G.msg={k:'ok',t:'',s1:true}}  // s1: tin nhắn tính xu của bước 1, không hiện (đã có dòng G.info)
      else if(T.filter(x=>x.n===t.n).length>1){G.msg={k:'info',t:`Từ “${esc(t.w)}” có lặp lại, nhưng chưa phải từ ngữ tác giả muốn nhấn mạnh. Tìm từ ngữ được lặp lại nhiều, ở các vế giống nhau.`}}
      else{G.miss=true;G.tried.push('w'+d.w);G.msg={k:'bad',t:`Từ “${esc(t.w)}” chỉ xuất hiện một lần. Hãy tìm từ ngữ xuất hiện nhiều lần.`}}
      return render()}
    const j=+d.j,o=G.opts[j];if(!o||G.done)return;
    if(k==='L'){const ok=o.v===R[2];if(!ok)G.miss=true;G.done=true;G.msg={k:ok?'ok':'bad',t:(ok?'':`Đây là ${R[2]==='d'?'điệp từ, điệp ngữ dùng đúng':'lỗi lặp từ thừa'}. `)+esc(R[4])};return render()}
    if(o.ok){G.done=true;G.msg={k:'ok',t:k==='D'?esc(R[4]):'Tác dụng đúng rồi. Bé đọc to câu văn để nghe “tiếng vọng” nhé.'}}
    else{G.miss=true;G.tried.push(j);G.msg={k:'bad',t:esc(o.why)}}
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
};

/* ---------- Thợ lặn tìm ngọc (Đảo Cảm thụ, nhịp Tìm) ----------
   Cơ bản: bước 1 chạm vào viên ngọc (từ ngữ đắt nhất), bước 2 so câu sỏi với câu ngọc rồi chọn lý do; xong câu nhận câu mẫu nhịp Tìm.
   Nâng cao: chọn viên ngọc trong ba từ đều đặt vừa chỗ trống. */
const TL_GEN=[['Vì từ đó có hai tiếng nên câu văn dài và hay hơn.','Từ đắt không phải vì dài hơn, mà vì nó gợi ra hình ảnh, âm thanh rõ hơn.'],['Vì từ đó đứng ở đầu câu văn.','Vị trí trong câu không làm nên viên ngọc. Hãy nghĩ xem từ đó gợi ra điều gì.']];
const tlChunks=s=>s.split('#').map(l=>l.split('/').map(c=>c.trim()).filter(Boolean).map(c=>({gem:/^\*[^*]+\*[.,;:!?…]*$/.test(c),t:c.replace(/\*/g,'')})));
const tlGem=s=>(s.match(/\*([^*]+)\*/)||[])[1]||'';
const tlMark=(s,cls)=>esc(s.replace(/\s*\/\s*/g,' ').replace(/\s*#\s*/g,'\n')).replace(/\*([^*]+)\*/g,`<span class="${cls}">$1</span>`).replace(/\n/g,'<br>');
BUILD['tho-lan']=()=>{
  const nc=LV!=='';  // Nâng cao và Thử thách dùng chung dạng điền chỗ trống (Thử thách: 3 hòn sỏi)
  G.qsx=pickK(qrows('tho-lan'),PER['tho-lan']);G.n=G.qsx.length;G.bag=[];
  const init=()=>{G.ph=0;G.tried=[];G.miss=false;G.done=false;const R=G.qsx[G.i];if(!R)return;
    if(nc)G.opts=shuffle([{t:R[2],ok:true},...R[3].split('^').map(x=>{const [t,why]=x.split('~');return {t,why}})]);
    else{const own=(R[4]||'').split('^').filter(Boolean).map(x=>x.split('~'));const pool=[...own,...shuffle(TL_GEN)].slice(0,2);
      G.opts=shuffle([{t:R[3],ok:true},...pool.map(([t,why])=>({t,why}))])}};
  init();
  const bagHtml=()=>`<div class="bag">Túi ngọc: ${Array.from({length:G.n},(_,j)=>`<i class="gem${j<G.bag.length?'':' off'}"${j<G.bag.length?` title="${esc(G.bag[j])}"`:''}>◆</i>`).join('')}</div>`;
  const optBtns=()=>`<div class="opts${nc?'':' col'}">${G.opts.map((o,j)=>`<button class="opt${G.tried.includes(j)?' bad':''}" data-act="x" data-j="${j}"${G.tried.includes(j)?' disabled':''}>${esc(o.t)}</button>`).join('')}</div>`;
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.qsx[G.i];let body;
    if(nc){const [s,by,gem]=R,P=s.split('___');
      const fill=esc(P[0])+(G.done?`<span class="pearl">${esc(gem)}</span>`:'<span class="blank tl">?</span>')+esc(P.slice(1).join('___'));
      body=`<div class="steps2"><span class="st ${G.done?'ok':'now'}">Chọn ngọc đặt vào chỗ trống${G.done?' ✓':''}</span></div>
        ${G.done?'':`<p class="ask">Cả ${G.opts.length===4?'bốn':'ba'} từ đều đặt vừa chỗ trống. Chạm vào <b>viên ngọc</b>: từ gợi hình ảnh, âm thanh rõ nhất.</p>`}
        <div class="sentence poem">${fill}<div class="by">${esc(by)}</div></div>${G.done?'':optBtns()}${msgHtml(G.msg)}${G.done?bagHtml():''}`}
    else{const [s,by,soi,,,,tim]=R,gem=tlGem(s);
      const st=`<div class="steps2"><span class="st ${G.ph>0?'ok':'now'}">1 · Lặn tìm ngọc${G.ph>0?' ✓':''}</span><span class="st ${G.done?'ok':G.ph===1?'now':''}">2 · Soi ngọc${G.done?' ✓':''}</span></div>`;
      if(G.ph===0){let n=0;
        const words=tlChunks(s).map(L=>L.map(c=>{const j=n++,x=G.tried.includes('c'+j);return `<button class="chunk${x?' miss':''}" data-act="x" data-c="${j}"${x?' disabled':''}>${esc(c.t)}</button>`}).join(' ')).join('<br>');
        body=st+`<div class="sea"><span class="dv" aria-hidden="true">🤿</span><span>Dưới câu văn có <b>1 viên ngọc</b>: từ ngữ “đắt” nhất, gợi hình ảnh, âm thanh rõ nhất. Còn lại là sỏi.</span></div>
          <div class="sentence poem">${words}<div class="by">${esc(by)}</div></div>${msgHtml(G.msg)}${bagHtml()}`}
      else{const timH=esc(tim).split(`“${esc(gem)}”`).join(`<b>“${esc(gem)}”</b>`);
        body=st+`<div class="sentence poem">${tlMark(s,'pearl')}<div class="by">${esc(by)}</div></div>
          <div class="swap"><div class="sw-h">Thử thay viên ngọc bằng hòn sỏi</div><div class="sw-r"><span class="sw-l">Sỏi</span><span>${tlMark(soi,'soi')}</span></div><div class="sw-r gem-r"><span class="sw-l">Ngọc</span><span>${tlMark(s,'gm')}</span></div></div>
          ${G.done?msgHtml(G.msg)+`<div class="tim-card"><div class="lb">${nhTag('tim')} Bé có thể viết vào bài cảm thụ</div>${timH}</div>`+bagHtml()
            :`<p class="ask">Vì sao “${esc(gem)}” là viên ngọc?</p>${optBtns()}${G.msg&&!G.msg.s1?msgHtml(G.msg):''}`}`}}
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board">${body}${G.done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
  };
  G.onAct=d=>{const R=G.qsx[G.i];if(!R||G.done)return;
    if(!nc&&G.ph===0){if(d.c==null)return;const C=tlChunks(R[0]).flat(),c=C[+d.c];if(!c)return;
      if(c.gem){G.ph=1;G.msg={k:'ok',t:'',s1:true}}  // s1: tin nhắn tính xu của bước 1, không hiện
      else{G.miss=true;G.tried.push('c'+d.c);G.msg={k:'bad',t:`“${esc(c.t)}” chưa phải viên ngọc. ${esc(R[5])}`}}
      return render()}
    const j=+d.j,o=G.opts[j];if(!o)return;
    if(o.ok){G.done=true;G.bag.push(nc?R[2]:tlGem(R[0]));G.msg={k:'ok',t:esc(nc?R[4]:R[3])}}
    else{G.miss=true;G.tried.push(j);G.msg={k:'bad',t:esc(o.why)}}
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
};

/* ---------- Mở khóa bí mật (Đảo Cảm thụ, nhịp Hiểu) ----------
   Mở lần lượt 3 ổ khóa: Biện pháp, Hình ảnh, Tác dụng; mở đủ thì ba mảnh ghép thành câu nhịp Hiểu.
   Nâng cao: câu có hai biện pháp, ổ dành cho một hình ảnh; chìa gần đúng (≈) là của biện pháp còn lại. */
const MK_BP={ss:'So sánh',nh:'Nhân hóa',dn:'Điệp từ, điệp ngữ'};
const MK_ASK2={ss:'cái gì được so sánh với cái gì?',nh:'sự vật nào được tả như con người?',dn:'từ ngữ nào được lặp lại?'};
const MK_GEN='Làm câu văn sinh động, hấp dẫn hơn.~Câu này đúng với mọi câu văn có biện pháp tu từ. Chìa đúng phải nói rõ hình ảnh hiện ra thế nào.';
const mkMark=s=>esc(s).replace(/\*([^*]+)\*/g,'<span class="pearl">$1</span>');
const mkHieu=s=>esc(s).replace(/\[([^\]]+)\]/g,'<u>$1</u>');
const mkOpts=(ok,bad)=>shuffle([{t:ok,ok:true},...bad.split('^').filter(Boolean).map(x=>{const [t,why]=x.split('~');return {t:t.replace(/^≈/,''),why,weak:t.startsWith('≈')}})]);
BUILD['mo-khoa']=()=>{
  const nc=LV!=='';  // Nâng cao và Thử thách: câu hai biện pháp, có chìa gần đúng
  G.qsx=pickK(qrows('mo-khoa'),PER['mo-khoa']);G.n=G.qsx.length;G.keys=0;
  const init=()=>{G.k=0;G.tried=[];G.miss=false;G.done=false;const R=G.qsx[G.i];if(!R)return;
    G.locks=[['ss','nh','dn'].map(b=>({t:MK_BP[b],ok:b===R[2],b,weak:nc&&b===R[11]})),mkOpts(R[4],R[5]),mkOpts(R[7],R[8]+'^'+MK_GEN)]};
  init();
  const lt=(R,k)=>k===1&&R[2]==='dn'?'Từ ngữ lặp':['Biện pháp','Hình ảnh','Tác dụng'][k];
  const keyBag=()=>`<div class="bag">Chìa khóa: ${Array.from({length:G.n},(_,j)=>`<i class="gem key${j<G.keys?'':' off'}">🗝️</i>`).join('')}</div>`;
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.qsx[G.i],lab=[MK_BP[R[2]],R[3],R[6]];
    const locks=[0,1,2].map(k=>{const ok=k<G.k||G.done,now=k===G.k&&!G.done;
      return `<div class="lock${ok?' ok':now?' now':''}"><span class="ln">${k+1}</span><span class="lt">${lt(R,k)}</span><span class="lval">${ok?esc(lab[k])+' ✓':now?'?':'🔒'}</span></div>`}).join('');
    const head=G.done?'🔓 Bí mật đã mở!':nc?`🔐 Câu có <b>hai</b> biện pháp. Các ổ này dành cho: <b>${esc(R[12])}</b>.`:'🔐 Rương bí mật: câu văn hay ở đâu?';
    const ask=['tác giả dùng biện pháp gì?',MK_ASK2[R[2]],'hình ảnh ấy giúp em thấy điều gì?'][G.k];
    const opts=G.locks[G.k]||[];
    const body=`<div class="sentence poem">${G.k>0||G.done?mkMark(R[0]):esc(R[0].replace(/\*/g,''))}<div class="by">${esc(R[1])}</div></div>
      <div class="chest${G.done?' open':''}"><div class="ch-h">${head}</div>${locks}</div>
      ${G.done?msgHtml(G.msg)+`<div class="tim-card hieu"><div class="lb">${nhTag('hieu')} Ba mảnh ghép thành câu cảm thụ</div>${mkHieu(R[9])}</div>`+keyBag()
        :`<p class="ask">Chọn chìa mở ổ <b>${G.k+1} · ${lt(R,G.k)}</b>: ${ask}${nc&&G.k>0?' Có chìa gần đúng, đọc kĩ nhé!':''}</p>
        <div class="opts${G.k===0?'':' col'}">${opts.map((o,j)=>{const x=G.tried.includes(j);return `<button class="opt${x?(o.weak?' weak':' bad'):''}" data-act="x" data-j="${j}"${x?' disabled':''}>🗝️ ${esc(o.t)}</button>`}).join('')}</div>${G.msg&&!G.msg.s1?msgHtml(G.msg):''}`}`;
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board">${body}${G.done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
  };
  G.onAct=d=>{if(G.done)return;const R=G.qsx[G.i],o=(G.locks[G.k]||[])[+d.j];if(!o||G.tried.includes(+d.j))return;
    if(o.ok){G.tried=[];G.k++;
      if(G.k>=3){G.done=true;G.keys++;G.msg={k:'ok',t:'Rương đã mở. Bé đọc to câu cảm thụ ghép từ ba mảnh nhé.'}}
      else G.msg={k:'ok',t:'',s1:true}}  // s1: tin nhắn tính xu khi mở ổ, không hiện (ổ khóa đã đổi màu)
    else{G.miss=true;G.tried.push(+d.j);
      if(G.k===0)G.msg=o.weak?{k:'weak',t:`Câu có dùng phép ${MK_BP[o.b].toLowerCase()}, nhưng ổ này dành cho ${esc(R[12])}. ${esc(R[10])}`}:{k:'bad',t:`Chưa phải ${MK_BP[o.b].toLowerCase()}. ${esc(R[10])}`};
      else G.msg={k:o.weak?'weak':'bad',t:esc(o.why)}}
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
};

/* ---------- Cập bến cảm xúc (Đảo Cảm thụ, nhịp Cảm) ----------
   Cơ bản: chọn bến cảm xúc rồi chọn lý do. Nâng cao: chọn câu Cảm rồi “đổi dòng” cho cảm xúc có diễn biến.
   Thử thách: không có câu Hiểu đặt sẵn; ghép câu Cảm qua 3 khúc Khởi hành – Đổi dòng – Cập bến. Bến hỏng: Lạc, Sáo, Quá đà, Trống, Lặng. */
const CB_BEN={lac:['Bến Lạc','that'],sao:['Bến Sáo','that'],qua:['Bến Quá đà','muc'],trong:['Bến Trống','lydo'],lang:['Bến Lặng','dienbien']};
const CB_KIM=[['that','Thật'],['muc','Đúng mức'],['lydo','Có lý do'],['dienbien','Có diễn biến']];
const CB_STEP={'':['Chọn bến cảm xúc','Chọn lý do'],'-nc':['Chọn câu Cảm','Đổi dòng'],'-tt':['Khởi hành','Đổi dòng','Cập bến']};
const CB_ASK={'':['Đọc câu Hiểu, rồi chọn <b>cảm xúc</b> hợp với bài nhất.','Vì sao em có cảm xúc ấy? Chọn <b>lý do</b> dựa vào bài.'],
  '-nc':['Chọn <b>câu Cảm</b> thật, đúng mức, có lý do.','Chọn vế <b>đổi dòng</b> để cảm xúc có diễn biến.'],
  '-tt':['Khúc 1 · <b>Khởi hành</b>: cảm xúc đầu tiên khi đọc bài.','Khúc 2 · <b>Đổi dòng</b>: cảm xúc chuyển sang đâu?','Khúc 3 · <b>Cập bến</b>: điều em muốn làm, hoặc cảm xúc lắng lại.']};
const cbOpts=(ok,bad)=>shuffle([{t:ok,ok:true},...bad.split('^').filter(Boolean).map(x=>{const [t,why,c]=x.split('~');return {t:t.replace(/^≈/,''),why,c,weak:t.startsWith('≈')}})]);
BUILD['cap-ben']=()=>{
  const lv=LV,tt=lv==='-tt';
  G.qsx=pickK(qrows('cap-ben'),tt?5:6);G.n=G.qsx.length;G.port=0;
  const init=()=>{G.k=0;G.tried=[];G.miss=false;G.done=false;G.bad=null;const R=G.qsx[G.i];if(!R)return;
    G.steps=[[R[3],R[4]],[R[5],R[6]],[R[7],R[8]]].filter(s=>s[0]).map(([ok,bad])=>cbOpts(ok,bad))};
  init();
  const kim=()=>`<div class="cb-kim">${CB_KIM.filter(([k])=>k!=='dienbien'||lv).map(([k,n])=>`<span class="${G.bad===k?'off':''}">${G.bad===k?'✗':'✓'} ${n}</span>`).join('')}</div>`;
  const bag=()=>`<div class="bag">Bến đã cập: ${Array.from({length:G.n},(_,j)=>`<i class="gem${j<G.port?'':' off'}">⚓</i>`).join('')}</div>`;
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.qsx[G.i],[tho,by,hieu]=R,S=CB_STEP[lv],ns=G.steps.length;
    const st=`<div class="steps2">${S.slice(0,ns).map((s,j)=>`<span class="st ${j<G.k||G.done?'ok':j===G.k?'now':''}">${j+1} · ${s}${j<G.k||G.done?' ✓':''}</span>`).join('')}</div>`;
    const got=G.steps.slice(0,G.done?ns:G.k).map((o,j)=>esc(o.find(x=>x.ok).t));
    const trip=tt&&got.length?`<div class="cb-trip"><div class="lb">⛵ Hải trình câu Cảm</div>${got.join(' ')}</div>`:'';
    const opts=G.done?'':`<p class="ask">${CB_ASK[lv][G.k]}</p><div class="opts col">${G.steps[G.k].map((o,j)=>{const x=G.tried.includes(j);return `<button class="opt${x?(o.weak?' weak':' bad'):''}" data-act="x" data-j="${j}"${x?' disabled':''}>${esc(o.t)}</button>`}).join('')}</div>${G.msg&&!G.msg.s1?msgHtml(G.msg):''}`;
    const body=`${st}<div class="sentence poem">${tho.split('#').map(esc).join('<br>')}${by&&by!=='Câu mẫu'?`<div class="by">${esc(by)}</div>`:''}</div>
      ${hieu?`<div class="tim-card hieu"><div class="lb">${nhTag('hieu')} Bến vừa rời</div>${esc(hieu)}</div>`:''}
      ${kim()}${trip}${opts}
      ${G.done?msgHtml(G.msg)+`<div class="tim-card cam"><div class="lb">${nhTag('cam')} Câu Cảm em có thể viết vào bài</div>${esc(R[9])}</div>`+bag():''}`;
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board cb">${body}${G.done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
  };
  G.onAct=d=>{if(G.done)return;const j=+d.j,o=(G.steps[G.k]||[])[j];if(!o||G.tried.includes(j))return;
    if(o.ok){G.tried=[];G.bad=null;G.k++;
      if(G.k>=G.steps.length){G.done=true;G.port++;G.msg={k:'ok',t:'Thuyền đã cập đúng bến: cảm xúc thật, đúng mức, có lý do.'}}
      else G.msg={k:'ok',t:'',s1:true}}  // s1: tin nhắn tính xu của bước giữa, không hiện
    else{G.miss=true;G.tried.push(j);const b=CB_BEN[o.c]||['bến khác',''];G.bad=b[1];
      G.msg={k:o.weak?'weak':'bad',t:`Thuyền cập nhầm <b>${b[0]}</b>. ${esc(o.why)}`}}
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
};

/* ---------- Phòng khám bạn Gà (Đảo Cảm thụ, Soát lỗi) ----------
   Đoạn cảm thụ của bạn Gà có đúng một chỗ bệnh: thiếu nhịp, nhầm biện pháp hoặc cảm xúc lệch.
   Cơ bản: chỗ bệnh đánh dấu sẵn → chẩn đoán → kê đơn. Nâng cao: có nhãn nhịp, tự tìm chỗ bệnh. Thử thách: không nhãn nhịp, chẩn đoán chi tiết. */
const PK_BENH={thieu:'🧩 Thiếu nhịp',nham:'🔀 Nhầm biện pháp',lech:'💔 Cảm xúc lệch'};
const pkLabel=(t,nh)=>t==='thieu'?`Thiếu nhịp ${NHIP[nh]}`:t==='nham'?`Nhầm biện pháp ở nhịp ${NHIP[nh]}`:`Cảm xúc lệch ở nhịp ${NHIP[nh]}`;
BUILD['phong-kham']=()=>{
  const lv=LV,cb=lv==='',tt=lv==='-tt';
  G.qsx=pickK(qrows('phong-kham'),tt?5:6);G.n=G.qsx.length;G.book=0;
  const init=()=>{G.k=0;G.tried=[];G.miss=false;G.done=false;const R=G.qsx[G.i];if(!R)return;
    const [t,nh]=R[4].split(':');G.t=t;G.nh=nh;
    G.sents=R[2].split('#').map(s=>{const m=/^(mo|tim|thay|hieu|cam|ket)>\s*(.*)$/.exec(s)||[0,'',s];return {k:m[1],t:m[2]}});
    G.spot=/^k/.test(R[3])?'g'+R[3].slice(1):'s'+(+R[3]-1);
    G.phases=cb?['chan','thuoc']:['tim','chan','thuoc'];
    G.chan=tt?shuffle([{t:pkLabel(t,nh),ok:true},...R[8].split('^').filter(Boolean).map(x=>{const [l,why]=x.split('~');return {t:l,why}})])
      :['thieu','nham','lech'].map(b=>({t:PK_BENH[b],ok:b===t,why:R[5]}));
    G.thuoc=shuffle([{t:R[6],ok:true},...R[7].split('^').filter(Boolean).map(x=>{const [p,why]=x.split('~');return {t:p.replace(/^≈/,''),why,weak:p.startsWith('≈')}})])};
  init();
  const ph=()=>G.done?'end':G.phases[G.k];
  const book=()=>`<div class="bag">Sổ khám: ${Array.from({length:G.n},(_,j)=>`<i class="gem${j<G.book?'':' off'}">🩺</i>`).join('')}</div>`;
  const sheet=()=>{const P=ph(),pick=P==='tim',show=cb||!pick,R=G.qsx[G.i];
    const gap=j=>{const id='g'+j,hit=show&&G.spot===id,x=G.tried.includes(id);
      return pick?`<button class="pk-gap${x?' miss':''}" data-act="x" data-p="${id}"${x?' disabled':''} aria-label="Khe giữa hai câu">＋</button>`:hit&&!G.done?'<span class="pk-gap sick">？</span>':''};
    let h=gap(0);
    G.sents.forEach((s,j)=>{const id='s'+j,sick=show&&G.spot===id,x=G.tried.includes(id),lab=!tt||G.done?`<i class="nh k-${s.k==='mo'||s.k==='ket'?'mk':s.k}">${NHIP[s.k]||''}</i> `:'';
      const txt=G.done&&sick?`<s>${esc(s.t)}</s> <b class="pk-new">${esc(R[6])}</b>`:esc(s.t);
      h+=pick?`<button class="pk-s${x?' miss':''}" data-act="x" data-p="${id}"${x?' disabled':''}>${lab}${txt}</button>`:`<span class="pk-s${sick&&!G.done?' sick':''}">${lab}${sick&&!G.done?'🤒 ':''}${txt}</span>`;
      h+=gap(j+1)});
    if(G.done&&G.t==='thieu'){const k=+G.spot.slice(1);h='';G.sents.forEach((s,j)=>{if(j===k)h+=`<span class="pk-s"><i class="nh k-${G.nh==='mo'||G.nh==='ket'?'mk':G.nh}">${NHIP[G.nh]}</i> <b class="pk-new">${esc(R[6])}</b></span>`;h+=`<span class="pk-s"><i class="nh k-${s.k==='mo'||s.k==='ket'?'mk':s.k}">${NHIP[s.k]}</i> ${esc(s.t)}</span>`});
      if(k>=G.sents.length)h+=`<span class="pk-s"><i class="nh k-${G.nh==='mo'||G.nh==='ket'?'mk':G.nh}">${NHIP[G.nh]}</i> <b class="pk-new">${esc(R[6])}</b></span>`}
    return `<div class="pk-sheet"><div class="lb">📋 Phiếu khám · đoạn cảm thụ của bạn Gà 🐥</div>${h}</div>`};
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const R=G.qsx[G.i],P=ph(),names={tim:'Tìm chỗ bệnh',chan:'Chẩn đoán',thuoc:'Kê đơn'};
    const st=`<div class="steps2">${G.phases.map((p,j)=>`<span class="st ${j<G.k||G.done?'ok':j===G.k?'now':''}">${j+1} · ${names[p]}${j<G.k||G.done?' ✓':''}</span>`).join('')}</div>`;
    let ask='';
    if(P==='tim')ask=`<p class="ask">Chạm vào <b>câu bị bệnh</b>, hoặc chạm dấu ＋ nếu đoạn văn <b>thiếu một nhịp</b> ở khe đó.</p>`;
    else if(P!=='end'){const L=P==='chan'?G.chan:G.thuoc;
      ask=`<p class="ask">${P==='chan'?'Chỗ này bị bệnh gì?':'Kê đơn: chọn câu chữa đúng.'}</p><div class="opts col">${L.map((o,j)=>{const x=G.tried.includes(j);return `<button class="opt${x?(o.weak?' weak':' bad'):''}" data-act="x" data-j="${j}"${x?' disabled':''}>${esc(o.t)}</button>`}).join('')}</div>`}
    const body=`${st}<div class="sentence poem">${R[0].split('#').map(esc).join('<br>')}${R[1]&&R[1]!=='Câu mẫu'?`<div class="by">${esc(R[1])}</div>`:''}</div>${sheet()}${ask}
      ${P!=='end'&&G.msg&&!G.msg.s1?msgHtml(G.msg):''}
      ${P==='end'?msgHtml(G.msg)+`<div class="tim-card pk"><div class="lb">💊 Đơn thuốc · ${esc(pkLabel(G.t,G.nh))}</div>${esc(R[5])}</div>`+book():''}`;
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board pk">${body}${G.done?nextBtn(G.i+1>=G.n,'Phiếu tiếp theo'):''}</div>`;
  };
  const adv=()=>{G.tried=[];G.k++;if(G.k>=G.phases.length){G.done=true;G.book++;G.msg={k:'ok',t:'Bạn Gà đã khỏi bệnh! Đọc lại đoạn văn sau khi chữa nhé.'}}else G.msg={k:'ok',t:'',s1:true}};
  G.onAct=d=>{if(G.done)return;const R=G.qsx[G.i],P=ph();
    if(P==='tim'){const p=d.p;if(!p||G.tried.includes(p))return;
      if(p===G.spot)adv();
      else{G.miss=true;G.tried.push(p);
        if(p[0]==='g')G.msg={k:'bad',t:'Khe này không thiếu nhịp nào. Soát lần lượt Tìm → Hiểu → Cảm nhé.'};
        else{const s=G.sents[+p.slice(1)];G.msg={k:'bad',t:`Câu này khỏe rồi${tt?'':` (nhịp ${NHIP[s.k]})`}. Soát lần lượt Tìm → Hiểu → Cảm nhé.`}}}
      return render()}
    const L=P==='chan'?G.chan:G.thuoc,j=+d.j,o=L[j];if(!o||G.tried.includes(j))return;
    if(o.ok)adv();
    else{G.miss=true;G.tried.push(j);G.msg={k:o.weak?'weak':'bad',t:esc(o.why||R[5])}}
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
};

/* ---------- Phòng thi thử ---------- */
const PAIR_WORDS=[['vì','nên'],['do','nên'],['bởi','nên'],['nhờ','mà'],['tuy','nhưng'],['mặc dù','nhưng'],['nếu','thì'],['hễ','thì'],['hễ','là'],['giá mà','thì'],['không những','mà còn'],['chẳng những','mà còn'],['không chỉ','mà còn'],['càng','càng']];
const BND='(^|[\\s,;:"“(])',END='(?=$|[\\s,.;:!?…"”)])';
const reW=w=>new RegExp(BND+'('+w.replace(/ /g,'\\s+')+')'+END,'iu');
const reSS=new RegExp(BND+'(giống như|hệt như|tựa như|như là|tựa|như)'+END,'iu');
const reLK=/^(vì vậy|vì thế|do đó|do vậy|tuy nhiên|ngoài ra|bên cạnh đó|trước hết|trước tiên|đầu tiên|tiếp theo|tiếp đó|sau đó|cuối cùng|tóm lại|nhìn chung|hơn nữa|thật vậy|mặt khác|nhờ vậy|nhờ đó|rồi)(?=[\s,])/iu;
const NEED={tn:{n:'Trạng ngữ',h:'Thử mở đầu một câu bằng cụm chỉ thời gian hoặc nơi chốn, ví dụ: “Mỗi sáng đến trường, …”'},
  gh:{n:'Câu ghép có cặp kết từ',h:'Thử dùng: “Tuy … nhưng …”, “Vì … nên …”, “Không những … mà còn …”'},
  ss:{n:'Hình ảnh so sánh',h:'Thử dùng từ “như”, “tựa như”, “giống như” để so sánh.'},
  lk:{n:'Từ ngữ nối liên kết câu',h:'Thử mở đầu câu bằng “Trước hết”, “Bên cạnh đó”, “Vì vậy”, “Cuối cùng”…'}};
function analyze(text){
  const sents=text.replace(/\s+/g,' ').trim().split(/(?<=[.!?…])\s+/).filter(s=>s.trim().length>1);
  const c={tn:0,gh:0,ss:0,lk:0};const html=[];
  for(const s of sents){
    const R=[];let pairAt=-1;
    const lk=reLK.exec(s);if(lk){R.push([0,lk[1].length,'m-lk']);c.lk++}
    for(const [a,b] of PAIR_WORDS){const m1=reW(a).exec(s);if(!m1)continue;const st=m1.index+m1[1].length,en=st+m1[2].length;
      const m2=reW(b).exec(s.slice(en));if(!m2)continue;const st2=en+m2.index+m2[1].length;
      R.push([st,en,'m-gh'],[st2,st2+m2[2].length,'m-gh']);pairAt=st;c.gh++;break}
    const ci=s.indexOf(',');
    if(!lk&&ci>0&&s.slice(0,ci).trim().split(/\s+/).length<=7&&!(pairAt>=0&&pairAt<ci)){R.push([0,ci,'m-tn']);c.tn++}
    const m=reSS.exec(s);
    if(m){const st=m.index+m[1].length;let en=s.slice(st).search(/[,;.!?…]/);en=en<0?s.length:st+en;R.push([st,en,'m-ss']);c.ss++}
    R.sort((x,y)=>x[0]-y[0]);let out='',cur=0;
    for(const [a,b,cl] of R){if(a<cur)continue;out+=esc(s.slice(cur,a))+`<mark class="${cl}">${esc(s.slice(a,b))}</mark>`;cur=b}
    html.push(out+esc(s.slice(cur)));
  }
  return {n:sents.length,c,html:html.join(' ')};
}
function checks(a){const D=G.de;return [
  {ok:a.n>=D.min,t:`Số câu: ${a.n} (ít nhất ${D.min} câu)`,h:a.n<D.min?'Viết thêm vài câu nữa cho đủ ý.':''},
  ...D.needs.map(k=>({ok:a.c[k]>0,t:`${NEED[k].n}: ${a.c[k]}`,h:NEED[k].h}))]}
BUILD['thi-thu']=()=>{
  const all=qrows('thi-thu');
  G.newDe=()=>{const sub=new Set((essays||[]).map(e=>e.de)),fresh=all.filter(r=>!sub.has(r[0])),pool=fresh.length?fresh:all;const [de,min,max,needs]=pool[Math.floor(Math.random()*pool.length)];G.de={de,min:+min,max:+max,needs:needs.split(',').filter(k=>NEED[k])};G.text='';G.hintOpen=false;G.usedHint=false};
  G.newDe();
  // đến từ Dàn ý tốc ký: mở đúng đề đó, mở sẵn gợi ý dàn bài
  if(DY_DE){const f=dyRow(DY_DE),r=f&&f.r;DY_DE=null;if(r){const [de,min,max,needs]=r;G.de={de,min:+min,max:+max,needs:needs.split(',').filter(k=>NEED[k])};G.hintOpen=true;G.usedHint=true}}
  G.view=()=>{
    const D=G.de;
    $app.innerHTML=bar(G.g)+`<div class="board">
      <div class="de"><span class="lbl">Đề bài</span><p>${D.de}</p><p class="req">Đoạn văn ít nhất ${D.min} câu (khoảng ${D.min}–${D.max} câu là vừa, viết dài hơn cũng được), có dùng ít nhất: ${D.needs.map(k=>NEED[k].n.toLowerCase()).join('; ')}.</p></div>
      ${GOIY[D.de]?`<div class="hb"><button class="hint-btn${G.hintOpen?' on':''}" data-act="hint" aria-expanded="${G.hintOpen}">💡 ${G.hintOpen?'Ẩn gợi ý dàn bài':'Gợi ý dàn bài'}</button></div>${G.hintOpen?hintHtml(D):''}`:''}
      <label class="ask" for="essay">Bài làm của bé:</label>
      <textarea id="essay" spellcheck="false" placeholder="Bắt đầu viết đoạn văn ở đây…">${esc(G.text)}</textarea>
      <div class="actions"><button class="primary" data-act="submit">Nộp bài</button><button class="ghost" data-act="newde">Đổi đề khác</button></div>
      <div id="result"></div><div id="aibox"></div>
      <div class="split">
        <div class="panel"><h3>Bảng kiểm tra</h3><ul class="checks" id="checks"></ul></div>
        <div class="panel"><h3>Bài của bé, đã tô màu</h3><div class="preview" id="preview"></div>
          <div class="legend" style="margin-top:8px"><mark class="m-tn">trạng ngữ</mark><mark class="m-gh">kết từ</mark><mark class="m-ss">so sánh</mark><mark class="m-lk">từ nối</mark></div></div>
      </div>
      <p class="fine">Máy chỉ kiểm tra các yêu cầu hình thức của đề. Nội dung, ý hay và chính tả cần thầy cô hoặc bố mẹ đọc lại.</p>
      <div id="essays"></div></div>`;
    const ta=document.getElementById('essay');ta.addEventListener('input',()=>{G.text=ta.value;document.getElementById('result').innerHTML='';updateThi()});
    updateThi();renderEssays();
  };
};
// gợi ý dàn bài: câu hỏi dẫn ý (không có bài mẫu); nhãn yêu cầu chỉ hiện khi đề cần; Nâng cao không hiện từ ngữ gợi ý
function hintHtml(D){
  const g=GOIY[D.de],[mo,ket]=GOIY_MAU[g[0]],nc=/-(nc|tt)$/.test(G.g.id),NL={tn:'trạng ngữ',gh:'kết từ',ss:'so sánh',lk:'từ nối'};
  const q=t=>{const used=[];const txt=t.replace(/\{s\}/g,g[1]).replace(/\s*\[(tn|gh|ss|lk)\]/g,(m,k)=>{if(D.needs.includes(k))used.push(k);return ''});return `<li>${esc(txt)}${used.map(k=>`<span class="need n-${k}">${NL[k]}</span>`).join('')}</li>`};
  const a=Math.max(1,D.min-2),b=Math.max(a,D.max-2);
  return `<div class="hint"><p class="ht">💡 Dàn bài gợi ý</p>
    <div class="hstep"><span class="htag t1">Mở đoạn<br>1 câu</span><ul>${q(mo)}</ul></div>
    <div class="hstep"><span class="htag t2">Thân đoạn<br>${a===b?a:a+'–'+b} câu</span><ul>${g[2].map(q).join('')}</ul></div>
    <div class="hstep"><span class="htag t3">Kết đoạn<br>1 câu</span><ul>${q(ket)}</ul></div>
    ${nc?'':`<div class="hwords"><b>Từ ngữ có thể dùng:</b> ${g[3].map(w=>`<span class="hchip">${esc(w)}</span>`).join('')}</div>`}
    <p class="fine">Gợi ý chỉ là câu hỏi dẫn ý, không có bài mẫu để chép. Em tự trả lời bằng câu văn của mình nhé.</p></div>`;
}
// Cô Chấm AI: chấm nội dung sau khi bài đã lưu
// bảng lỗi của Cô Chấm AI: mỗi loại một màu; bài chấm trước đây (chưa có loại) coi là chính tả
const LOI={chinh_ta:'Chính tả',dung_tu:'Dùng từ',lap_tu:'Lặp từ',dau_cau:'Dấu câu',viet_hoa:'Viết hoa',ngu_phap:'Ngữ pháp',logic:'Logic'};
function loiHtml(L){if(!L||!L.length)return '';
  return `<div class="ailoi"><b>🔍 Lỗi cô tìm thấy (${L.length})</b><table class="loitab"><thead><tr><th>Loại</th><th>Câu</th><th>Chỗ sai</th><th>Gợi ý sửa</th></tr></thead><tbody>${L.map(l=>{const k=LOI[l.loai]?l.loai:'chinh_ta';return `<tr><td><span class="lotag lo-${k}">${LOI[k]}</span></td><td>${l.cau||''}</td><td>${k==='logic'||k==='lap_tu'?`“${esc(l.sai)}”`:`<s>${esc(l.sai)}</s>`}</td><td>${esc(l.dung)}${l.ly_do?`<small>${esc(l.ly_do)}</small>`:''}</td></tr>`}).join('')}</tbody></table></div>`}
// tô màu chỗ sai trong bài (lặp từ thì tô mọi lần xuất hiện)
function markLoi(text,L){
  // tìm vị trí trên chữ gốc (chưa thoát HTML), bỏ các đoạn chồng nhau, rồi mới ghép
  const PR=['chinh_ta','dung_tu','dau_cau','viet_hoa','ngu_phap','lap_tu','logic'],R=[];[...(L||[])].sort((x,y)=>PR.indexOf(x.loai)-PR.indexOf(y.loai)).forEach(l=>{const k=LOI[l.loai]?l.loai:'chinh_ta',w=String(l.sai||'');if(!w)return;let i=-1;
    while((i=text.indexOf(w,i+1))>=0){if(!R.some(r=>i<r.e&&i+w.length>r.s))R.push({s:i,e:i+w.length,k,t:LOI[k]+': '+l.dung});if(k!=='lap_tu')break}});
  R.sort((x,y)=>x.s-y.s);let o='',p=0;R.forEach(r=>{o+=esc(text.slice(p,r.s))+`<mark class="lo-${r.k}" title="${esc(r.t)}">${esc(text.slice(r.s,r.e))}</mark>`;p=r.e});return o+esc(text.slice(p))}
function aiHtml(ai,gain,note){
  const v=n=>String(n).replace('.',','),row=(t,n,m)=>`<span>${t}<span class="aibar"><i style="width:${Math.round(n/m*100)}%"></i></span></span><b>${v(n)}/${v(m)}</b>`;
  const lv=ai.score>=9?'Giỏi':ai.score>=7?'Khá':ai.score>=5?'Đạt':'Cần cố gắng';
  return `<div class="aibox"><div class="aihd"><span class="ailbl">🤖 Cô Chấm AI nhận xét</span><span class="aipill">${lv}${gain?' · +'+gain+' xu':''}</span></div>
    <div class="aiscore">${v(ai.score)} <small>/ 10 điểm nội dung</small></div>
    <div class="aicrit">${ai.logic!=null?row('Đúng đề, đủ ý',ai.dung_de,2)+row('Câu văn, từ ngữ gợi tả',ai.cau_van,3)+row('Liên kết câu',ai.lien_ket,1.5)+row('Logic, hợp lí',ai.logic,2)+row('Chính tả, dấu câu',ai.chinh_ta,1.5):row('Đúng đề, đủ ý',ai.dung_de,3)+row('Câu văn, từ ngữ gợi tả',ai.cau_van,3)+row('Liên kết, trình tự',ai.lien_ket,2)+row('Chính tả, dấu câu',ai.chinh_ta,2)}</div>
    ${ai.tong?`<p class="aitong">${esc(ai.tong)}</p>`:''}
    <div class="aitwo"><div class="aiok"><b>👍 Em làm tốt</b><ul>${ai.tot.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="aifix"><b>✏️ Em sửa thêm</b><ul>${ai.sua.map(t=>`<li>${esc(t)}</li>`).join('')||'<li>Bài viết tốt rồi!</li>'}</ul></div></div>
    ${loiHtml(ai.loi)}
    <p class="fine">${note?note+' ':''}Cô Chấm AI chỉ gợi ý chỗ sửa, không viết lại bài thay em. Điểm do AI chấm có thể chưa chính xác, bố mẹ hoặc thầy cô có thể xem lại.</p></div>`;
}
async function aiGradeThi(de,text){
  const el=()=>document.getElementById('aibox');if(!el())return;
  el().innerHTML='<div class="aibox aiwait">🤖 Cô Chấm AI đang đọc bài của em…</div>';
  const D=G.de,yc=`Ít nhất ${D.min} câu (gợi ý ${D.min}–${D.max} câu; viết dài hơn KHÔNG bị trừ điểm); dùng: ${D.needs.map(k=>NEED[k].n.toLowerCase()).join(', ')}`;
  try{const d=await call('grade',{game:G.g.id,de,text,yc});if(d.xu){xu=d.xu;renderTotal()}
    if(d.best)best=d.best;
    if(d.stars!=null){const m=document.getElementById('thistar');const sc=String(d.ai.score).replace('.',',');
      if(m){m.className='msg '+(d.stars===3?'ok':'weak');m.innerHTML=`<b>${stars(d.stars)}</b><span>Hình thức ${d.form} sao · Nội dung ${sc}/10 → ${d.aiStars} sao. Bài được <b>${d.stars} sao</b>${d.stars<3?'. Sửa theo góp ý của cô rồi nộp lại để tăng sao nhé.':'. Giỏi lắm!'}${d.gain?` · +${vn(d.gain)} xu`:''}</span>`}
      (d.lines||[]).forEach(([l,n])=>toast(n,l))}
    if(el())el().innerHTML=aiHtml(d.ai,d.gain,d.again?'Bài này cô đã chấm rồi, đây là kết quả lần trước.':d.left!=null?`Đề này em còn ${d.left} lần nhờ cô chấm.`:'');
    const i=(essays||[]).findIndex(e=>e.de===de&&e.text===text);if(i>=0){essays[i]={...essays[i],ai:d.ai,stars:d.stars!=null?d.stars:essays[i].stars,pending:false};renderEssays()}
  }catch(e){if(el())el().innerHTML=`<div class="aibox aiwait">🤖 ${esc(e.message)}</div>`}
}
function updateThi(){
  const a=analyze(G.text);
  document.getElementById('checks').innerHTML=checks(a).map(c=>`<li class="${c.ok?'yes':'no'}"><span class="ic">${c.ok?'✓':'!'}</span><span>${c.t}${!c.ok&&c.h?`<small>${c.h}</small>`:''}</span></li>`).join('');
  document.getElementById('preview').innerHTML=a.html||'<span class="fine">Bài viết sẽ hiện ở đây.</span>';
  return a;
}
function submitThi(){
  if(G.text.trim().length<20){document.getElementById('result').innerHTML='<div class="msg weak"><b>Khoan đã.</b><span>Bé viết thêm rồi hãy nộp bài nhé.</span></div>';return}
  const a=updateThi(),cs=checks(a),met=cs.filter(c=>c.ok).length,n=cs.length,st=met===n?3:met===n-1?2:met>=1?1:0;
  if(!isStaff()){
    // mỗi đề: +20 ở lần nộp đầu; xu theo sao do máy chủ trả sau khi Cô Chấm AI chốt sao
    G.subs=G.subs||{};const k=G.de.de,old=(essays||[]).filter(e=>e.de===k),first=!old.length&&!(k in G.subs);G.subs[k]=1;
    if(first)xuAdd(XU.thiSubmit,'Nộp bài thi thử',true)}
  const lines=groupLines(G.xuLines),delta=G.xu;G.xuLines=[];
  document.getElementById('result').innerHTML=`<div class="msg ${isStudent()?'info':st===3?'ok':'weak'}" id="thistar"><b>${stars(st)}<small class="tamtinh">tạm tính</small></b><span>Hình thức: đạt ${met}/${n} yêu cầu${st<3?' (xem bảng kiểm tra để sửa)':''}.${isStudent()?' Cô Chấm AI đang đọc nội dung để chốt số sao. Số sao là mức thấp hơn giữa hình thức và nội dung.':isStaff()?' (Chơi thử: bài không được lưu, không chấm AI.)':''}</span></div>${isStaff()?'':`<div class="xu-sum" id="xusum">${xuSumHtml(lines,delta,null)}</div>`}`;
  const sDe=G.de.de,sText=G.text;if(document.getElementById('aibox'))document.getElementById('aibox').innerHTML='';
  saveRound(G.g.id,st,isStudent()?{de:sDe,text:sText,hint:!!G.usedHint}:undefined).then(r=>{if(isStudent()&&r)aiGradeThi(sDe,sText);const el=document.getElementById('xusum');if(el)el.innerHTML=(r&&r.jarOpened!=null&&(r.bonus||[]).some(b=>b[0]==='Thưởng mở hũ')?`<div class="jar-open"><b>🎉 Hũ đã mở!</b><span>+${vn(r.jarOpened)} xu từ hũ · +50 xu thưởng mở hũ. Từ giờ đến hết ngày, xu cộng thẳng vào tài khoản.</span></div>`:'')+xuSumHtml(lines,delta,r);if(r&&(r.bonus||[]).some(b=>b[0]==='Thưởng mở hũ'))toast(r.jarOpened+50,'🎉 Hũ đã mở','badge')});
}
function renderEssays(){
  const el=document.getElementById('essays');if(!el)return;
  if(!isStudent()){el.innerHTML='';return}
  const EV=essays.filter(e=>!e.arch),na=essays.length-EV.length;el.innerHTML=EV.length?`<div class="panel"><h3>Bài đã nộp (${essays.length})</h3>${na?`<p class="fine">Hiện ${EV.length} bài gần nhất; ${na} bài cũ hơn đã được lưu trữ gọn (vẫn tính sao và huy hiệu).</p>`:''}${EV.map(e=>`<details class="essay"${e.comment?' open':''}><summary>${stars(e.stars||0)}${e.pending?'<small class="tamtinh">tạm tính</small>':''} <span>${esc(new Date(e.at).toLocaleDateString('vi-VN'))} · ${esc(e.de)}</span>${e.ai?`<span class="badge soft">AI ${String(e.ai.score).replace('.',',')}/10</span>`:''}${e.comment?'<span class="badge soft">có nhận xét</span>':''}</summary><p>${esc(e.text)}</p>${e.ai?aiHtml(e.ai,0,''):''}${e.comment?`<div class="msg info"><b>${esc(e.commentBy||'Thầy cô')}:</b><span>${esc(e.comment)}</span></div>`:''}</details>`).join('')}</div>`:'';
}

/* ---------- Phân loại từ ---------- */
const WK={n:{n:'Danh từ',c:'place',h:'Danh từ chỉ sự vật: người, con vật, đồ vật, cây cối, hiện tượng, khái niệm.'},v:{n:'Động từ',c:'time',h:'Động từ chỉ hoạt động, trạng thái; thường đi sau “đã, đang, sẽ”.'},t:{n:'Tính từ',c:'manner',h:'Tính từ chỉ đặc điểm, tính chất như màu sắc, hình dáng, tính nết; thường đi sau “rất”.'},r:{n:'Đại từ',c:'purpose',h:'Đại từ dùng để xưng hô (tôi, chúng em, nó, họ), để hỏi (ai, gì, đâu) hoặc để thay thế.'}};
const parseTags=s=>{const out=[];let last=0;s.replace(/\{([^|}]+)\|([nvtr])\}/g,(m,w,k,i)=>{if(i>last)out.push({x:s.slice(last,i)});out.push({w,k});last=i+m.length;return m});if(last<s.length)out.push({x:s.slice(last)});return out};
BUILD['phan-loai']=()=>{
  G.sents=pickK(qbank('phan-loai'),PER['phan-loai']).map(parseTags);G.n=G.sents.length;
  const reset=()=>{G.sel=null;G.placed={};G.miss={};G.msg=null};reset();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const S=G.sents[G.i],tags=S.map((p,j)=>p.w?j:-1).filter(j=>j>=0),done=tags.every(j=>G.placed[j]);
    const sent=S.map((p,j)=>p.w?(G.placed[j]?`<span class="pt ${WK[p.k].c}">${p.w}<sup>${WK[p.k].n}</sup></span>`:`<button class="chunk${G.sel===j?' sel':''}" data-act="x" data-w="${j}">${p.w}</button>`):esc(p.x)).join('');
    const baskets=Object.entries(WK).map(([k,v])=>`<button class="basket ${v.c}${G.shake===k?' shake':''}" data-act="x" data-b="${k}"><b>${v.n}</b><span>${tags.filter(j=>G.placed[j]&&S[j].k===k).map(j=>S[j].w).join(', ')||'&nbsp;'}</span></button>`).join('');
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board"><p class="ask">${done?'Bé đã xếp đúng hết các từ.':'Chạm một từ có viền trong câu, rồi chạm vào giỏ đúng loại từ.'}</p>
      <div class="sentence">${sent}</div><div class="baskets">${baskets}</div>${msgHtml(G.msg)}${done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{
    const S=G.sents[G.i];
    if(d.w!=null){G.sel=+d.w;G.msg=null;return render()}
    if(G.sel==null){G.msg={k:'info',t:'Chạm vào một từ có viền trong câu trước nhé.'};return render()}
    const j=G.sel,p=S[j],k=d.b;
    if(p.k===k){G.placed[j]=true;G.total++;if(!G.miss[j])G.correct++;G.sel=null;G.msg={k:'ok',t:`“${p.w}” là ${WK[k].n.toLowerCase()}. ${WK[k].h}`}}
    else{G.miss[j]=true;G.placed[j]=true;G.total++;G.sel=null;G.shake=k;G.msg={k:'bad',t:`“${p.w}” không phải ${WK[k].n.toLowerCase()}, mà là ${WK[p.k].n.toLowerCase()}. ${WK[p.k].h}`}}
    render();
  };
  G.onNext=()=>{G.i++;reset()};
};

/* ---------- Một từ, nhiều nghĩa ---------- */
const hl=s=>s.replace(/\*([^*]+)\*/g,'<span class="nhu">$1</span>');
BUILD['nhieu-nghia']=()=>{
  const all=qbank('nhieu-nghia'),sets=all.filter(s=>!s.startsWith('P|')),pairs=all.filter(s=>s.startsWith('P|')),qs=[];
  // mỗi lượt: 4 từ, mỗi từ chỉ hỏi 1 câu (không hỏi liền nghĩa gốc rồi nghĩa chuyển của cùng một từ)
  pickNew(sets,4,s=>all.indexOf(s)).forEach(s=>{const [w,gloss,...ss]=s.split('|');shuffle(ss).slice(0,1).forEach(x=>{const [sent,a]=x.split('=');
    qs.push({intro:`<p class="ask">Từ <b>“${w}”</b> trong câu dưới đây mang nghĩa gốc hay nghĩa chuyển?</p>`,
      options:[opt('Nghĩa gốc',a==='g',a==='g'?`Đây là nghĩa gốc của “${w}”: ${gloss}.`:`Nghĩa gốc của “${w}” là ${gloss}. Ở câu này, từ đã chuyển sang chỉ sự vật khác có nét giống.`),
               opt('Nghĩa chuyển',a==='c',a==='c'?`Đây là nghĩa chuyển: từ nghĩa gốc (${gloss}) chuyển sang chỉ sự vật khác có nét giống.`:`Ở câu này, “${w}” dùng đúng nghĩa gốc: ${gloss}.`)],
      view:()=>hl(sent),key:all.indexOf(s)})})});
  pickNew(pairs,2,s=>all.indexOf(s)).forEach(s=>{const [,two,a,why]=s.split('|');
    qs.push({intro:'<p class="ask">Hai từ được tô màu là từ nhiều nghĩa hay từ đồng âm?</p>',
      options:[opt('Từ nhiều nghĩa',a==='nn',a==='nn'?why:'Thử nghĩ: hai nghĩa này có liên quan gì với nhau không?'),opt('Từ đồng âm',a==='da',a==='da'?why:'Hai nghĩa này có nét liên quan với nhau, hãy nghĩ lại.')],
      view:()=>two.split(' / ').map(hl).join('<br>'),key:all.indexOf(s)})});
  G.qs=shuffle(qs);resetQuiz();
};

/* ---------- Cặp từ đối đầu ---------- */
BUILD['cap-tu']=()=>{
  const all=qrows('cap-tu').map((r,ix)=>Object.assign(r,{ix})),pairs=all.filter(r=>r[0]!=='T'),tones=all.filter(r=>r[0]==='T');
  const pp=pickNew(pairs,4,r=>r.ix),tt=pickNew(tones,2,r=>r.ix);G.rowKeys=[...pp,...tt].map(r=>r.ix);
  G.items=[...pp.map(([w,s,a,d])=>({type:'p',w,s,a,chips:shuffle([s,a,...d.split(',')])})),
    ...tt.map(([,sent,r,why,w1,y1,w2,y2])=>({type:'t',sent,ans:r,chips:shuffle([r,w1,w2]),why:{[r]:why,[w1]:y1,[w2]:y2}}))];
  G.n=G.items.length;const reset=()=>{G.got={};G.bad=[];G.missed=false;G.msg=null};reset();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const it=G.items[G.i];let body,done;
    if(it.type==='p'){done=!!(G.got.s&&G.got.a);
      body=`<div class="sentence center">Từ gốc: <b class="nhu">${it.w}</b></div>
        <div class="slots"><div class="slotbox">Đồng nghĩa: ${G.got.s?`<span class="pt good">${it.s}</span>`:BLANK}</div><div class="slotbox">Trái nghĩa: ${G.got.a?`<span class="pt good">${it.a}</span>`:BLANK}</div></div>`}
    else{done=!!G.got.t;body=`<div class="sentence">${it.sent.replace('___',G.got.t?`<span class="pt good">${it.ans}</span>`:BLANK)}</div>`}
    const chips=it.chips.map((c,j)=>{const used=it.type==='p'?((G.got.s&&c===it.s)||(G.got.a&&c===it.a)):(G.got.t&&c===it.ans);
      return `<button class="opt${used?' on':G.bad.includes(c)?' bad':''}${G.shake===j?' shake':''}" data-act="x" data-j="${j}" ${used||G.bad.includes(c)||done?'disabled':''}>${c}</button>`}).join('');
    $app.innerHTML=bar(G.g,`Lượt ${G.i+1}/${G.n}`)+`<div class="board"><p class="ask">${it.type==='p'?'Tìm một từ đồng nghĩa và một từ trái nghĩa với từ gốc.':'Chọn từ vừa đúng nghĩa, vừa hợp sắc thái để điền vào chỗ trống.'}</p>${body}<div class="opts">${chips}</div>${msgHtml(G.msg)}${done?nextBtn(G.i+1>=G.n,'Lượt tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{
    const it=G.items[G.i],j=+d.j,c=it.chips[j];
    if(it.type==='p'){
      if(c===it.s||c===it.a){const k=c===it.s?'s':'a';G.got[k]=true;G.total++;if(!G.missed)G.correct++;G.missed=false;G.msg={k:'ok',t:`“${c}” ${k==='s'?'đồng nghĩa':'trái nghĩa'} với “${it.w}”.`}}
      else{G.bad.push(c);G.total+=(G.got.s?0:1)+(G.got.a?0:1);G.got.s=G.got.a=true;G.missed=false;G.shake=j;G.msg={k:'bad',t:`“${c}” không đồng nghĩa, cũng không trái nghĩa với “${it.w}”. Đáp án: đồng nghĩa “${it.s}”, trái nghĩa “${it.a}”.`}}
    }else{
      if(c===it.ans){G.got.t=true;G.total++;if(!G.missed)G.correct++;G.msg={k:'ok',t:it.why[c]}}
      else{G.bad.push(c);G.got.t=true;G.total++;G.missed=false;G.shake=j;G.msg={k:'bad',t:`${it.why[c]} Từ đúng: “${it.ans}”.`}}
    }
    render();
  };
  G.onNext=()=>{G.i++;reset()};
};

/* ---------- Thợ săn chính tả ---------- */
BUILD['chinh-ta']=()=>{
  G.items=pickK(qrows('chinh-ta'),PER['chinh-ta']).map(([s,tip,d])=>{
    const m=/\{([^>}]+)>([^}]+)\}/.exec(s),pre=s.slice(0,m.index),post=s.slice(m.index+m[0].length),sp=t=>t.split(/(\s+)/).filter(x=>x).map(x=>({x}));
    return {toks:[...sp(pre),{x:m[1],bad:true},...sp(post)],wrong:m[1],right:m[2],tip,opts:shuffle([m[2],m[1],d])};
  });
  G.n=G.items.length;const reset=()=>{G.ph=0;G.missed=false;G.tried=[];G.msg=null};reset();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const it=G.items[G.i],done=G.ph===2;
    const sent=it.toks.map((t,j)=>/^\s+$/.test(t.x)?t.x:(t.bad&&G.ph>0)?`<span class="pt ${done?'good':'bad'}">${esc(done?it.right:it.wrong)}</span>`
      :G.ph===0?`<button class="chunk word${G.shake===j?' shake':''}${G.tried.includes(j)?' miss':''}" data-act="x" data-j="${j}">${esc(t.x)}</button>`:esc(t.x)).join('');
    const opts=G.ph===1?`<div class="opts">${it.opts.map((o,j)=>`<button class="opt${G.tried.includes('o'+j)?' bad':''}${G.shake==='o'+j?' shake':''}" data-act="x" data-o="${j}" ${G.tried.includes('o'+j)?'disabled':''}>${esc(o)}</button>`).join('')}</div>`:'';
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board"><p class="ask">${G.ph===0?'Câu có một chữ viết sai chính tả. Chạm vào chữ đó.':G.ph===1?'Chọn cách viết đúng.':'Đã sửa xong.'}</p>
      <div class="sentence">${sent}</div>${opts}${msgHtml(G.msg)}${done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{
    const it=G.items[G.i];
    if(G.ph===0&&d.j!=null){const j=+d.j,t=it.toks[j];
      if(t.bad){G.ph=1;G.tried=[];G.msg={k:'info',t:`Đúng là chữ “${t.x}” viết sai. Giờ chọn cách viết đúng.`}}
      else{G.missed=true;G.ph=1;G.tried=[];G.shake=j;G.msg={k:'bad',t:`Chữ “${t.x.replace(/[.,!?;:]+$/,'')}” viết đúng rồi. Chữ viết sai là “${it.wrong}”. Giờ chọn cách viết đúng.`}}
      return render();
    }
    if(G.ph===1&&d.o!=null){const o=it.opts[+d.o];
      if(o===it.right){G.ph=2;G.total++;if(!G.missed)G.correct++;G.msg={k:'ok',t:`Viết đúng là “${it.right}”. ${it.tip}`}}
      else{G.ph=2;G.total++;G.missed=false;G.shake='o'+d.o;G.msg={k:'bad',t:`“${o}” chưa đúng. Viết đúng là “${it.right}”. ${it.tip}`}}
      render();
    }
  };
  G.onNext=()=>{G.i++;reset()};
};

/* ---------- Nhà máy dấu câu ---------- */
const MARKS=['.',',','?','!',':',';','–','“','”','(',')'];
const MHINT={'.':'Dấu chấm đặt cuối câu kể.',',':'Dấu phẩy ngăn trạng ngữ với chủ ngữ – vị ngữ, ngăn các từ cùng loại, ngăn các vế câu ghép, hoặc đặt sau từ cảm thán.','?':'Dấu chấm hỏi đặt cuối câu hỏi.','!':'Dấu chấm than đặt cuối câu cảm hoặc câu khiến.',':':'Dấu hai chấm báo hiệu phần liệt kê, giải thích hoặc lời nói trực tiếp đứng sau.',';':'Dấu chấm phẩy ngăn các vế câu ghép có cấu tạo giống nhau.','–':'Dấu gạch ngang đánh dấu phần chú thích hoặc nối các tên trong một liên danh.','“':'Dấu ngoặc kép mở đầu lời nói trực tiếp hoặc tên tác phẩm.','”':'Dấu ngoặc kép đóng lại lời nói trực tiếp hoặc tên tác phẩm.','(':'Dấu ngoặc đơn mở đầu phần chú thích.',')':'Dấu ngoặc đơn đóng lại phần chú thích.'};
const KIEU={ke:['Câu kể','Câu kể dùng để kể, tả, giới thiệu; cuối câu thường có dấu chấm.'],hoi:['Câu hỏi','Câu hỏi dùng để hỏi điều chưa biết; cuối câu có dấu chấm hỏi.'],cam:['Câu cảm','Câu cảm bộc lộ cảm xúc, thường có “ôi, chà, trời ơi…”; cuối câu có dấu chấm than.'],khien:['Câu khiến','Câu khiến dùng để yêu cầu, đề nghị, khuyên bảo, thường có “hãy, đừng, nhé, đi, thôi”.']};
BUILD['dau-cau']=()=>{
  G.items=pickK(qrows('dau-cau'),PER['dau-cau']).map(([s,kind])=>{const parts=[];let last=0;s.replace(/\{([^}]+)\}/g,(m,mk,i)=>{parts.push({x:s.slice(last,i)});parts.push({m:mk});last=i+m.length;return m});parts.push({x:s.slice(last)});return {parts,kind}});
  G.n=G.items.length;const reset=()=>{G.k=0;G.missed=false;G.kdone=false;G.tried=[];G.msg=null};reset();
  G.view=()=>{
    if(G.i>=G.n)return renderEnd();
    const it=G.items[G.i],slots=it.parts.filter(p=>p.m),marksDone=G.k>=slots.length,askKind=marksDone&&it.kind!=='-'&&!G.kdone,done=marksDone&&!askKind;
    let si=-1;
    const sent=it.parts.map(p=>{if(!p.m)return esc(p.x);si++;return si<G.k?`<span class="mark ok">${esc(p.m)}</span>`:`<span class="mark${si===G.k?' cur':''}${si===G.k&&G.shake?' shake':''}">${si===G.k?'?':''}</span>`}).join('');
    let ctl='';
    if(!marksDone)ctl=`<div class="opts marks">${MARKS.map(m=>`<button class="opt mk${G.tried.includes(m)?' bad':''}" data-act="x" data-m="${esc(m)}" ${G.tried.includes(m)?'disabled':''} aria-label="Dấu ${esc(m)}">${esc(m)}</button>`).join('')}</div>`;
    else if(askKind)ctl=`<div class="opts">${Object.entries(KIEU).map(([k,v])=>`<button class="opt${G.tried.includes('k'+k)?' bad':''}" data-act="x" data-kind="${k}" ${G.tried.includes('k'+k)?'disabled':''}>${v[0]}</button>`).join('')}</div>`;
    $app.innerHTML=bar(G.g,`Câu ${G.i+1}/${G.n}`)+`<div class="board"><p class="ask">${!marksDone?`Chọn dấu câu cho ô có dấu hỏi (ô ${G.k+1}/${slots.length}).`:askKind?'Câu này thuộc kiểu câu nào?':'Đã hoàn thành câu này.'}</p>
      <div class="sentence">${sent}</div>${ctl}${msgHtml(G.msg)}${done?nextBtn(G.i+1>=G.n,'Câu tiếp theo'):''}</div>`;
    G.shake=null;
  };
  G.onAct=d=>{
    const it=G.items[G.i],slots=it.parts.filter(p=>p.m);
    if(d.m!=null&&G.k<slots.length){const want=slots[G.k].m;
      if(d.m===want){G.total++;if(!G.missed)G.correct++;G.missed=false;G.tried=[];G.k++;G.msg={k:'ok',t:MHINT[want]}}
      else{G.total++;G.missed=false;G.tried=[];G.k++;G.shake=1;G.msg={k:'bad',t:`Chỗ này cần dấu “${want}”, không phải “${d.m}”. ${MHINT[want]}`}}
      return render();
    }
    if(d.kind){const want=it.kind;
      if(d.kind===want){G.kdone=true;G.total++;if(!G.missed)G.correct++;G.missed=false;G.msg={k:'ok',t:KIEU[want][1]}}
      else{G.kdone=true;G.total++;G.missed=false;G.msg={k:'bad',t:`Chưa phải ${KIEU[d.kind][0].toLowerCase()}. Đây là ${KIEU[want][0].toLowerCase()}: ${KIEU[want][1]}`}}
      render();
    }
  };
  G.onNext=()=>{G.i++;reset()};
};

/* ---------- Đọc hiểu nhanh ---------- */
const READ_MISS='Đọc lại đoạn văn và tìm chi tiết liên quan nhé.';
BUILD['doc-hieu']=()=>{
  const qs=[];
  pickNew(qrows('doc-hieu').map((r,ix)=>Object.assign(r,{ix})),PER['doc-hieu'],r=>r.ix).forEach(row=>{const [p,by,qq]=row,qa=qq.split('#');qa.forEach((q,n)=>{const [qt,r,why,w1,w2]=q.split('~');
    qs.push({key:row.ix,intro:`<p class="ask">Đọc kĩ đoạn văn rồi trả lời câu hỏi ${n+1}/${qa.length}.</p>`,col:true,
      options:shuffle([opt(r,true,why),opt(w1,false,READ_MISS),opt(w2,false,READ_MISS)]),
      view:()=>`<div class="poem passage">${esc(p).split('/').join('<br>')}${by?`<div class="by">${esc(by)}</div>`:''}<div class="q">${esc(qt)}</div></div>`})})});
  G.qs=qs;resetQuiz();addTL('doc-hieu',true);
};

/* ---------- Bảng theo dõi: thầy cô, Admin, phụ huynh ---------- */
let DASH=null,TAB='hs';
const ENG_APP='https://english-exam-web-roan.vercel.app';
// ---------- Tiền chấm AI (admin): số dư gốc nhập ở app tiếng Anh, trừ chi phí AI của cả hai app
const usd=(n,d=2)=>'$'+(n||0).toFixed(d).replace('.',',');
const aiLevel=c=>!c||!c.on?'':c.noCredit?'bad':c.left!=null&&c.left<c.warn?'low':'';
function aiPill(){if(!me||me.role!=='admin')return '';const c=DASH&&DASH.aicredit;if(!c||!c.on)return '';const l=aiLevel(c);return `<button class="aip ${l}" data-act="d-ai" title="Tiền chấm AI (dùng chung với app tiếng Anh)">🤖 AI ${c.noCredit?'$0':c.left==null?'?':usd(c.left)}</button>`}
function aiBanner(){const c=DASH&&DASH.aicredit,l=aiLevel(c);if(!l)return '';
  return l==='bad'?'<div class="aiban bad">⛔ Hết tiền chấm AI: Cô Chấm AI đang tạm dừng (gợi ý dàn bài vẫn dùng được). Nạp thêm ở console.anthropic.com rồi nhập số dư mới ở app tiếng Anh.</div>'
  :`<div class="aiban low">⚠️ Tiền chấm AI sắp hết: còn ${usd(c.left)} (khoảng ${Math.floor(c.left/c.per)} bài Đảo Câu Văn). Nạp thêm ở console.anthropic.com rồi nhập số dư mới ở app tiếng Anh.</div>`}
function aiCard(){const c=DASH&&DASH.aicredit;if(!c)return '';
  if(!c.on)return '<div class="board aic" id="aic"><h3>🤖 Tiền chấm AI</h3><p class="fine">Cô Chấm AI chưa bật: chưa có khóa ANTHROPIC_API_KEY trên Vercel.</p></div>';
  const l=aiLevel(c),d=c.at?new Date(c.at).toLocaleDateString('vi-VN'):'',vnd=n=>'≈ '+(Math.round(n*25000/10)*10).toLocaleString('vi-VN')+'đ';
  return `<div class="board aic" id="aic"><h3>🤖 Tiền chấm AI · dùng chung 2 app</h3>
  ${c.left==null?`<p>Chưa có số dư gốc. Nhập số dư đang hiện ở console.anthropic.com → Billing trong <a href="${ENG_APP}" target="_blank" rel="noopener">app tiếng Anh</a> (Admin → AI credit).</p>`
  :`<p class="aibig ${l}">${c.noCredit?'$0,00':usd(c.left)} <small>≈ ${c.noCredit?0:Math.floor(c.left/c.per)} bài nữa</small></p>
  <div class="aicalc"><span>Số dư gốc (nhập ở app tiếng Anh ngày ${d})</span><b>${usd(c.balance)}</b>
  <span>− App tiếng Anh đã dùng từ hôm đó · ${c.enTests} bài</span><b>−${usd(c.enUsed)}</b>
  <span>− Đảo Câu Văn đã dùng từ hôm đó · ${c.dcvTests} bài</span><b>−${usd(c.dcvUsed)}</b>
  <span class="sum">Còn lại (ước tính)</span><b class="sum ${l}">${usd(c.left)}</b></div>`}
  <div class="aig"><div>Mỗi bài Đảo Câu Văn<b>${usd(c.per,3)}</b>${vnd(c.per)}</div><div>Mỗi bài tiếng Anh<b>${usd(c.enPer,3)}</b>${vnd(c.enPer)}</div><div>Đảo Câu Văn tháng này<b>${usd(c.month)}</b>${c.monthTests} bài</div><div>Cảnh báo khi dưới<b>${usd(c.warn)}</b>đặt ở app tiếng Anh</div></div>
  <p><a class="ghost sm" href="${ENG_APP}" target="_blank" rel="noopener">Nạp thêm? Nhập số dư mới ở app tiếng Anh ↗</a></p>
  <p class="fine">Số dư gốc và mức cảnh báo chỉ nhập ở app tiếng Anh, Đảo Câu Văn chỉ đọc. Hai app cùng trừ chi phí của nhau nên hiện cùng một số. Đây là ước tính theo số token, thỉnh thoảng nhập lại số dư thật trên console cho khớp.</p></div>`}
const islPct=b=>ISLANDS.map((_,k)=>{const gs=GAMES.filter(g=>g.is===k);return {k,got:gs.reduce((a,g)=>a+((b||{})[g.id]||0),0),max:gs.length*3}});
// tổng sao gộp Cơ bản + Nâng cao của mỗi đảo (báo cáo học sinh)
const islPctAll=b=>ISLANDS.map((_,k)=>{const ids=GAMES.filter(g=>g.is===k).flatMap(g=>[g.id,...['-nc','-tt'].filter(x=>bank(g.id+x).length).map(x=>g.id+x)]);return {k,got:ids.reduce((a,id)=>a+((b||{})[id]||0),0),max:ids.length*3}});
const fmtDate=s=>s?new Date(s).toLocaleDateString('vi-VN'):'chưa chơi';
const shortIsl=k=>ISLANDS[k].name.replace('Đảo ','');
async function renderDash(h){
  G=null;
  if(!isStaff()){$app.innerHTML=`<div class="board"><p>Trang này dành cho thầy cô, phụ huynh và Admin. Hãy đăng nhập ở trang chủ.</p><div class="actions"><a class="primary" href="#">Về trang chủ</a></div></div>`;return}
  if(!DASH){$app.innerHTML='<p class="fine">Đang tải bảng theo dõi…</p>';try{DASH=await call('dash');renderTotal()}catch(e){$app.innerHTML=`<div class="board"><p>${esc(e.message)}</p></div>`;return}}
  const S=DASH.students;
  if(h.startsWith('hs-')){const st=S.find(s=>s.code===h.slice(3));if(st)return renderKid(st,{back:me.role!=='parent'||S.length>1,canComment:me.role!=='parent',canGift:giftMine(st)});h='theo-doi'}
  if(me.role==='parent'){if(S.length===1)return renderKid(S[0],{back:false,canComment:false,canGift:giftMine(S[0])});return listParent(S)}
  const wait=S.reduce((a,s)=>a+s.essays.filter(e=>!e.comment&&!e.arch).length,0);
  const pend=S.reduce((a,s)=>a+(s.xu.req||[]).filter(r=>r.status==='pending').length,0);
  const tabs=[['hs','Học sinh'],['bai',`Bài viết chờ nhận xét${wait?` <span class="badge">${wait}</span>`:''}`],['qua',`Đổi quà${pend?` <span class="badge">${pend}</span>`:''}`]].concat(me.role==='admin'?[['ql','Quản lý']]:[]);
  if(TAB==='ql'&&me.role!=='admin')TAB='hs';
  const body=TAB==='hs'?tableStudents(S):TAB==='bai'?essayFeed(S):TAB==='qua'?giftFeed(S):adminPanel(S);
  $app.innerHTML=`<div class="dhead"><h1>Bảng theo dõi</h1><span class="fine">${esc(me.name)} · ${ROLE_VI[me.role]}</span><button class="ghost sm" data-act="d-refresh">Tải lại</button></div>
    ${me.role==='admin'?aiBanner():''}<div class="tabs" role="tablist">${tabs.map(([k,t])=>`<button class="tab${TAB===k?' on':''}" role="tab" aria-selected="${TAB===k}" data-act="d-tab" data-k="${k}">${t}</button>`).join('')}</div>${body}`;
}
// tổng câu đã làm đúng (ngay lần đầu) của mức Cơ bản (nc=false) hoặc Nâng cao (nc=true), không tính thi thử
function lvSum(x,nc){const sv=((x&&x.stats)||{}).solved||{},gs=nc?NCG().filter(g=>g.base!=='thi-thu'):GAMEB();
  const n=gs.reduce((a,g)=>a+bank(g.id).length,0),got=gs.reduce((a,g)=>a+Math.min((sv[g.id]||[]).length,bank(g.id).length),0);return {n,got,p:n?Math.round(got/n*100):0}}
function tableStudents(S){
  const act=S.filter(s=>s.active);
  if(!act.length)return `<div class="board"><p>Chưa có học sinh nào. Thêm học sinh trong <a href="${ENG_APP}" target="_blank" rel="noopener">app tiếng Anh</a>, mã sẽ tự có ở đây.</p></div>`;
  return `<div class="tablewrap"><table class="dt"><thead><tr><th>Học sinh</th>${ISLANDS.map((x,k)=>`<th class="c${k}"><span class="isle-dot"></span>${shortIsl(k)}</th>`).join('')}<th>Sao tổng</th><th>Xu</th><th>Huy hiệu</th><th>Chơi gần nhất</th></tr></thead><tbody>
    ${act.map(s=>{const p=islPctAll(s.best),t=p.reduce((a,x)=>a+x.got,0),tm=p.reduce((a,x)=>a+x.max,0),bl=badgeList(s.xu,s.essays),w=s.essays.filter(e=>!e.comment&&!e.arch).length;
      return `<tr class="link" data-act="d-open" data-code="${esc(s.code)}" tabindex="0"><td><b>${esc(s.name)}</b>${w?` <span class="badge" title="Bài chờ nhận xét">${w}</span>`:''}<br><span class="fine">${esc(s.code)}</span></td>${p.map(x=>`<td class="c${x.k}"><div class="pbar"><i style="width:${Math.round(x.got/x.max*100)}%"></i></div><span class="fine"><span class="sy">★</span> ${x.got}/${x.max}</span></td>`).join('')}<td><span class="sy">★</span> <b>${t}</b>/${tm}</td><td>${vn(s.xu.total)}${(s.xu.req||[]).some(r=>r.status==='pending')?' <span class="badge soft">xin quà</span>':''}</td><td><b>${bl.filter(b=>b.ok).length}</b>/${bl.length}</td><td>${fmtDate(s.updated)}</td></tr>`}).join('')}
    </tbody></table></div><p class="fine">Bấm vào một học sinh để xem từng trò chơi, bài thi thử, xu và quà.</p>`;
}
function essayFeed(S){
  const all=[];S.forEach(s=>s.essays.forEach(e=>{if(!e.arch)all.push({s,e})}));
  all.sort((x,y)=>(!!x.e.comment-!!y.e.comment)||(x.e.at<y.e.at?1:-1));
  if(!all.length)return '<div class="board"><p>Chưa có bài thi thử nào được nộp.</p></div>';
  return all.map(({s,e})=>essayCard(s,e,true)).join('');
}
function essayCard(s,e,canComment){
  return `<div class="board ecard"><div class="ehead"><b>${esc(s.name)}</b><span class="fine">${esc(s.code)} · ${fmtDate(e.at)}</span>${stars(e.stars||0)}${e.pending?'<span class="badge soft">sao tạm tính · chờ AI</span>':''}${e.ai?`<span class="badge soft">AI ${String(e.ai.score).replace('.',',')}/10</span>`:''}${e.hint?'<span class="badge soft">có xem gợi ý</span>':''}${e.comment?'':'<span class="badge soft">chờ nhận xét</span>'}</div>
    <p class="de-t">${esc(e.de)}</p><p class="etext">${e.ai?markLoi(e.text,e.ai.loi):esc(e.text)}</p>${e.ai?`<details class="aidet"><summary>🤖 Xem nhận xét của Cô Chấm AI (${String(e.ai.score).replace('.',',')}/10${e.ai.loi&&e.ai.loi.length?' · '+e.ai.loi.length+' lỗi':''})</summary>${aiHtml(e.ai,0)}</details>`:''}
    ${canComment?`<form class="cform" data-form="comment" data-code="${esc(s.code)}" data-at="${esc(e.at)}"><textarea rows="2" aria-label="Nhận xét" placeholder="Nhận xét cho bài viết, ví dụ: Bài có hình ảnh so sánh đẹp, cần thêm câu kết nêu cảm xúc.">${esc(e.comment)}</textarea>
      <div class="actions"><button class="primary sm" type="submit">${e.comment?'Sửa nhận xét':'Gửi nhận xét'}</button>${me&&me.role==='admin'?`<button class="ghost sm" type="button" data-act="d-delessay" data-code="${esc(s.code)}" data-at="${esc(e.at)}">Xóa bài</button>`:''}<span class="fine saved" role="status"></span></div></form>`
    :(e.comment?`<div class="msg info"><b>${esc(e.commentBy||'Thầy cô')}:</b><span>${esc(e.comment)}</span></div>`:'<p class="fine">Thầy cô chưa nhận xét bài này.</p>')}</div>`;
}
function adminPanel(S){
  return aiCard()+`<div class="board"><p>Thêm, khóa hay xóa học sinh, tài khoản thầy cô và phụ huynh: làm trong <a href="${ENG_APP}" target="_blank" rel="noopener">app tiếng Anh</a>. Thay đổi bên đó có hiệu lực ngay ở đây.</p>
    ${ownerWarn(S)}<div class="tablewrap"><table class="dt"><thead><tr><th>Học sinh</th><th>Phụ huynh phụ trách quà</th><th>Link riêng cho phụ huynh</th><th>Dữ liệu trò chơi</th></tr></thead><tbody>
    ${S.map(s=>`<tr><td><b>${esc(s.name)}</b><br><span class="fine">${esc(s.code)}${s.active?'':' · đang khóa'}</span></td>
      <td>${ownerCell(s)}</td>
      <td>${s.plink?`<button class="ghost sm" data-act="d-copy" data-link="${esc(location.origin+location.pathname+'?p='+s.plink)}">Sao chép link</button>`:'<span class="fine">Chưa có. Tạo link phụ huynh trong app tiếng Anh.</span>'}</td>
      <td><button class="ghost sm" data-act="d-reset" data-code="${esc(s.code)}">Xóa tiến độ</button></td></tr>`).join('')}</tbody></table></div>
    <p class="fine">Phụ huynh phụ trách quà: chọn trong số phụ huynh có bé trong danh sách con bên app tiếng Anh (app tiếng Anh không bị sửa). Chỉ phụ huynh này (và Admin) đặt quà, duyệt đổi quà và cộng/trừ xu cho bé; thầy cô chỉ xem. Đổi phụ huynh thì danh sách quà giữ nguyên.</p>
    <p class="fine">Link riêng dùng chung mã bí mật với link phụ huynh của app tiếng Anh: tắt hoặc đổi link bên đó thì link ở đây cũng đổi theo.</p></div>`;
}
function listParent(S){
  $app.innerHTML=`<div class="dhead"><h1>Báo cáo của các con</h1><span class="fine">${esc(me.name)} · Phụ huynh</span></div>
    <div class="islands">${S.map(s=>{const P=islPctAll(s.best),t=P.reduce((a,x)=>a+x.got,0),tm=P.reduce((a,x)=>a+x.max,0);return `<a class="island" href="#hs-${esc(s.code)}"><h3>${esc(s.name)}</h3><p>Mã ${esc(s.code)} · ★ ${t}/${tm} sao · chơi gần nhất: ${fmtDate(s.updated)}</p></a>`}).join('')||'<p>Chưa có con nào được gắn với tài khoản này.</p>'}</div>`;
}
function renderKid(st,o){
  G=null;
  const p=islPct(st.best),t=p.reduce((a,x)=>a+x.got,0),weak=GAMES.filter(g=>(st.best[g.id]||0)<2).map(g=>g.name),ncAll=NCG(),ncOk=ncAll.filter(g=>(st.best[g.id]||0)>=2).length;
  $app.innerHTML=`${o.back?'<div class="bar"><a class="back" href="#theo-doi">← Bảng theo dõi</a></div>':''}${o.top||''}
    <div class="board"><div class="dhead"><h1>Báo cáo của ${esc(st.name)}</h1><span class="fine">Mã ${esc(st.code)} · chơi gần nhất: ${fmtDate(st.updated)} · <span class="sy">★</span> ${islPctAll(st.best).reduce((a,x)=>a+x.got,0)}/${islPctAll(st.best).reduce((a,x)=>a+x.max,0)} sao</span></div>
      <p class="lvsum">Câu đã làm đúng: <b>Cơ bản ${(q=>`${vn(q.got)}/${vn(q.n)} (${q.p}%)`)(lvSum(st.xu,false))}</b> · <b>Nâng cao ${(q=>`${vn(q.got)}/${vn(q.n)} (${q.p}%)`)(lvSum(st.xu,true))}</b>${lvSumTT(st.xu)}</p>
      <div class="isl-sum">${islPctAll(st.best).map(x=>`<span class="isl-tag c${x.k}">${islIco(x.k)}${shortIsl(x.k)} <span class="sy" aria-hidden="true">★</span> ${x.got}/${x.max} sao</span>`).join('')}</div>
      ${weak.length?`<div class="msg weak"><b>Cơ bản chưa đạt 2 sao:</b><span>${weak.join(', ')}.</span></div>`:'<div class="msg ok"><b>Cơ bản:</b><span>Bé đã đạt từ 2 sao trở lên ở mọi trò chơi.</span></div>'}<div class="msg ${ncOk===ncAll.length?'ok':'info'}"><b>Nâng cao:</b><span>${ncOk}/${ncAll.length} trò đạt từ 2 sao.</span></div>
      ${(()=>{const pa=islPctAll(st.best),sv=((st.xu&&st.xu.stats)||{}).solved||{},st3=starTxt,
        cnt=(g,id)=>g.id==='thi-thu'?'':`<span>${Math.min((sv[id]||[]).length,bank(id).length)}/${bank(id).length}</span>`,
        mini=g=>{const nc=bank(g.id+'-nc').length,h=`<h3>${g.name}${NEW_IDS.has(g.id)?'<span class="new">Mới</span>':''}</h3>`;
          return nc?`<div class="island tinted c${g.is} mini">${h}<div class="lvrow"><span>Cơ bản ${st3(st.best[g.id])}</span>${cnt(g,g.id)}</div><div class="lvrow"><span>Nâng cao ${st3(st.best[g.id+'-nc'])}</span>${cnt(g,g.id+'-nc')}</div>${bank(g.id+'-tt').length?`<div class="lvrow"><span>Thử thách ${st3(st.best[g.id+'-tt'])}</span>${cnt(g,g.id+'-tt')}</div>`:''}</div>`
            :`<div class="island tinted c${g.is} mini">${h}${stars(st.best[g.id]||0)}</div>`};
        // báo cáo người lớn: gom thẻ trò theo đảo (đồng bộ với trang chủ gom đảo)
        return ISLANDS.map((isl,k)=>{const gs=GAMES.filter(g=>g.is===k),soon=SOON.filter(s=>s.is===k).length;
          return `<div class="rep-isl c${k}"><div class="rep-h">${islIco(k)}<b>${isl.name}</b><span class="fine">${gs.length} trò${soon?` · ${soon} sắp có`:''} · <span class="sy">★</span> ${pa[k].got}/${pa[k].max} sao</span></div><div class="islands">${gs.map(mini).join('')}</div></div>`}).join('')})()}</div>
    <h2 class="sec">Xu và quà</h2><div class="board">${ownerNote(st,o)}${shelfHtml(st.xu,{code:st.code,canDecide:!!o.canGift})}${o.canGift?giftEditor(st)+adjEditor(st):''}</div>
    <h2 class="sec">Huy hiệu</h2><div class="board">${badgePanel(st.xu,st.essays)}</div>
    <h2 class="sec">Bài thi thử đã nộp (${st.essays.length})</h2>
    ${(V=>V.length?(st.essays.length>V.length?`<p class="fine">Hiện ${V.length} bài gần nhất; ${st.essays.length-V.length} bài cũ hơn đã được lưu trữ gọn.</p>`:'')+V.map(e=>essayCard(st,e,o.canComment)).join(''):'<p class="fine">Chưa có bài nào.</p>')(st.essays.filter(e=>!e.arch))}`;
  window.scrollTo(0,0);
}
function giftState(g,x){if((x.req||[]).some(q=>q.m===g.m&&q.status==='pending'))return 'pending';return (x.total||0)>=g.m?'open':'locked'}
const vn=n=>Number(n||0).toLocaleString('vi-VN');
function shelfHtml(x,o){
  x=x||{};const gifts=x.gifts||[],tot=x.total||0,nextG=gifts.find(g=>tot<g.m),prevG=[...gifts].reverse().find(g=>tot>=g.m),base=prevG?prevG.m:0;
  const pct=nextG?Math.max(0,Math.min(100,Math.round((tot-base)/(nextG.m-base)*100))):100;
  const adj=o.student?(x.adj||[]).filter(r=>Date.now()-Date.parse(r.at)<30*864e5).slice(-3).reverse():[];
  return `<div class="xu-head">${COIN}<b>${vn(tot)}</b> xu${x.streak?`<span class="fine">Chơi liên tục ${x.streak} ngày</span>`:''}</div>
    ${adj.length?`<div class="msg info adjnote"><b>Người lớn đã chỉnh xu cho em</b>${adj.map(r=>`<span><b class="${r.n>0?'p':'m'}">${r.n>0?'+':'−'}${vn(Math.abs(r.n))} xu</b> · ${esc(r.why)} <span class="fine">(${fmtDay(r.at)})</span></span>`).join('')}</div>`:''}
    ${nextG?`<div class="meter-row"><span>Còn ${vn(nextG.m-tot)} xu nữa tới mốc ${vn(nextG.m)}</span><div class="meter"><div style="width:${pct}%"></div></div></div>`:gifts.length?'<p class="fine">Đã đủ xu cho mọi mốc quà!</p>':''}
    <div class="gifts">${gifts.map(g=>{const s=giftState(g,x),req=(x.req||[]).filter(q=>q.m===g.m&&q.status==='pending').slice(-1)[0],times=(x.req||[]).filter(q=>q.m===g.m&&q.status==='given').length;
      const act=o.student?(s==='open'?`<button class="primary sm" data-act="g-req" data-m="${g.m}">Đổi ngay</button>`:'')
        :(o.canDecide&&req?`<div class="actions"><button class="primary sm" data-act="g-ok" data-code="${esc(o.code)}" data-id="${esc(req.id)}">Đã trao quà</button><button class="ghost sm" data-act="g-no" data-code="${esc(o.code)}" data-id="${esc(req.id)}">Chưa đồng ý, trả lại xu</button></div>`:'');
      const lab={pending:'Đang chờ người lớn duyệt (đã tạm trừ xu)',open:o.student?'Đủ xu: đổi ngay hoặc tích tiếp':'Bé đã đủ xu',locked:`Còn thiếu ${vn(g.m-tot)} xu`}[s];
      return `<div class="gift ${s}"><b>${vn(g.m)} xu</b><span>${esc(g.name)}</span><span class="fine">${lab}${times?` · đã đổi ${times} lần`:''}</span>${act}</div>`}).join('')}</div>`;
}
function renderShelf(){
  G=null;
  if(!isStudent()){$app.innerHTML='<div class="board"><p>Kệ quà dành cho học sinh đã nhập mã. Hãy nhập mã ở trang chủ.</p><div class="actions"><a class="primary" href="#">Về trang chủ</a></div></div>';return}
  $app.innerHTML=`<div class="bar"><a class="back" href="#">← Bản đồ</a><div class="gtitle">Kệ quà của ${esc(me.name)}</div></div>
    <div class="board">${rulesHtml('wide')}${shelfHtml(xu,{student:true})}<div id="shelfmsg" role="status"></div>
    </div>`;
}
function giftFeed(S){
  const all=[];S.forEach(s=>(s.xu.req||[]).forEach(r=>all.push({s,r})));
  const pend=all.filter(x=>x.r.status==='pending'),done=all.filter(x=>x.r.status!=='pending').sort((a,b)=>(b.r.doneAt||'')>(a.r.doneAt||'')?1:-1).slice(0,10);
  const row=({s,r})=>`<div class="board grq"><div><b>${esc(s.name)}</b> <span class="fine">${esc(s.code)} · ${fmtDate(r.at)}</span><br>Xin đổi: <b>${esc(r.name)}</b> (mốc ${r.m} xu)</div>
    ${r.status==='pending'?(!giftMine(s)?`<span class="fine">Chờ ${esc(s.owner?s.owner.name:'Admin')} duyệt</span>`:`<div class="actions"><button class="primary sm" data-act="g-ok" data-code="${esc(s.code)}" data-id="${esc(r.id)}">Đã trao quà</button><button class="ghost sm" data-act="g-no" data-code="${esc(s.code)}" data-id="${esc(r.id)}">Chưa đồng ý</button></div>`)
    :`<span class="fine">${r.status==='given'?'Đã trao':'Chưa đồng ý, đã trả lại xu'} · ${esc(r.by||'')}</span>`}</div>`;
  return (pend.length?pend.map(row).join(''):'<div class="board"><p>Không có yêu cầu đổi quà nào đang chờ.</p></div>')+(done.length?'<h2 class="sec">Đã xử lí gần đây</h2>'+done.map(row).join(''):'');
}
// Phụ huynh phụ trách quà (mỗi học sinh 1 người, Admin gán ở tab Quản lý). Admin luôn sửa được; thầy cô chỉ xem.
const PAR_XU_MAX=2000;
const giftMine=st=>!!me&&(me.role==='admin'||(me.role==='parent'&&!!st.owner&&st.owner.login===me.login));
function ownerNote(st,o){
  const ow=st.owner;if(!me||o.top)return '';   // link xem báo cáo (không đăng nhập): không hiện
  if(me.role==='parent')return o.canGift?`<div class="owner"><span class="badge soft">Bạn là phụ huynh phụ trách quà của ${esc(st.name)}</span><span class="fine">Bạn đặt danh sách quà, duyệt đổi quà và cộng/trừ xu cho bé.</span></div>`
    :`<div class="msg info"><b>Chỉ xem:</b><span>${ow?`${esc(ow.name)} phụ trách quà của ${esc(st.name)}.`:`${esc(st.name)} chưa được gán phụ huynh phụ trách quà; hãy nhờ Admin gán.`}</span></div>`;
  if(me.role==='teacher')return `<div class="msg info"><b>Quà do phụ huynh đặt:</b><span>${ow?`${esc(ow.name)} phụ trách danh sách quà và duyệt đổi quà.`:'Chưa gán phụ huynh; Admin đặt quà.'} Thầy cô chỉ xem.</span></div>`;
  return `<p class="fine">Phụ huynh phụ trách quà: <b>${ow?esc(ow.name):'chưa gán'}</b> · gán ở tab Quản lý.</p>`;
}
function ownerCell(s){
  const c=s.cands||[],cur=s.owner&&s.owner.login;
  if(!c.length&&!cur)return '<span class="fine">Chưa phụ huynh nào có bé trong danh sách con (thêm bên app tiếng Anh).</span>';
  return `<div class="psel"><select aria-label="Phụ huynh phụ trách quà của ${esc(s.name)}"><option value="">— Chưa gán —</option>${c.map(z=>`<option value="${esc(z.login)}"${z.login===cur?' selected':''}>${esc(z.name)} (${esc(z.login)})</option>`).join('')}</select><button class="${cur?'ghost':'primary'} sm" data-act="d-owner" data-code="${esc(s.code)}">${cur?'Đổi':'Gán'}</button></div>`
    +(cur?'':`<span class="fine">${c.length>1?'Gợi ý: '+c.map(z=>esc(z.name)).join(', ')+'. Chọn 1.':'Chưa gán: Admin đặt quà thay.'}</span>`);
}
function ownerWarn(S){
  const none=S.filter(s=>s.active&&!s.owner);
  return none.length?`<div class="msg weak"><b>${none.length} học sinh chưa có phụ huynh phụ trách quà:</b><span>${none.map(s=>esc(s.name)+((s.cands||[]).length>1?` (có trong danh sách con của ${s.cands.length} phụ huynh)`:'')).join(', ')}. Mỗi học sinh chỉ có 1 phụ huynh phụ trách quà.</span></div>`:'';
}
function giftEditor(st){
  const g=(st.xu&&st.xu.gifts)||[],rows=[...g,...Array(Math.max(0,8-g.length)).fill({m:'',name:''})].slice(0,10);
  return `<details class="gedit"><summary>Sửa danh sách quà của ${esc(st.name)}</summary><form data-form="gifts" data-code="${esc(st.code)}">
    <div class="grows">${rows.map((r,i)=>`<div class="grow"><input type="number" min="10" step="10" class="plain-in" name="m${i}" value="${r.m}" placeholder="Mốc xu" aria-label="Mốc xu ${i+1}"><input class="plain-in" name="n${i}" value="${esc(r.name||'')}" placeholder="Tên quà" aria-label="Tên quà ${i+1}" maxlength="80"></div>`).join('')}</div>
    <div class="actions"><button class="primary sm" type="submit">Lưu danh sách quà</button><span class="fine saved" role="status"></span></div>
    <p class="fine">Dòng nào để trống sẽ bị bỏ qua. Xóa hết rồi lưu thì quay về danh sách quà mặc định.</p></form></details>`;
}
async function giftAct(a,b){
  if(a==='g-req'){const msg=document.getElementById('shelfmsg');
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=`Bấm lần nữa: trừ ${vn(b.dataset.m)} xu`;return}
    try{const d=await call('gift.request',{m:+b.dataset.m});xu=d.xu;renderShelf();const m2=document.getElementById('shelfmsg');if(m2)m2.innerHTML='<div class="msg ok"><b>Đã gửi!</b><span>Bố mẹ (hoặc Admin) sẽ duyệt yêu cầu đổi quà của em.</span></div>'}catch(e){if(msg)msg.innerHTML=`<div class="msg bad"><b>Chưa gửi được.</b><span>${esc(e.message)}</span></div>`}return}
  try{const d=await call('gift.decide',{code:b.dataset.code,id:b.dataset.id,ok:a==='g-ok'});const st=DASH&&DASH.students.find(s=>s.code===b.dataset.code);if(st)st.xu=d.xu;renderDash(location.hash.slice(1)||'theo-doi')}
  catch(e){b.textContent=e.message}
}
let ADJ_OPEN='';
const fmtDay=s=>{const d=new Date(s);return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`};
function adjEditor(st){
  const x=st.xu||{},L=(x.adj||[]).slice().reverse();
  return `<details class="gedit"${ADJ_OPEN===st.code?' open':''}><summary>Cộng/trừ xu cho ${esc(st.name)}${me.role==='parent'?` (tối đa ±${vn(PAR_XU_MAX)} xu mỗi lần)`:' (Admin)'}</summary>
    <form data-form="adj" data-code="${esc(st.code)}" data-name="${esc(st.name)}" data-total="${x.total||0}" data-sign="1">
    <div class="xadj"><label>Loại<span class="seg"><button type="button" class="plus on" data-act="a-sign" data-s="1">+ Cộng</button><button type="button" class="minus" data-act="a-sign" data-s="-1">− Trừ</button></span></label>
    <label>Số xu<input type="number" name="n" min="1" max="${me.role==='parent'?PAR_XU_MAX:100000}" step="1" inputmode="numeric" required></label>
    <label class="why">Lý do (bé sẽ thấy)<input name="why" maxlength="120" required placeholder="Ví dụ: Thưởng làm bài kiểm tra trên lớp tốt"></label></div>
    <p class="xprev"></p>
    <div class="actions"><button class="ghost sm" type="submit">Lưu</button><span class="fine saved" role="status"></span></div>
    <p class="fine">Cộng/trừ thẳng vào tổng xu: không vào hũ, không nhân hệ số, không tính vào huy hiệu. Trừ quá số đang có thì tổng về 0.</p></form>
    ${L.length?`<table class="adjlog"><thead><tr><th>Ngày</th><th class="n">Xu</th><th>Lý do</th><th class="by">Người chỉnh</th><th class="n">Tổng sau</th></tr></thead><tbody>${L.map(r=>`<tr><td>${fmtDay(r.at)}</td><td class="n ${r.n>0?'p':'m'}">${r.n>0?'+':'−'}${vn(Math.abs(r.n))}</td><td>${esc(r.why)}</td><td class="by">${esc(r.by||'')}</td><td class="n">${vn(r.total)}</td></tr>`).join('')}</tbody></table>`:''}</details>`;
}
function adjPrev(f){
  const n=Math.abs(parseInt(f.elements.n.value,10)||0),s=+f.dataset.sign,t=+f.dataset.total,b=f.querySelector('button[type=submit]');
  f.querySelector('.xprev').innerHTML=n?`Sau khi lưu: <b>${vn(t)}</b> → <b>${vn(Math.max(0,t+s*n))}</b> xu`:'';
  b.dataset.sure='';b.textContent='Lưu';b.classList.remove('danger');f.querySelector('.saved').textContent='';
}
function adjSign(b){
  const f=b.closest('form');f.dataset.sign=b.dataset.s;f.querySelectorAll('.seg button').forEach(z=>z.classList.toggle('on',z===b));adjPrev(f);
}
async function saveAdj(f){
  const n=Math.abs(parseInt(f.elements.n.value,10)||0),why=f.elements.why.value.trim(),s=+f.dataset.sign,b=f.querySelector('button[type=submit]'),msg=f.querySelector('.saved');
  if(!n){msg.textContent='Nhập số xu.';return}if(!why){msg.textContent='Ghi lý do để bé hiểu vì sao xu thay đổi.';return}
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=`Bấm lần nữa: ${s>0?'cộng':'trừ'} ${vn(n)} xu ${s>0?'cho':'của'} ${f.dataset.name}`;b.classList.add('danger');return}
  b.disabled=true;
  try{const d=await call('xu.adjust',{code:f.dataset.code,n:s*n,why});const st=DASH&&DASH.students.find(z=>z.code===f.dataset.code);if(st)st.xu=d.xu;ADJ_OPEN=f.dataset.code;renderDash(location.hash.slice(1)||'theo-doi')}
  catch(e){b.disabled=false;msg.textContent=e.message}
}
async function saveGifts(f){
  const msg=f.querySelector('.saved'),gifts=[];
  for(let i=0;i<10;i++){const m=f.elements['m'+i],n=f.elements['n'+i];if(!m||!n)break;if(m.value&&n.value.trim())gifts.push({m:+m.value,name:n.value.trim()})}
  try{const d=await call('gift.set',{code:f.dataset.code,gifts});const st=DASH&&DASH.students.find(s=>s.code===f.dataset.code);if(st)st.xu=d.xu;renderDash(location.hash.slice(1)||'theo-doi')}
  catch(e){msg.textContent=e.message}
}
/* ---------- Huy hiệu ---------- */
// ---------- Bộ icon: 6 đảo, 5 bậc huy hiệu đảo, Vua Đảo Câu Văn (quần đảo), Huyền thoại (sao có cánh)
const ISL_BG=['#E6F1FB','#EAF3DE','#EEEDFE','#FAEEDA','#FBEAF0','#DBF2F0'],ISL_DK=['#185FA5','#3B6D11','#534AB7','#854F0B','#993556','#0E5F5C'];
const ISL_ART=[
 '<rect x="13" y="18" width="14" height="6" rx="3" fill="#0C447C"/><rect x="13" y="29" width="24" height="6" rx="3" fill="#185FA5"/><rect x="13" y="40" width="34" height="6" rx="3" fill="#378ADD"/><path d="M43 20 L51 20 M47 16 L51 20 L47 24" stroke="#0C447C" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 '<rect x="9" y="24" width="26" height="16" rx="8" fill="none" stroke="#3B6D11" stroke-width="5"/><rect x="29" y="24" width="26" height="16" rx="8" fill="none" stroke="#639922" stroke-width="5"/>',
 '<path d="M16 50 L38 28" stroke="#3C3489" stroke-width="6" stroke-linecap="round"/><path d="M38 28 L41 25" stroke="#EF9F27" stroke-width="6" stroke-linecap="round"/><path d="M45 10 L47.5 16.5 L54 19 L47.5 21.5 L45 28 L42.5 21.5 L36 19 L42.5 16.5 Z" fill="#EF9F27"/><circle cx="24" cy="18" r="2.5" fill="#7F77DD"/><circle cx="52" cy="38" r="2" fill="#7F77DD"/>',
 '<path d="M32 20 C26 15 17 15 11 17 L11 47 C17 45 26 45 32 50 Z" fill="#FAC775"/><path d="M32 20 C38 15 47 15 53 17 L53 47 C47 45 38 45 32 50 Z" fill="#EF9F27"/><path d="M32 20 L32 50" stroke="#854F0B" stroke-width="2"/><text x="21" y="38" font-size="11" font-weight="700" fill="#633806" text-anchor="middle" font-family="sans-serif">Aa</text>',
 '<rect x="12" y="12" width="30" height="40" rx="4" fill="#F4C0D1"/><path d="M18 22 H36 M18 29 H36 M18 36 H30" stroke="#993556" stroke-width="2.5" stroke-linecap="round"/><path d="M50 22 L34 46 L31 52 L37 48 L53 24 Z" fill="#D4537E"/><path d="M50 22 L53 24" stroke="#72243E" stroke-width="3"/>',
 '<path d="M32 24 C26 19 17 19 11 21 L11 49 C17 47 26 47 32 52 Z" fill="#9FE1DA"/><path d="M32 24 C38 19 47 19 53 21 L53 49 C47 47 38 47 32 52 Z" fill="#3FB8AE"/><path d="M32 24 L32 52" stroke="#0E5F5C" stroke-width="2"/><path d="M32 17 C29 12 23 13 23 18 C23 21 27 24 32 28 C37 24 41 21 41 18 C41 13 35 12 32 17 Z" fill="#E24B4A"/>'];
const TIER_ART={
 'isl-1':'<path d="M14 36 C14 24 50 24 50 36 Z" fill="#F1EFE8"/><rect x="12" y="36" width="40" height="6" rx="3" fill="#185FA5"/><path d="M20 30 H44" stroke="#378ADD" stroke-width="3"/><path d="M38 42 L44 52 M42 42 L50 50" stroke="#85B7EB" stroke-width="3" stroke-linecap="round"/>',
 'isl-3':'<circle cx="32" cy="32" r="18" fill="#F1EFE8" stroke="#BA7517" stroke-width="3"/><path d="M32 16 L37 32 L32 48 L27 32 Z" fill="#E24B4A"/><path d="M32 32 L37 32 L32 48 L27 32 Z" fill="#888780"/><circle cx="32" cy="32" r="2.5" fill="#2C2C2A"/>',
 'isl-2':'<path d="M12 18 L24 14 L40 18 L52 14 L52 46 L40 50 L24 46 L12 50 Z" fill="#FAC775"/><path d="M24 14 V46 M40 18 V50" stroke="#BA7517" stroke-width="1.5"/><path d="M18 40 C24 34 28 38 32 30" stroke="#854F0B" stroke-width="2" stroke-dasharray="3 3" fill="none"/><path d="M38 24 L46 32 M46 24 L38 32" stroke="#E24B4A" stroke-width="3.5" stroke-linecap="round"/>',
 'nisl-1':'<path d="M14 40 L46 20" stroke="#BA7517" stroke-width="9" stroke-linecap="round"/><path d="M40 24 L50 18" stroke="#FAC775" stroke-width="11" stroke-linecap="round"/><path d="M14 40 L20 36" stroke="#854F0B" stroke-width="7" stroke-linecap="round"/><path d="M30 34 L26 50 M30 34 L36 50" stroke="#D3D1C7" stroke-width="3" stroke-linecap="round"/>',
 'nisl-3':'<circle cx="32" cy="32" r="14" fill="none" stroke="#FAC775" stroke-width="5"/><g stroke="#FAC775" stroke-width="4" stroke-linecap="round"><path d="M32 10V54M10 32H54M16 16L48 48M48 16L16 48"/></g><circle cx="32" cy="32" r="5" fill="#BA7517"/>',
 'lisl-1':'<path d="M8 48 C16 40 48 40 56 48 C48 54 16 54 8 48 Z" fill="#FAC775"/><path d="M30 44 V12" stroke="#F1EFE8" stroke-width="2.5"/><path d="M30 12 L48 18 L30 24 Z" fill="#E24B4A"/><path d="M34 22 L36 18 L39 21 L42 17 L44 22 Z" fill="#FAC775"/>',
 'lisl-3':'<path d="M4 50 C12 44 18 54 26 48 C34 42 40 54 48 48 C54 44 58 48 60 50 L60 60 L4 60 Z" fill="#185FA5"/><path d="M16 50 C14 36 22 26 32 22 C38 20 44 22 46 16" stroke="#1D9E75" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M42 18 C44 10 54 10 56 16 C57 20 53 22 48 21 Z" fill="#1D9E75"/><path d="M48 21 L58 24 L50 25 Z" fill="#FAC775"/><circle cx="51" cy="15" r="2" fill="#FAC775"/><path d="M22 30 L16 26 M26 26 L22 20 M30 23 L28 17" stroke="#5DCAA5" stroke-width="3" stroke-linecap="round"/>',
 'lisl-2':'<path d="M6 50 C14 44 18 54 26 48 C34 42 38 54 46 48 C52 44 56 48 58 50 L58 58 L6 58 Z" fill="#378ADD"/><path d="M32 50 V18" stroke="#FAC775" stroke-width="4" stroke-linecap="round"/><path d="M20 12 V22 C20 28 44 28 44 22 V12 M32 10 V22" stroke="#FAC775" stroke-width="4" fill="none" stroke-linecap="round"/>',
 'nisl-2':'<path d="M10 38 C14 22 50 22 54 38 Z" fill="#2C2C2A"/><rect x="10" y="38" width="44" height="6" rx="3" fill="#2C2C2A"/><path d="M12 40 H52" stroke="#FAC775" stroke-width="2"/><path d="M32 24 L34 29 L39 29 L35 32 L36.5 37 L32 34 L27.5 37 L29 32 L25 29 L30 29 Z" fill="#FAC775"/>',
 king:'<circle cx="32" cy="32" r="22" fill="none" stroke="#85B7EB" stroke-width="1.5" stroke-dasharray="3 3"/><ellipse cx="32" cy="10" rx="6.5" ry="3.8" fill="#378ADD"/><ellipse cx="51" cy="21" rx="6.5" ry="3.8" fill="#639922"/><ellipse cx="51" cy="43" rx="6.5" ry="3.8" fill="#7F77DD"/><ellipse cx="32" cy="54" rx="6.5" ry="3.8" fill="#EF9F27"/><ellipse cx="13" cy="43" rx="6.5" ry="3.8" fill="#D4537E"/><ellipse cx="13" cy="21" rx="6.5" ry="3.8" fill="#3FB8AE"/><path d="M32 20 L35.5 28.5 L44.5 28.5 L37.5 34 L40 43 L32 37.5 L24 43 L26.5 34 L19.5 28.5 L28.5 28.5 Z" fill="#FAC775" stroke="#EF9F27" stroke-width="1.5" stroke-linejoin="round"/>',
 god:'<path d="M4 50 C12 42 18 54 26 46 C34 38 40 54 48 46 C54 40 58 46 60 48 L60 60 L4 60 Z" fill="#185FA5"/><path d="M32 52 V20" stroke="#FAC775" stroke-width="4" stroke-linecap="round"/><path d="M20 14 V24 C20 30 44 30 44 24 V14 M32 12 V24" stroke="#FAC775" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22 10 L26 4 L32 9 L38 4 L42 10 Z" fill="#E24B4A" stroke="#FAC775" stroke-width="1.5"/>',
 legend:'<path d="M8 30 C16 22 22 24 26 30 C22 30 16 32 12 38 Z M56 30 C48 22 42 24 38 30 C42 30 48 32 52 38 Z" fill="#AFA9EC"/><path d="M32 12 L37 25 L51 25 L40 33 L44 47 L32 39 L20 47 L24 33 L13 25 L27 25 Z" fill="#FAC775" stroke="#EF9F27" stroke-width="2" stroke-linejoin="round"/>'};
const FLAME_ART=(a,b)=>`<path d="M32 54 C20 54 15 45 17 36 C19 29 25 26 26 18 C31 23 32 28 31 33 C35 30 38 25 38 20 C46 27 49 36 47 43 C45 50 39 54 32 54 Z" fill="${a}"/><path d="M32 54 C26 54 23 49 25 44 C27 40 30 38 31 34 C35 38 39 42 38 47 C37 51 35 54 32 54 Z" fill="${b}"/>`;
const CAL=(c1,c2,c3,n,fs)=>`<rect x="15" y="17" width="34" height="32" rx="5" fill="${c1}"/><rect x="15" y="17" width="34" height="9" rx="4" fill="${c2}"/><rect x="22" y="13" width="4" height="8" rx="2" fill="${c3}"/><rect x="38" y="13" width="4" height="8" rx="2" fill="${c3}"/><text x="32" y="44" font-size="${fs}" font-weight="700" fill="${c3}" text-anchor="middle" font-family="sans-serif">${n}</text>`;
const OTHER_ICO={
 streak10:['#4A1B0C','<path d="M32 46 C24 46 21 40 23 34 C24 30 27 28 28 24 C31 28 31 31 30 34 C33 32 35 29 35 26 C40 30 42 36 40 40 C38 44 35 46 32 46 Z" fill="#EF9F27"/><path d="M32 46 C29 46 27 43 28 40 C29 38 31 37 32 35 C34 38 36 40 35 43 C34 45 33 46 32 46 Z" fill="#FAC775"/>'],
 streak20:['#4A1B0C',FLAME_ART('#D85A30','#EF9F27')],
 streak30:['#26215C',FLAME_ART('#7F77DD','#85B7EB')+'<path d="M48 12 L49.5 16 L53.5 17.5 L49.5 19 L48 23 L46.5 19 L42.5 17.5 L46.5 16 Z" fill="#FAC775"/>'],
 perfect5:['#04342C','<path d="M8 32 C16 20 48 20 56 32 C48 44 16 44 8 32 Z" fill="#E1F5EE"/><circle cx="32" cy="32" r="9" fill="#E24B4A"/><circle cx="32" cy="32" r="5" fill="#E1F5EE"/><circle cx="32" cy="32" r="2" fill="#E24B4A"/>'],
 perfect10:['#04342C','<path d="M22 10 C40 18 40 46 22 54" stroke="#BA7517" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 10 L22 54" stroke="#F1EFE8" stroke-width="1.5"/><path d="M22 32 L52 32" stroke="#D3D1C7" stroke-width="3" stroke-linecap="round"/><path d="M52 32 L45 27 M52 32 L45 37" stroke="#D3D1C7" stroke-width="3" stroke-linecap="round"/>'],
 perfect20:['#04342C','<circle cx="30" cy="34" r="17" fill="#E1F5EE"/><circle cx="30" cy="34" r="11" fill="#E24B4A"/><circle cx="30" cy="34" r="5" fill="#E1F5EE"/><path d="M30 34 L50 14" stroke="#412402" stroke-width="3" stroke-linecap="round"/><path d="M46 12 L52 12 L52 18" stroke="#1D9E75" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 perfect35:['#04342C','<circle cx="30" cy="36" r="16" fill="#E1F5EE"/><circle cx="30" cy="36" r="10" fill="#E24B4A"/><circle cx="30" cy="36" r="4" fill="#E1F5EE"/><g stroke="#412402" stroke-width="2.5" stroke-linecap="round"><path d="M30 36 L50 12"/><path d="M28 34 L44 10"/><path d="M32 38 L54 20"/></g><g stroke="#1D9E75" stroke-width="2.5" stroke-linecap="round"><path d="M48 10 L52 10 L52 14"/><path d="M42 8 L46 8 L46 12"/><path d="M52 18 L56 18 L56 22"/></g>'],
 perfect50:['#412402','<g stroke="#FAC775" stroke-width="2" stroke-linecap="round"><path d="M32 4V9M32 55V60M4 32H9M55 32H60M12 12L15 15M52 12L49 15M12 52L15 49M52 52L49 49"/></g><circle cx="32" cy="32" r="18" fill="#FAEEDA"/><circle cx="32" cy="32" r="12" fill="#EF9F27"/><circle cx="32" cy="32" r="6" fill="#FAC775"/><circle cx="32" cy="32" r="2.5" fill="#E24B4A"/>'],
 perfect100:['#4A1B0C','<path d="M10 24 C16 18 22 20 24 26 C18 26 14 28 12 34 Z M10 44 C16 50 22 48 24 42 C18 42 14 40 12 34 Z" fill="#F0997B"/><path d="M14 34 L52 34" stroke="#FAC775" stroke-width="4" stroke-linecap="round"/><path d="M56 34 L46 27 L46 41 Z" fill="#FAC775"/><path d="M40 34 C44 24 50 22 52 16 C54 24 58 28 56 34" fill="#EF9F27"/><path d="M42 34 C45 28 49 27 50 23 C52 28 54 30 53 34" fill="#E24B4A"/>'],
 days7:['#042C53',CAL('#E6F1FB','#378ADD','#0C447C',7,15)],
 days30:['#412402',CAL('#FAEEDA','#EF9F27','#854F0B',30,14)],
 write5:['#4B1528','<path d="M42 16 L48 22 L26 44 L20 38 Z" fill="#FAC775"/><path d="M20 38 L26 44 L16 48 Z" fill="#F1EFE8"/><path d="M16 48 L18 46" stroke="#2C2C2A" stroke-width="2"/><path d="M42 16 L48 22 L51 19 L45 13 Z" fill="#ED93B1"/>'],
 write2s:['#4B1528','<path d="M42 16 L48 22 L26 44 L20 38 Z" fill="#EF9F27"/><path d="M20 38 L26 44 L16 48 Z" fill="#F1EFE8"/><path d="M42 16 L48 22 L51 19 L45 13 Z" fill="#ED93B1"/><path d="M18 20 L20 15 L22 20 L27 22 L22 24 L20 29 L18 24 L13 22 Z" fill="#FAC775"/>'],
 write3s:['#4B1528','<path d="M42 16 L48 22 L26 44 L20 38 Z" fill="#D4537E"/><path d="M20 38 L26 44 L16 48 Z" fill="#F1EFE8"/><path d="M42 16 L48 22 L51 19 L45 13 Z" fill="#FAC775"/><path d="M12 30 C18 24 22 18 26 12 M30 52 C36 48 42 46 52 42" stroke="#FAC775" stroke-width="2.5" stroke-linecap="round" fill="none" stroke-dasharray="1 5"/><path d="M50 32 L51.5 36 L55.5 37.5 L51.5 39 L50 43 L48.5 39 L44.5 37.5 L48.5 36 Z" fill="#FAC775"/>'],
 writeN5:['#26215C','<path d="M32 22 C26 17 17 17 11 19 L11 47 C17 45 26 45 32 50 Z" fill="#EEEDFE"/><path d="M32 22 C38 17 47 17 53 19 L53 47 C47 45 38 45 32 50 Z" fill="#CECBF6"/><path d="M16 26 H27 M16 32 H27 M37 26 H48 M37 32 H48" stroke="#7F77DD" stroke-width="2" stroke-linecap="round"/>'],
 writeN10:['#26215C','<path d="M32 26 C26 21 17 21 11 23 L11 51 C17 49 26 49 32 54 Z" fill="#EEEDFE"/><path d="M32 26 C38 21 47 21 53 23 L53 51 C47 49 38 49 32 54 Z" fill="#CECBF6"/><path d="M32 20 C26 14 18 16 18 22 C18 27 24 30 32 36 C40 30 46 27 46 22 C46 16 38 14 32 20 Z" fill="#E24B4A"/>'],
 writeL10:['#042C53','<path d="M48 10 C38 14 30 24 26 40 L30 42 C36 28 42 20 48 10 Z" fill="#E6F1FB"/><path d="M26 40 L24 48 L30 42 Z" fill="#2C2C2A"/><rect x="14" y="46" width="16" height="10" rx="3" fill="#185FA5"/><rect x="17" y="43" width="10" height="4" rx="1" fill="#0C447C"/>'],
 writeL20:['#042C53','<path d="M14 46 C10 36 12 26 18 18 M50 46 C54 36 52 26 46 18" stroke="#5DCAA5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 12 C34 16 28 26 26 42 L30 43 C34 30 38 22 42 12 Z" fill="#E6F1FB"/><path d="M26 42 L25 50 L30 43 Z" fill="#2C2C2A"/>'],
 writeL35:['#412402','<path d="M14 46 C10 36 12 26 18 18 M50 46 C54 36 52 26 46 18" stroke="#EF9F27" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 12 C34 16 28 26 26 42 L30 43 C34 30 38 22 42 12 Z" fill="#FAC775"/><path d="M26 42 L25 50 L30 43 Z" fill="#854F0B"/><rect x="22" y="50" width="20" height="5" rx="2" fill="#EF9F27"/>'],
 writeN20:['#26215C','<rect x="17" y="18" width="30" height="36" rx="3" fill="#7F77DD"/><rect x="17" y="18" width="5" height="36" fill="#534AB7"/><path d="M34.5 26 L37 32 L43 32.5 L38.5 36.5 L40 42.5 L34.5 39 L29 42.5 L30.5 36.5 L26 32.5 L32 32 Z" fill="#FAC775"/><path d="M14 12 L16 16 M50 12 L48 16 M32 6 V11" stroke="#FAC775" stroke-width="2.5" stroke-linecap="round"/>']};
const svgIco=(bg,art,cls)=>`<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${bg}"/>${art}</svg>`;
const islIco=(k,cls='isl-ico')=>svgIco(ISL_BG[k],ISL_ART[k],cls);
// icon riêng cho huy hiệu đảo và tối thượng; các huy hiệu khác giữ huy chương / ổ khóa
function badgeIco(b){const m=/^([nl]?isl)(\d)-(\d)$/.exec(b.id);
  if(m)return svgIco(ISL_DK[+m[2]],TIER_ART[m[1]+'-'+m[3]],'bico');
  if(b.id==='king')return svgIco('#0C447C',TIER_ART.king,'bico');
  if(b.id==='legend')return svgIco('#26215C',TIER_ART.legend,'bico');
  if(b.id==='god')return svgIco('#042C53',TIER_ART.god,'bico');
  if(OTHER_ICO[b.id])return svgIco(OTHER_ICO[b.id][0],OTHER_ICO[b.id][1],'bico');
  return '';}
const MEDAL='<svg class="medal-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l-2.5 6h-3z"/><circle cx="12" cy="15" r="6"/></svg>';
const LOCK='<svg class="medal-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const TIERS=[['dong','Đồng',.4],['bac','Bạc',.7],['vang','Vàng',1]];
// chuỗi bậc Nâng cao tiếp nối Đồng–Bạc–Vàng: id vẫn là <trò>-nc-dong/bac/vang
const NTIERS=[['dong','Titan',.4,'titan'],['bac','Platinum',.7,'plat'],['vang','Emerald',1,'emer']];
// Thử thách tiếp nối: Sapphire–Ruby–Diamond, id <trò>-tt-dong/bac/vang
const LTIERS=[['dong','Sapphire',.4,'saph'],['bac','Ruby',.7,'ruby'],['vang','Diamond',1,'kc']];
const GAMEB=()=>GAMES.filter(g=>g.id!=='thi-thu');
function badgeList(x,ess){
  const st=(x&&x.stats)||{},sv=st.solved||{},E=ess||[],out=[];
  for(const g of GAMEB()){const n=bank(g.id).length,got=(sv[g.id]||[]).length;
    TIERS.forEach(([k,name,p])=>{const need=Math.ceil(n*p);out.push({id:g.id+'-'+k,grp:'Bộ câu hỏi',tier:k,isl:g.is,name:name+' · '+g.name,how:`Trả lời đúng ngay lần đầu ${need}/${n} câu khác nhau của trò ${g.name}.`,have:Math.min(got,need),need,ok:got>=need})})}
  for(const g of NCG().filter(g=>g.base!=='thi-thu')){const n=bank(g.id).length,got=(sv[g.id]||[]).length;
    NTIERS.forEach(([k,name,p,t])=>{const need=Math.ceil(n*p);out.push({id:g.id+'-'+k,grp:'Bộ câu hỏi',tier:t,isl:g.is,name:name+' · '+g.name,how:`Trả lời đúng ngay lần đầu ${need}/${n} câu Nâng cao của trò ${g.name}.`,have:Math.min(got,need),need,ok:got>=need})})}
  // chuỗi huy hiệu đảo (phiêu lưu biển): Thủy thủ nhí (Đồng) → Nhà thám hiểm (Bạc) → Thợ săn kho báu (Vàng) → Hoa tiêu (Titan) → Thuyền trưởng (Platinum) → Đô đốc (Emerald); Thử thách thêm Chúa đảo → Chủ nhân Rồng biển → Thần biển
  ISLANDS.forEach((isl,k)=>{const gs=GAMEB().filter(g=>g.is===k),has=id=>gs.filter(g=>(out.find(b=>b.id===g.id+id)||{}).ok).length,short=isl.name.replace('Đảo ','');
    [['isl'+k+'-1','dong','Thủy thủ nhí','-dong','Đồng'],['isl'+k+'-3','bac','Nhà thám hiểm','-bac','Bạc'],['isl'+k+'-2','vang','Thợ săn kho báu','-vang','Vàng'],
     ['nisl'+k+'-1','titan','Hoa tiêu','-nc-dong','Titan'],['nisl'+k+'-3','plat','Thuyền trưởng','-nc-bac','Platinum'],['nisl'+k+'-2','emer','Đô đốc','-nc-vang','Emerald'],
     ['lisl'+k+'-1','saph','Chúa đảo','-tt-dong','Sapphire'],['lisl'+k+'-3','ruby','Chủ nhân Rồng biển','-tt-bac','Ruby'],['lisl'+k+'-2','kc','Thần biển','-tt-vang','Diamond']]
    .forEach(([id,tier,name,suf,tn])=>{const lv=(/^-(nc|tt)-/.exec(suf)||[])[1],gl=lv?gs.filter(g=>bank(g.id+'-'+lv).length):gs;if(!gl.length)return;
      const hv=gl.filter(g=>(out.find(b=>b.id===g.id+suf)||{}).ok).length,lvn=lv==='nc'?' có mức Nâng cao':lv==='tt'?' có mức Thử thách':'';
      out.push({id,grp:'Đảo',tier,isl:k,name:name+' '+isl.name,short:name,hs:gl.length===1?`${tn} ở trò ${gl[0].name}`:`${tn} ở cả ${gl.length} trò${lvn}`,how:gl.length===1?`${tn} ở trò ${gl[0].name} (trò duy nhất${lvn} của ${isl.name}).`:`${tn} ở cả ${gl.length} trò${lvn} của ${isl.name}.`,have:hv,need:gl.length,ok:hv===gl.length})})});
  for(const g of L3G().filter(g=>g.base!=='thi-thu')){const n=bank(g.id).length,got=(sv[g.id]||[]).length;
    LTIERS.forEach(([k,name,p,t])=>{const need=Math.ceil(n*p);out.push({id:g.id+'-'+k,grp:'Bộ câu hỏi',tier:t,isl:g.is,name:name+' · '+g.name,how:`Trả lời đúng ngay lần đầu ${need}/${n} câu Thử thách của trò ${g.name}.`,have:Math.min(got,need),need,ok:got>=need})})}
  const ms=st.maxStreak||0;[[10,'Ngọn lửa nhỏ'],[20,'Ngọn lửa lớn'],[30,'Ngọn lửa bất diệt']].forEach(([n,name],i)=>out.push({id:'streak'+n,grp:'Chuỗi đúng',tier:TIERS[i][0],name,hs:`Chuỗi ${n} câu đúng`,how:`Đúng liên tiếp ${n} câu trong một lượt chơi.`,have:Math.min(ms,n),need:n,ok:ms>=n}));
  // Hoàn hảo: chuỗi cung thủ, đếm tổng số lượt chơi không sai câu nào (khác Chuỗi đúng: đúng liền trong một lượt)
  const pf=st.perfect||0;[[5,'Mắt tinh','dong'],[10,'Tay vững','bac'],[20,'Xạ thủ','vang'],[35,'Thiện xạ','titan'],[50,'Bách phát bách trúng','plat'],[100,'Thần tiễn','emer']]
  .forEach(([n,name,tier])=>out.push({id:'perfect'+n,grp:'Hoàn hảo',tier,name,hs:`${n} lượt không sai câu nào`,how:`Có ${n} lượt chơi đúng hết, không sai câu nào.`,have:Math.min(pf,n),need:n,ok:pf>=n}));
  const bd=st.bestDays||0;[[7,'Chăm học 7 ngày','bac'],[30,'Chăm học 30 ngày','vang']].forEach(([n,name,tier])=>out.push({id:'days'+n,grp:'Chăm chỉ',tier,name,hs:`Chơi liên tục ${n} ngày`,how:`Chơi liên tục ${n} ngày.`,have:Math.min(bd,n),need:n,ok:bd>=n}));
  // chuỗi Viết văn: đếm số đề khác nhau (nộp lại cùng một đề chỉ tính một lần)
  const de=f=>new Set(E.filter(f).map(e=>e.de)).size,sub=de(()=>true),fs=e=>e.pending?0:(e.stars||0),s2=de(e=>fs(e)>=2),full=de(e=>fs(e)===3),nc3=de(e=>e.nc&&fs(e)===3),l33=de(e=>e.tt&&fs(e)===3),hasL3=bank('thi-thu-tt').length>0;
  [['write5','dong','Cây bút tập sự','Nộp bài cho 5 đề thi thử khác nhau.',sub,5,'Nộp 5 đề khác nhau'],
   ['write2s','bac','Cây bút nhí','Có 10 đề thi thử đạt từ 2 sao trở lên.',s2,10,'10 đề từ 2 sao'],
   ['write3s','vang','Cây bút triển vọng','Có 10 đề thi thử đạt đủ yêu cầu (3 sao).',full,10,'10 đề đạt 3 sao'],
   ['writeN5','titan','Tác giả nhí','Có 10 đề thi thử Nâng cao đạt 3 sao.',nc3,10,'10 đề Nâng cao 3 sao'],
   ['writeN10','plat','Tác giả được yêu thích','Có 20 đề thi thử Nâng cao đạt 3 sao.',nc3,20,'20 đề Nâng cao 3 sao'],
   ['writeN20','emer','Tác giả nổi tiếng','Có 35 đề thi thử Nâng cao đạt 3 sao.',nc3,35,'35 đề Nâng cao 3 sao'],
   ...(hasL3?[['writeL10','saph','Nhà văn trẻ','Có 10 đề thi thử Thử thách đạt 3 sao.',l33,10,'10 đề Thử thách đạt 3 sao'],
   ['writeL20','ruby','Nhà văn tài năng','Có 20 đề thi thử Thử thách đạt 3 sao.',l33,20,'20 đề Thử thách đạt 3 sao'],
   ['writeL35','kc','Đại văn hào','Có 35 đề thi thử Thử thách đạt 3 sao.',l33,35,'35 đề Thử thách đạt 3 sao']]:[])]
  .forEach(([id,tier,name,how,have,need,hs])=>out.push({id,grp:'Viết văn',tier,name,how,hs,have:Math.min(have,need),need,ok:have>=need}));
  // số đảo cần cho huy hiệu tối thượng = số đảo có chuỗi huy hiệu bậc đó (đảo chưa đủ mức ở mọi trò thì chưa tính)
  const NI=ISLANDS.length,NNI=new Set(out.filter(b=>/^nisl\d-2$/.test(b.id)).map(b=>b.isl)).size,NLI=new Set(out.filter(b=>/^lisl\d-2$/.test(b.id)).map(b=>b.isl)).size;
  const kings=out.filter(b=>/^isl\d-2$/.test(b.id)&&b.ok).length;
  out.push({id:'king',grp:'Tối thượng',tier:'vang',name:'Vua Đảo Câu Văn',hs:`Đủ ${NI} huy hiệu Thợ săn kho báu`,how:`Có đủ ${NI} huy hiệu Thợ săn kho báu (Vàng ở mọi trò của cả ${NI} đảo).`,have:kings,need:NI,ok:kings>=NI});
  const legends=out.filter(b=>/^nisl\d-2$/.test(b.id)&&b.ok).length;
  out.push({id:'legend',grp:'Tối thượng',tier:'emer',name:'Huyền thoại Đảo Câu Văn',hs:`Đủ ${NNI} huy hiệu Đô đốc`,how:`Có đủ ${NNI} huy hiệu Đô đốc (Emerald ở mọi trò của ${NNI} đảo đã có mức Nâng cao).`,have:legends,need:NNI,ok:legends>=NNI});
  if(L3G().length){const gods=out.filter(b=>/^lisl\d-2$/.test(b.id)&&b.ok).length;
    out.push({id:'god',grp:'Tối thượng',tier:'kc',name:'Thủy Thần Đảo Câu Văn',hs:`Đủ ${NLI} huy hiệu Thần biển`,how:`Có đủ ${NLI} huy hiệu Thần biển (Diamond ở mọi trò của ${NLI} đảo đã có mức Thử thách).`,have:gods,need:NLI,ok:gods>=NLI})}
  return out;
}
function BREWARD(id){let m=/^([a-z-]+)-tt-(dong|bac|vang)$/.exec(id);if(m)return {dong:350,bac:400,vang:450}[m[2]]*ISL_MUL[gameIsl(m[1])];m=/^lisl(\d)-([123])$/.exec(id);if(m)return {1:700,3:800,2:900}[m[2]]*ISL_MUL[+m[1]];m=/^([a-z-]+)-nc-(dong|bac|vang)$/.exec(id);if(m)return {dong:200,bac:250,vang:300}[m[2]]*ISL_MUL[gameIsl(m[1])];m=/^nisl(\d)-([123])$/.exec(id);if(m)return {1:400,3:500,2:600}[m[2]]*ISL_MUL[+m[1]];m=/^([a-z-]+)-(dong|bac|vang)$/.exec(id);if(m)return {dong:50,bac:100,vang:150}[m[2]]*ISL_MUL[gameIsl(m[1])];m=/^isl(\d)-([123])$/.exec(id);if(m)return {1:100,3:200,2:300}[m[2]]*ISL_MUL[+m[1]];return {streak10:100,streak20:200,streak30:300,perfect5:200,perfect10:250,perfect20:300,perfect35:350,perfect50:400,perfect100:450,days7:150,days30:300,write5:200,write2s:300,write3s:400,writeN5:600,writeN10:800,writeN20:1200,king:1000,legend:2000,god:3000,writeL10:1500,writeL20:2000,writeL35:3000}[id]||0}
function badgeHtml(b,paid){const n=BREWARD(b.id);return `<div class="bdg ${b.ok?'on':'off'} t-${b.tier}" title="${esc(b.name+': '+b.how)}"><span class="medal">${badgeIco(b)||(b.ok?MEDAL:LOCK)}</span><b>${esc(b.short||b.name)}</b><span class="fine">${esc(b.hs||b.how)}</span><div class="bfoot"><div class="meter sm${b.ok?' full':''}"><div style="width:${b.ok?100:Math.round(b.have/b.need*100)}%"></div></div>${b.ok?'<span class="fine got">✓ Đã mở khóa</span>':`<span class="fine">${b.have}/${b.need}</span>`}<span class="rw">${b.ok?((paid||[]).includes(b.id)?`Đã nhận ${vn(n)} xu`:`Sẽ nhận ${vn(n)} xu sau lượt chơi tới`):`Thưởng ${vn(n)} xu`}</span></div></div>`}
function gameBadgeCard(g,sv){const n=bank(g.id).length,got=Math.min((sv[g.id]||[]).length,n),nid=g.id+'-nc',nn=bank(nid).length,ng=Math.min((sv[nid]||[]).length,nn),lid=g.id+'-tt',ln=bank(lid).length,lg=Math.min((sv[lid]||[]).length,ln);
  const bar=(lbl,a,t)=>`<div class="lvbar"><span>${lbl}</span><div class="meter sm"><div style="width:${t?Math.round(a/t*100):0}%"></div></div><span class="fine">${a}/${t}</span></div>`;
  return `<div class="gbdg c${g.is}"><b>${g.name}</b>${bar('Cơ bản',got,n)}${nn?bar('Nâng cao',ng,nn):''}${ln?bar('Thử thách',lg,ln):''}<span class="pips">${TIERS.map(([k,name,p])=>`<span class="pip t-${k}${got>=Math.ceil(n*p)?' on':''}" title="${name}: ${Math.ceil(n*p)} câu Cơ bản">${name}</span>`).join('')}</span><span class="pips">${nn?NTIERS.map(([k,name,p,t])=>`<span class="pip t-${t}${ng>=Math.ceil(nn*p)?' on':''}" title="${name}: ${Math.ceil(nn*p)} câu Nâng cao">${name}</span>`).join(''):''}</span>${ln?`<span class="pips">${LTIERS.map(([k,name,p,t])=>`<span class="pip t-${t}${lg>=Math.ceil(ln*p)?' on':''}" title="${name}: ${Math.ceil(ln*p)} câu Thử thách">${name}</span>`).join('')}</span>`:''}</div>`}
function badgePanel(x,ess){
  const L=badgeList(x,ess),sv=((x&&x.stats)||{}).solved||{};
  return `<p class="bsum">${MEDAL}<b>${L.filter(b=>b.ok).length}</b>/${L.length} huy hiệu</p>
    <h3 class="bgrp">Bộ câu hỏi</h3><p class="fine">Mỗi câu chỉ tính một lần, khi trả lời đúng ngay lần đầu (trò nhiều bước: đúng hết các bước). Đồng / Bạc / Vàng: 40% / 70% / 100% câu Cơ bản của trò; Titan / Platinum / Emerald: 40% / 70% / 100% câu Nâng cao. Thưởng: 50 · 100 · 150 · 200 · 250 · 300 xu, nhân hệ số của đảo (${islMulTxt()}).</p>
    <div class="gbdgs">${ISLANDS.flatMap((_,k)=>GAMEB().filter(g=>g.is===k)).map(g=>gameBadgeCard(g,sv)).join('')}</div>
    ${[...new Set(L.filter(b=>!b.grp.startsWith('Bộ câu hỏi')).map(b=>b.grp))].map(gp=>`<h3 class="bgrp">${gp}</h3>`+(gp==='Đảo'?ISLANDS.map((isl,k)=>{const r=L.filter(b=>b.grp===gp&&b.isl===k);return r.length?`<p class="isl-row c${k}">${islIco(k)}${isl.name}</p><div class="bdgs five">${r.map(b=>badgeHtml(b,(x&&x.paid)||[])).join('')}</div>`:''}).join(''):`<div class="bdgs">${L.filter(b=>b.grp===gp).map(b=>badgeHtml(b,(x&&x.paid)||[])).join('')}</div>`)).join('')}`;
}
function renderBadges(){
  G=null;
  if(!isStudent()){$app.innerHTML='<div class="board"><p>Bộ sưu tập huy hiệu dành cho học sinh đã nhập mã. Hãy nhập mã ở trang chủ.</p><div class="actions"><a class="primary" href="#">Về trang chủ</a></div></div>';return}
  $app.innerHTML=`<div class="bar"><a class="back" href="#">← Bản đồ</a><div class="gtitle">Huy hiệu của ${esc(me.name)}</div></div><div class="board">${badgePanel(xu,essays)}</div>`;
}
async function renderPlink(token){
  G=null;$app.innerHTML='<p class="fine">Đang tải báo cáo…</p>';
  try{const d=await call('plink',null,'&p='+encodeURIComponent(token));
    renderKid(d.student,{back:false,canComment:false,top:'<div class="acct"><span>Báo cáo chỉ để xem, dành cho phụ huynh.</span><a class="ghost sm" href="/">Về trang trò chơi</a></div>'})}
  catch(e){$app.innerHTML=`<div class="board"><p>${esc(e.message)}</p><div class="actions"><a class="primary" href="/">Về trang trò chơi</a></div></div>`}
}
async function dashAct(a,b){
  if(a==='d-ai'){TAB='ql';if(location.hash!=='#theo-doi')location.hash='theo-doi';else renderDash('theo-doi');setTimeout(()=>{const c=document.getElementById('aic');if(c)c.scrollIntoView({block:'start'})},300);return}
  if(a==='d-tab'){TAB=b.dataset.k;renderDash('theo-doi')}
  else if(a==='d-refresh'){DASH=null;renderDash(location.hash.slice(1)||'theo-doi')}
  else if(a==='d-open'){location.hash='hs-'+b.dataset.code}
  else if(a==='d-owner'){const sel=b.parentElement.querySelector('select');b.disabled=true;
    try{await call('owner.set',{code:b.dataset.code,login:sel.value});DASH=null;renderDash(location.hash.slice(1)||'theo-doi')}catch(e){b.disabled=false;b.textContent=e.message}}
  else if(a==='d-copy'){const l=b.dataset.link;try{await navigator.clipboard.writeText(l);b.textContent='Đã sao chép'}catch(e){const i=document.createElement('input');i.readOnly=true;i.value=l;i.className='plain-in linkbox';b.replaceWith(i);i.select()}}
  else if(a==='d-reset'||a==='d-delessay'){
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=a==='d-reset'?'Bấm lần nữa: xóa hết sao và bài viết':'Bấm lần nữa để xóa';b.classList.add('danger');return}
    try{
      if(a==='d-reset'){await call('reset',{code:b.dataset.code});DASH=null}
      else{const d=await call('essay.remove',{code:b.dataset.code,at:b.dataset.at});const st=DASH.students.find(s=>s.code===b.dataset.code);if(st)st.essays=d.essays}
      renderDash(location.hash.slice(1)||'theo-doi');
    }catch(e){b.textContent=e.message}
  }
}
async function saveComment(f){
  const text=f.querySelector('textarea').value,msg=f.querySelector('.saved');
  try{const d=await call('comment',{code:f.dataset.code,at:f.dataset.at,text});const st=DASH&&DASH.students.find(s=>s.code===f.dataset.code);if(st)st.essays=d.essays;msg.textContent='Đã lưu nhận xét.'}
  catch(e){msg.textContent=e.message}
}

/* Dàn ý tốc ký: kéo ý thả vào ô (chuột và cảm ứng, dùng pointer events). Chạm ý rồi chạm ô vẫn dùng được. */
let DYD=null;
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.dy .idea[data-op="pick"]');if(!b||!G||e.button>0)return;
  DYD={b,j:+b.dataset.j,x:e.clientX,y:e.clientY,ghost:null,over:null,id:e.pointerId};
});
document.addEventListener('pointermove',e=>{
  const d=DYD;if(!d||e.pointerId!==d.id)return;
  if(!d.ghost){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;
    const r=d.b.getBoundingClientRect();d.ghost=d.b.cloneNode(true);d.ghost.className='idea dy-ghost';d.ghost.style.width=r.width+'px';
    d.dx=d.x-r.left;d.dy=d.y-r.top;document.body.appendChild(d.ghost);d.b.classList.add('dragging');document.body.classList.add('dy-drag')}
  e.preventDefault();
  d.ghost.style.transform=`translate(${e.clientX-d.dx}px,${e.clientY-d.dy}px)`;
  const el=document.elementFromPoint(e.clientX,e.clientY),s=el&&el.closest('.dy .slot');
  if(s!==d.over){if(d.over)d.over.classList.remove('over');if(s)s.classList.add('over');d.over=s}
  // kéo gần mép màn hình thì tự cuộn để tới các ô ở dưới
  const H=window.innerHeight;if(e.clientY>H-60)window.scrollBy(0,14);else if(e.clientY<60)window.scrollBy(0,-14);
},{passive:false});
function dyDrop(e){
  const d=DYD;if(!d||e.pointerId!==d.id)return;DYD=null;
  if(!d.ghost)return;  // chỉ là chạm: để sự kiện click xử lý như cũ
  d.ghost.remove();d.b.classList.remove('dragging');document.body.classList.remove('dy-drag');if(d.over)d.over.classList.remove('over');
  window.dyNoClick=Date.now();
  if(e.type==='pointerup'&&d.over&&G&&G.onAct){const prev=G.msg;G.sel=d.j;G.onAct({op:'put',s:d.over.dataset.s});xuJudge(prev)}
}
document.addEventListener('pointerup',dyDrop);document.addEventListener('pointercancel',dyDrop);

/* ---------- Sự kiện ---------- */
document.addEventListener('click',e=>{
  if(window.dyNoClick&&Date.now()-window.dyNoClick<400)return;  // vừa kéo thả xong: bỏ cú click đi kèm
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='logout'){logout();return}
  if(a==='go-login'){location.hash='';setTimeout(()=>{const i=document.getElementById('codein');if(i){i.scrollIntoView({block:'center'});i.focus()}},80);return}
  if(a==='reload'){location.reload();return}
  if(a.startsWith('d-')){dashAct(a,b);return}
  if(a.startsWith('g-')){giftAct(a,b);return}
  if(a==='a-sign'){adjSign(b);return}
  if(!G)return;
  const prev=G.msg;
  if(a==='pick'){clickPick(+b.dataset.j);xuJudge(prev)}
  else if(a==='x'&&G.onAct){G.onAct(b.dataset);xuJudge(prev)}
  else if(a==='next')next();
  else if(a==='again'){startGame(G.g);window.scrollTo(0,0)}
  else if(a==='submit')submitThi();
  else if(a==='tlsend')sendTL();
  else if(a==='newde'){G.newDe();render()}
  else if(a==='hint'){G.hintOpen=!G.hintOpen;if(G.hintOpen)G.usedHint=true;const t=G.text;render();const ta=document.getElementById('essay');if(ta&&ta.value!==t){ta.value=t}}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const r=e.target.closest&&e.target.closest('tr[data-act="d-open"]');if(r)dashAct('d-open',r)}});
document.addEventListener('submit',async e=>{
  const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
  const kind=f.dataset.form;
  if(kind==='student'){
    const er=document.getElementById('err-s'),v=document.getElementById('codein').value.trim().toUpperCase();
    if(!v){er.textContent='Em nhập mã trước nhé.';return}
    try{me=await call('login.student',{code:v});essays=[];await loadMine();renderTotal();renderMap()}catch(x){er.textContent=x.message}
  }else if(kind==='staff'){
    const er=document.getElementById('err-t'),login=document.getElementById('login').value.trim(),password=document.getElementById('pw').value;
    if(!login||!password){er.textContent='Nhập tên đăng nhập và mật khẩu.';return}
    try{await call('login.staff',{login,password});const m=await call('me');me=m.role?m:null;best={};DASH=null;renderTotal();if(location.hash==='#theo-doi')route();else location.hash='theo-doi'}catch(x){er.textContent=x.message}
  }else if(kind==='comment')saveComment(f);
  else if(kind==='gifts')saveGifts(f);
  else if(kind==='adj')saveAdj(f);
});
document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('form[data-form="adj"]');if(f)adjPrev(f)});
function route(){
  const p=new URLSearchParams(location.search).get('p');if(p)return renderPlink(p);
  const h=location.hash.slice(1);
  if(h==='theo-doi'||h.startsWith('hs-'))return renderDash(h);
  if(h==='qua')return renderShelf();
  if(h==='huy-hieu')return renderBadges();
  const ik=h.startsWith('dao-')?ISL_SLUG.indexOf(h.slice(4)):-1;
  const g=GAMES.find(x=>x.id===h)||NCG().find(x=>x.id===h)||L3G().find(x=>x.id===h);if(g)startGame(g);else renderMap(ik>=0?ik:undefined);window.scrollTo(0,0);
}
addEventListener('hashchange',route);
$app.innerHTML='<p class="fine">Đang tải…</p>';
boot();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
