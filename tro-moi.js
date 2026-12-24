'use strict';
/* Khung 14 trò mới (mockup 28, Human duyệt 22/12/2026). Nạp TRƯỚC app.js; các hàm bên trong chỉ chạy khi vào trò nên dùng được esc, bar, G... của app.js.
   Trò chưa có câu hỏi (BANK['<id>'] trống) chỉ hiện thẻ "Sắp có"; có câu hỏi thì tự mở. Trò cũ không đổi.
   Mẫu dữ liệu từng trò: data/mau-14-tro.js (không nạp trên web). Khi thêm câu hỏi thật: thêm file data + thẻ script trong index.html,
   và thêm id vào GAME_BASE, BANK_ROWS, ISL_GAMES trong api/app.js (chưa thêm thì máy chủ không lưu sao, xu của trò đó).
   Quy ước chữ trong dữ liệu:
     sai: ['câu nhiễu~lý do sai', '≈câu gần đúng~lý do']      [từ~lý do] = chỗ chạm sai      [*từ] = chỗ chạm đúng
     {từ} = tô màu      # = xuống dòng      ___ = chỗ trống      *chữ* trong lời giải = in đậm */
const TRO14=[
 {id:'cuu-cau',is:0,name:'Biệt đội cứu câu',skill:'Khám xem câu thiếu chủ ngữ hay vị ngữ, rồi ném phao cứu câu.'},
 {id:'bien-hinh',is:0,name:'Câu biến hình',skill:'Biến câu kể thành câu hỏi, câu cảm, câu khiến mà vẫn giữ đúng ý.'},
 {id:'san-rong',is:1,name:'Săn rồng nhiều đầu',skill:'Mỗi vế câu là một đầu rồng. Đếm đầu để biết câu đơn hay câu ghép.'},
 {id:'soi-chi',is:1,name:'Sợi chỉ thần',skill:'Luồn chỉ nối hai câu bằng cách lặp từ, thay thế hoặc dùng từ nối.'},
 {id:'moi-noi',is:1,name:'Mối nối tàng hình',skill:'Nối các vế câu không cần kết từ: dùng dấu phẩy, chấm phẩy, hai chấm.'},
 {id:'kho-bau',is:2,name:'Kho báu trăm món',skill:'Nhặt hết các món được liệt kê vào rương, rồi tìm tác dụng.'},
 {id:'lau-dai',is:2,name:'Lâu đài lộn ngược',skill:'Xoay câu đảo ngữ về thứ tự thường, rồi tìm từ được nhấn mạnh.'},
 {id:'khong-loi-dap',is:2,name:'Câu hỏi không lời đáp',skill:'Phân biệt câu hỏi để biết với câu hỏi để bộc lộ cảm xúc.'},
 {id:'hung-bien',is:4,name:'Đấu trường hùng biện',skill:'Chọn lí lẽ mạnh, dẫn chứng khớp để bảo vệ ý kiến của em.'},
 {id:'guong-than',is:4,name:'Gương thần hỏi em',skill:'Trả lời câu “Còn em thì sao?” đủ ý kiến, lí do, trải nghiệm thật.'},
 {id:'but-do',is:4,name:'Bút đỏ ra tay',skill:'Bắt lỗi dùng từ, lặp từ, thiếu liên kết trong đoạn văn rồi sửa.'},
 {id:'dao-dien',is:4,name:'Đạo diễn tí hon',skill:'Chọn chi tiết đắt cho từng cảnh quay để tả người đang hoạt động.'},
 {id:'van-tho',is:5,name:'Vũ điệu vần thơ',skill:'Tìm hai tiếng bắt vần, rồi đặt nhịp ngắt cho câu thơ.'},
 {id:'chan-dung',is:5,name:'Chân dung bí ẩn',skill:'Lần theo hành động, lời nói để đoán phẩm chất nhân vật.'}
];
const tro14Has=g=>((window.BANK||{})[g.id]||[]).length>0;

// Bọc trong hàm để tên biến bên trong không trùng với app.js; chỉ đưa ra BUILD14.
const BUILD14=(()=>{
/* ---------- Mảnh giao diện dùng chung ---------- */
const tB=s=>esc(s).replace(/\*([^*]+)\*/g,'<b>$1</b>');
const tHl=(h,c='hl')=>`<span class="pt ${c}">${h}</span>`;
const tF=(s,fill)=>esc(s).replace(/___/g,fill||'<span class="blank">?</span>').replace(/\{([^}]+)\}/g,(m,x)=>tHl(x)).replace(/#/g,'<br>');
const tSen=(h,c='')=>`<div class="sentence ${c}">${h}</div>`;
const tScene=(ico,title,body,dn)=>`<div class="scene${dn?' dn':''}"><div class="sct"><span class="em" aria-hidden="true">${ico}</span><b>${title}</b></div>${body||''}</div>`;
const tLoot=(got,n)=>`<div class="loot">${Array.from({length:n},(_,i)=>got[i]?`<span>${esc(got[i])}</span>`:'<span class="e"></span>').join('')}</div>`;
const tRE=/\[(\*?)([^\]~]*)(?:~([^\]]*))?\]/g;
const tPlain=s=>s.replace(tRE,'$2');
const tMark=s=>tF(s.replace(tRE,(m,ok,t)=>ok?`{${t}}`:t));
const tGood=s=>[...s.matchAll(tRE)].filter(m=>m[1]).map(m=>m[2]);
// chuỗi có [chỗ chạm] → danh sách mảnh
function tParse(s){const out=[];let i=0,p=0;for(const m of s.matchAll(tRE)){if(m.index>p)out.push(s.slice(p,m.index));out.push({i:i++,ok:!!m[1],t:m[2],why:m[3]});p=m.index+m[0].length}if(p<s.length)out.push(s.slice(p));return out}
const tOpts=(ok,sai,pre)=>shuffle([{t:ok,ok:true,pre},...(sai||[]).map(x=>{const [t,why]=x.split('~');return {t:t.replace(/^≈/,''),why,weak:t.startsWith('≈'),pre}})]);
// vẽ chỗ chạm của bước đang chơi; kind: chunk (viền nét đứt) | cut (kéo cắt) | tp (chữ thường, không lộ chỗ)
function tTap(kind){return G.tk.map(x=>{if(typeof x==='string')return tF(x);if(x.html)return x.html;
  const hit=G.hit.has(x.i),miss=G.tried.includes(x.i),c=hit?' on':miss?' miss':'';
  return `<span class="${kind}${c}" role="button" ${hit||miss?'aria-disabled="true"':`tabindex="0" data-act="x" data-c="${x.i}"`}${kind==='cut'?' aria-label="Cắt ở đây"':''}>${kind==='cut'?'✂':esc(x.t)}</span>`}).join('')}
function tDragon(n,ve){const cx=150,xs=[[150],[85,215],[55,150,245],[34,111,189,266]][n-1]||[150],r=n>3?.8:1;
  return `<svg class="drg" viewBox="0 0 300 162" role="img" aria-label="Rồng ${n} đầu"><ellipse cx="150" cy="128" rx="62" ry="27" fill="var(--ic)"/><path d="M205 128 q48 6 58 -20 q4 30 -22 40 q-22 8 -44 -4z" fill="var(--ic)"/><path d="M262 104 l14 -8 -4 18z" fill="var(--warn)"/>
  ${xs.map(x=>`<path d="M${cx+(x-cx)*.35} 118 Q${x} 104 ${x} 58" stroke="var(--ic)" stroke-width="17" fill="none" stroke-linecap="round"/><g transform="translate(${x} 42) scale(${r})"><path d="M-15 -14 l-5 -17 13 10z M15 -14 l5 -17 -13 10z" fill="var(--warn)"/><rect x="-25" y="-20" width="50" height="40" rx="18" fill="var(--ic)"/><circle cx="-9" cy="-4" r="5.5" fill="#fff"/><circle cx="9" cy="-4" r="5.5" fill="#fff"/><circle cx="-8" cy="-3" r="2.6" fill="#221c33"/><circle cx="10" cy="-3" r="2.6" fill="#221c33"/><path d="M-9 9 q9 7 18 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join('')}
  <ellipse cx="150" cy="136" rx="40" ry="16" fill="var(--ic-bg)"/><rect x="112" y="146" width="17" height="12" rx="5" fill="var(--ic)"/><rect x="171" y="146" width="17" height="12" rx="5" fill="var(--ic)"/></svg>${ve?`<div class="heads" style="grid-template-columns:repeat(${n>3?2:n},minmax(0,1fr))">${ve.map(v=>`<span>${esc(v)}</span>`).join('')}</div>`:''}`}
const tCastle=up=>`<svg class="cst${up?'':' flip'}" viewBox="0 0 200 92" role="img" aria-label="${up?'Lâu đài đứng thẳng':'Lâu đài lộn ngược'}"><path d="M20 92V44h14v-9h9v9h14v18h24V30h38v32h24V44h14v-9h9v9h14v48z" fill="var(--ic)"/><path d="M76 30 100 6l24 24z M16 44l22-22 22 22z M140 44l22-22 22 22z" fill="var(--warn)"/><path d="M88 92V74a12 12 0 0 1 24 0v18z" fill="var(--ic-bg)"/><circle cx="100" cy="45" r="6" fill="var(--ic-bg)"/></svg>`;
const tPower=p=>`<div class="meter-row"><span>Sức thuyết phục</span><div class="meter"><div style="width:${p}%"></div></div><span>${p}%</span></div>`;
const tFilm=(R,k)=>`<div class="film">${R.canh.map((c,i)=>`<span class="${i<k?'ok':i===k?'cur':''}">${esc(c.n)}</span>`).join('')}</div>`;
const tMirror=h=>`<div class="mir"><div class="glass">${h}</div></div>`;
const tSlots=(R,k,n=3)=>`<div class="sl3">${[['Ý kiến',R.yk],['Lí do',R.ld],['Trải nghiệm',R.tn]].slice(0,n).map(([n,v],i)=>`<div class="${i<k?'ok':i===k?'cur':''}"><b>${n}</b><span>${i<k?esc(v):'?'}</span></div>`).join('')}</div>`;

/* ---------- Khung chung ----------
   Mỗi trò: per (câu mỗi lượt), u (chữ đếm), nx (nút tiếp), st (tên các bước), ph(R) → danh sách bước, xong(R) → cảnh khi xong.
   Một bước: s (thứ tự trên thanh bước), sc (cảnh), ask, sau (phần dưới câu hỏi), rồi một trong: opts (chọn 1) · tap (chạm đủ chỗ đúng) · xep (xếp thứ tự) · viet (bé tự viết, không chấm: xem tViet). */
// Bé tự viết kỉ niệm của mình (mockup 30). G.vt: chữ bé viết (chỉ nằm trong máy, không lưu), G.vr: lời gương, G.vw: đang chờ gương.
const tNho='Đây là kỉ niệm của em nên không có đúng hay sai.';
function tViet(P){const R=G.vr;
  return `<label class="viet"><b>Trải nghiệm của em</b><textarea id="vtext" rows="6" maxlength="1500" placeholder="Em kể 2–4 câu bằng lời của mình nhé…"${G.vw?' disabled':''}>${esc(G.vt||'')}</textarea></label>`
  +(R?`<div class="scene" role="status"><div class="sct"><span class="em" aria-hidden="true">🪞</span><b>Gương thần nói với em</b></div><div class="bub nho">${esc(R.thich)}</div>${R.lon?'<div class="bub nho">Chuyện này em hãy kể cho bố mẹ, thầy cô hoặc một người lớn mà em tin nhé. Em cũng có thể gọi số <b>111</b>, tổng đài bảo vệ trẻ em, gọi miễn phí vào bất cứ lúc nào.</div>':`<div class="bub nho"><b>${R.may?'Em thử nghĩ thêm:':'Em kể thêm nhé:'}</b> ${esc(R.hoi)}</div>`}</div>`:'')
  +(G.ve?`<div class="msg weak" role="status"><span>${esc(G.ve)}</span></div>`:'')
  +(R?'<div class="actions"><button class="primary" data-act="x" data-v="xong">Xong, ghép vào bài</button><button class="ghost" data-act="x" data-v="them">Em viết thêm</button></div>'
     :`<div class="actions"><button class="primary" data-act="x" data-v="soi"${G.vw?' disabled':''}>${G.vw?'Gương đang lắng nghe…':'Soi gương'}</button></div>`)
  +`<p class="fine">${tNho}</p>`}
async function tSoi(R,P){const g=G,i=G.i,goi=P.goi||[],may={may:true,thich:'Cảm ơn em đã kể cho gương nghe một chuyện của riêng mình.',hoi:goi[goi.length-1]||'Lúc ấy trong lòng em thấy thế nào?'};
  if(!me){G.vr=may;return render()}          // khách: không gửi gì lên máy chủ
  G.vw=true;render();let r;
  try{const d=await call('guongnghe',{chuyen:R.chuyen,hoi:R.hoi,moi:R.hoiTn.replace(/\*/g,''),text:G.vt.trim()});r=d.thich&&(d.hoi||d.lon)?d:may}catch(e){r=may}
  if(G!==g||G.i!==i||G.done)return;          // bé đã sang trang khác
  G.vw=false;G.vr=r;render()}
// Đọc xong mới có xu (mockup 32): trò có doc:true giữ xu của câu trong G.giu, bé đọc hết đoạn văn hoàn chỉnh rồi bấm nhận.
// Nút mở khi bé đã kéo tới cuối đoạn và đã qua thời gian đọc tối thiểu (tDocTu từ mỗi giây).
const tDocTu=5,tLuatKey=()=>'dcv-luat-doc-'+(me&&me.code||'guest');
const tCho=()=>(G.giu||[]).reduce((a,x)=>a+x[1],0);
const tLuat=()=>`<div class="luat"><span class="em" aria-hidden="true">📖</span><div><p><b>Luật mới:</b> chọn đúng xong, em đọc hết đoạn văn hoàn chỉnh thì mới được cộng xu.</p><button data-act="x" data-v="hieu">Em hiểu rồi</button></div></div>`;
const tDocNhac=()=>G.dp>=100?'Em đọc xong rồi, giỏi lắm!':G.dc?'Em đọc chậm lại, cảm nhận từng câu nhé.':'Em kéo xuống đọc tiếp cho hết đoạn nhé.';
function tDocBar(){const ok=G.dp>=100,n=tCho();
  return `<div class="docbar${ok?' ok':''}" id="docbar"><p class="lb" id="doclb" role="status">${tDocNhac()}</p><div class="meter" role="progressbar" aria-label="Đã đọc" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(G.dp)}"><div style="width:${G.dp}%"></div></div><button class="primary${ok?'':' khoa'}" data-act="x" data-v="nhan" aria-disabled="${!ok}">${ok?`Em đã đọc xong, nhận ${n} xu`:`🔒 Đọc hết đoạn để nhận ${n} xu`}</button>${ok?'':`<button class="bo" data-act="x" data-v="bo">${G.i+1>=G.n?'Xem kết quả':'Sang '+lc(T14[baseId(G.g.id)].u)+' khác'}, không nhận xu</button>`}</div>`}
let tDocHen=0;
function tDocXem(){clearInterval(tDocHen);const g=G,i=G.i,P=[...$app.querySelectorAll('.t14 .scene .para')].filter(p=>!p.closest('details'));if(!P.length){G.dp=100;return}
  const tu=P.reduce((a,p)=>{const c=p.cloneNode(true);c.querySelectorAll('s').forEach(x=>x.remove());return a+c.textContent.trim().split(/\s+/).length},0),nhip=250,buoc=100/(tu/tDocTu*1000/nhip);
  tDocHen=setInterval(()=>{const B=document.getElementById('docbar');if(G!==g||G.i!==i||!B)return clearInterval(tDocHen);if(document.hidden)return;
    const day=B.getBoundingClientRect().top,a=P[0].getBoundingClientRect().top,z=P[P.length-1].getBoundingClientRect().bottom;
    if(z<=day+4)G.dc=true;
    const tran=G.dc?100:Math.min(95,Math.max(0,(day-a)/(z-a))*100);   // chưa kéo tới đâu thì thanh chưa đầy tới đó
    G.dp=Math.min(100,Math.max(G.dp,Math.min(tran,G.dp+buoc)));
    if(G.dp>=100){clearInterval(tDocHen);B.outerHTML=tDocBar();return}
    const m=B.querySelector('.meter');m.firstElementChild.style.width=G.dp+'%';m.setAttribute('aria-valuenow',Math.round(G.dp));
    const l=document.getElementById('doclb'),t=tDocNhac();if(l.textContent!==t)l.textContent=t},nhip)}
function t14Build(id){const T=T14[id];
  G.qsx=pickK(qbank(id),T.per);G.n=G.qsx.length;
  const enter=()=>{const p=G.phs[G.k],P=G.P=typeof p==='function'?p():p;G.tried=[];G.hit=new Set();G.ord=[];G.tk=P.tk||(P.tap?tParse(P.tap):[]);
    if(P.xep)P.opts=shuffle(P.xep.map(t=>({t})))};
  const init=()=>{if(T.doc&&!isStaff())G.giu=[];G.dp=0;G.dc=false;G.nhan=0;G.mat=false;G.k=0;G.miss=false;G.done=false;G.vt='';G.vr=null;G.vw=false;G.ve='';G.R=G.qsx[G.i];if(!G.R)return;G.phs=T.ph(G.R);enter()};
  init();
  const run=f=>typeof f==='function'?f():f||'';
  G.view=()=>{
    if(G.i>=G.n)renderEnd();
    else{const R=G.R,P=G.P,names=typeof T.st==='function'?T.st(R):T.st,cho=T.doc&&G.done?tCho():0;
      const st=`<div class="stp">${names.map((n,j)=>{const d=G.done||j<P.s;return `<span class="${d?'d':j===P.s?'c':''}"><i>${d?'✓':j+1}</i>${esc(n)}</span>`}).join('')}${T.doc?`<span class="${G.done?(cho?'c':'d'):'xb'}"><i>${G.done&&!cho?'✓':names.length+1}</i>Đọc đoạn văn${!isStaff()&&!G.mat&&!G.nhan&&!solvedSet().has(rowKey())?' · nhận xu':''}</span>`:''}</div>`;
      let b;
      if(G.done)b=(cho||G.nhan?`<div class="cho${cho?'':' ok'}" role="status">${COIN}<span>${cho?`Đúng rồi! ${cho} xu đang chờ em ở cuối đoạn văn.`:`Em đã nhận ${G.nhan} xu.`}</span></div>`:'')+T.xong(R)+msgHtml(G.msg)+(R.them?msgHtml({k:'info',t:tB(R.them)}):T.them?msgHtml({k:'info',t:T.them}):'')+(cho?tDocBar():nextBtn(G.i+1>=G.n,T.nx));
      else{const slots=P.xep?`<div class="ord">${P.xep.map((_,j)=>`<span class="${G.ord[j]?'f':''}">${j+1}${G.ord[j]?' · '+esc(G.ord[j]):''}</span>`).join('')}</div>`:'';
        const os=P.opts?`<div class="opts${P.col?' col':''}${P.cls?' '+P.cls:''}">${P.opts.map((o,j)=>{if(P.xep&&G.ord.includes(o.t))return '';const x=G.tried.includes(j);return `<button class="opt${x?(o.weak?' weak':' bad'):''}" data-act="x" data-j="${j}"${x&&!P.xep?' disabled':''}>${o.h||(o.pre||'')+esc(o.t)}</button>`}).join('')}</div>`:'';
        b=(T.doc&&!isStaff()&&!G.i&&!G.k&&!LS.get(tLuatKey(),0)?tLuat():'')+(P.viet&&G.vr?'':run(P.sc)+(P.ask?`<p class="ask">${P.ask}</p>`:'')+run(P.sau))+slots+os+(P.viet?tViet(P):'')+(G.msg&&!G.msg.s1?msgHtml(G.msg):'')}
      $app.innerHTML=bar(G.g,`${T.u} ${G.i+1}/${G.n}`)+`<div class="board t14 c${G.g.is}">${st}${b}</div>`}
    const h=$app.querySelector('.bar');if(h)h.classList.add('t14bar');
    if(G.i<G.n&&G.done&&T.doc&&tCho()&&G.dp<100)tDocXem();
    const vt=document.getElementById('vtext');if(vt)vt.addEventListener('input',()=>{G.vt=vt.value})};
  const adv=()=>{G.k++;if(G.k>=G.phs.length){G.done=true;if(T.doc&&tCho())setTimeout(()=>window.scrollTo(0,0));G.msg=G.P.viet?null:{k:'ok',t:tB(G.R.giai)}}else{enter();G.msg={k:'ok',t:'',s1:true}}};  // s1: tin nhắn tính xu của bước giữa, không hiện
  const wrong=(key,o,why)=>{G.miss=true;if(!G.k)G.mat=true;G.tried.push(key);G.msg={k:o.weak?'weak':'bad',t:tB(o.why||why||'Em đọc kĩ lại rồi thử nhé.')}};
  G.onAct=d=>{if(!G.R)return;
    if(d.v==='hieu'){LS.set(tLuatKey(),1);return render()}
    if(G.done){if(!T.doc||!tCho())return;
      if(d.v==='bo'){G.giu=[];G.boXu=true;return next()}
      if(d.v==='nhan'){if(G.dp<100){const l=document.getElementById('doclb');if(l)l.textContent='Chưa mở được. '+tDocNhac();return}
        const y=window.scrollY;G.nhan=tCho();xuNhan('Đọc xong đoạn văn');render();window.scrollTo(0,y)}
      return}
    const P=G.P;
    if(P.viet){if(G.vw)return;const ta=document.getElementById('vtext');if(ta)G.vt=ta.value;
      if(d.v==='them'){if(ta){ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);ta.scrollIntoView({block:'center'})}return}
      G.msg=null;G.ve=G.vt.trim().length<15?'Em kể thêm một chút nữa nhé, chỉ cần một, hai câu thôi.':'';if(G.ve)return render();
      if(d.v==='soi'){tSoi(G.R,P);window.scrollTo(0,0)}else if(d.v==='xong'){adv();render();window.scrollTo(0,0)}
      return}
    if(d.c!=null){const x=G.tk.find(t=>t.i===+d.c);if(!x||G.hit.has(x.i)||G.tried.includes(x.i))return;
      if(x.ok){G.hit.add(x.i);G.last=x;if(P.one||G.hit.size>=G.tk.filter(t=>t.ok).length)adv();else G.msg=null}
      else wrong(x.i,x,P.nhac);
      return render()}
    const j=+d.j,o=(P.opts||[])[j];if(!o)return;
    if(P.xep){if(o.t===P.xep[G.ord.length]){G.ord.push(o.t);G.tried=[];if(G.ord.length>=P.xep.length)adv();else G.msg=null}
      else{if(G.tried.includes(j))return;wrong(j,o,P.nhac)}
      return render()}
    if(G.tried.includes(j))return;
    if(o.ok)adv();else wrong(j,o,P.nhac);
    render()};
  G.onNext=()=>{G.total++;if(!G.miss)G.correct++;G.i++;init();G.msg=null};
}

const KIEU={ke:['Kể','câu kể'],hoi:['Hỏi','câu hỏi'],cam:['Cảm','câu cảm'],khien:['Khiến','câu khiến']};
const CACH={lap:['Lặp từ ngữ','câu sau lặp lại từ ngữ của câu trước'],thay:['Thay thế từ ngữ','câu sau dùng từ khác để chỉ cùng một đối tượng'],noi:['Dùng từ ngữ nối','câu sau có từ nối như *tuy nhiên, vì vậy, sau đó*']};
const DAU={',':['dấu phẩy','Dấu phẩy nối các vế kể việc diễn ra nối tiếp hoặc cùng lúc.'],';':['chấm phẩy','Dấu chấm phẩy ngăn hai vế ngang hàng, thường khi trong vế đã có dấu phẩy.'],':':['hai chấm','Dấu hai chấm báo hiệu phần sau giải thích, làm rõ phần trước.']};
// Đoạn hoàn chỉnh khoảng 10 câu: {1}{2}{3} trong doan là chỗ các câu bé đã chọn
const tBai=(d,a)=>`<p class="para">${esc(d).replace(/\{(\d)\}/g,(x,j)=>tHl(esc(a[j-1]),j==='2'?'hl2':undefined))}</p>`;
const T14={
 // {tn?:'Khi mùa xuân về', cn, vn, thieu:'cn'|'vn'|'cv'|'du', hoi:'Con gì?', nhac, sai:[], giai}
 'cuu-cau':{per:5,u:'Ca cứu hộ',nx:'Ca tiếp theo',st:['Khám câu','Ném phao'],
  ph:R=>{const TN=R.tn?R.tn+', ':'',up=s=>esc(cap(s)),hole=`<span class="blank">${esc(R.hoi||'?')}</span>`;
   const bro={cn:TN+R.vn,vn:TN+R.cn,cv:R.tn,du:TN+R.cn+' '+R.vn}[R.thieu],hol={cn:(TN?up(TN):'')+hole+' '+esc(R.vn),vn:up(TN+R.cn)+' '+hole,cv:up(TN)+hole}[R.thieu],name={cn:'Thiếu chủ ngữ',vn:'Thiếu vị ngữ',cv:'Thiếu cả chủ ngữ và vị ngữ',du:'Câu đã đủ'};
   const a=[{s:0,sc:()=>tScene('🚨','Có câu kêu cứu!',tSen(up(bro)+'.')),ask:'Câu này đang thiếu gì?',nhac:R.nhac,opts:Object.keys(name).filter(k=>k!=='cv'||LV||R.thieu==='cv').map(k=>({t:name[k],ok:k===R.thieu}))}];
   if(R.thieu!=='du')a.push({s:1,sc:()=>tScene('🚨','Câu '+lc(name[R.thieu]),tSen(hol+'.')),ask:'Ném chiếc phao nào để cứu câu?',opts:tOpts(R.thieu==='cn'?R.cn:R.thieu==='vn'?R.vn:R.cn+' '+R.vn,R.sai,'🛟 ')});
   return a},
  xong:R=>tScene('🎉',R.thieu==='du'?'Câu khỏe mạnh!':'Câu đã được cứu!',tSen((R.tn?esc(cap(R.tn))+', ':'')+tHl(esc(R.tn?R.cn:cap(R.cn))+'<sup>CN</sup>')+' '+tHl(esc(R.vn)+'<sup>VN</sup>','hl2')+'.'),1)},
 // {goc:'ke', ke:'Nam học bài.', hoi:['câu đúng','nhiễu~lý do',…], cam:[…], khien:[…], giai}
 'bien-hinh':{per:4,u:'Câu',nx:'Câu tiếp theo',st:R=>Object.keys(KIEU).filter(k=>k!==R.goc&&R[k]).map(k=>cap(KIEU[k][1])),
  ph:R=>{const ks=Object.keys(KIEU).filter(k=>k!==R.goc&&R[k]);return ks.map((k,i)=>({s:i,col:true,ask:`Hô biến thành <b>${KIEU[k][1]}</b>! Chọn câu đúng.`,opts:tOpts(R[k][0],R[k].slice(1)),
   sc:()=>tScene('🪄','Câu gốc · '+KIEU[R.goc][1],tSen(esc(R[R.goc]))+(i?`<div class="forms">${ks.slice(0,i).map(x=>`<div><b>${KIEU[x][0]}</b><span>${esc(R[x][0])}</span></div>`).join('')}</div>`:''))}))},
  xong:R=>{const ks=Object.keys(KIEU).filter(k=>R[k]);return tScene('✨',`Một câu, ${['','một','hai','ba','bốn'][ks.length]} hình dạng`,`<div class="forms">${ks.map(k=>`<div><b>${KIEU[k][0]}</b><span>${esc(k===R.goc?R[k]:R[k][0])}</span></div>`).join('')}</div>`,1)}},
 // {cau:'Mặt trời [] mọc, [*] sương tan dần', ve:['Mặt trời mọc','sương tan dần'], nhac, giai}   câu đơn: ve có 1 phần tử, cau không có [ ]
 'san-rong':{per:5,u:'Rồng',nx:'Rồng tiếp theo',st:R=>R.ve.length>1?['Đếm đầu','Tách vế']:['Đếm đầu'],
  ph:R=>{const n=R.ve.length,a=[{s:0,sc:()=>tScene('🐲','Con rồng này mấy đầu?','<div class="fog">?</div>')+tSen(tF(tPlain(R.cau).replace(/\s+/g,' '))),ask:'Đếm số cụm chủ ngữ – vị ngữ trong câu.',nhac:R.nhac,opts:Array.from({length:Math.max(3,n)},(_,i)=>({t:`${i+1} đầu · câu ${i?'ghép':'đơn'}`,ok:i+1===n}))}];
   if(n>1)a.push({s:1,sc:()=>tScene('🐲',`Rồng ${n} đầu`,tDragon(n)),ask:`Chạm vào ${n>2?'các chỗ':'chỗ'} <b>✂</b> ngăn cách giữa các vế câu.`,tap:R.cau,nhac:'Cắt ở đây thì chủ ngữ và vị ngữ của một vế bị tách rời.',sau:()=>tSen(tTap('cut'))});return a},
  xong:R=>tScene('🏆',`Đã thu phục rồng ${R.ve.length} đầu`,tDragon(R.ve.length,R.ve),1)},
 // {a:'{Chú mèo mướp} nằm…', b:'___ lim dim…', ok:'Nó', sai:[], cach:'lap'|'thay'|'noi', giai}
 'soi-chi':{per:5,u:'Câu',nx:'Câu tiếp theo',st:['Luồn chỉ','Gọi tên cách nối'],
  ph:R=>[{s:0,sc:()=>tScene('🧵','Hai câu đang rời nhau',`<div class="thr"><p>${tF(R.a.replace(/[{}]/g,''))}</p><i class="off"></i><p>${tF(R.b)}</p></div>`),ask:'Chọn từ để luồn chỉ, nối câu sau với câu trước.',opts:tOpts(R.ok,R.sai)},
   {s:1,sc:()=>tScene('🧵','Chỉ đã luồn qua hai câu',tThr(R)),ask:'Hai câu được liên kết bằng cách nào?',opts:Object.keys(CACH).map(k=>({t:CACH[k][0],ok:k===R.cach,why:`${CACH[k][0]} là khi ${CACH[k][1]}. Nhìn lại “${R.ok}” nhé.`}))}],
  xong:R=>tScene('🪡','Hai câu đã liền mạch',tThr(R),1)},
 // {a:'vế trước', b:'vế sau.', qh:'quan hệ đúng', qhSai:[], dau:':'|','|';', giai}
 'moi-noi':{per:5,u:'Câu',nx:'Câu tiếp theo',st:['Soi quan hệ','Đặt mối nối'],
  ph:R=>[{s:0,sc:()=>tScene('🔦','Mối nối đang tàng hình',tJn(R)),ask:'Soi đèn: phần sau làm gì cho phần trước?',col:true,opts:tOpts(R.qh,R.qhSai)},
   {s:1,sc:()=>tScene('🔦',esc(R.qh),tJn(R)),ask:'Đặt dấu câu nào làm mối nối?',cls:'marks',opts:Object.keys(DAU).map(k=>({t:k,ok:k===R.dau,why:DAU[k][1],h:`${k}<small>${DAU[k][0]}</small>`}))}],
  xong:R=>tScene('🔗','Mối nối đã hiện ra',tJn(R,1),1)},
 // {cau:'Sạp hàng của [bà~lý do] bày đủ thứ quả: [*cam], [*bưởi].', td:'tác dụng đúng', tdSai:[], nho:'Liệt kê → …', giai}
 'kho-bau':{per:4,u:'Rương',nx:'Rương tiếp theo',st:['Nhặt món','Mở rương'],
  ph:R=>{const M=tGood(R.cau);return [{s:0,ask:'Chạm vào từng món được <b>liệt kê</b> để nhặt vào rương.',tap:R.cau,nhac:'Đây không phải một món được liệt kê.',sau:()=>{const g=G.tk.filter(x=>x.ok&&G.hit.has(x.i)).map(x=>x.t);return tSen(tTap('chunk'))+tScene('🧰',`Rương · ${g.length}/${M.length} món`,tLoot(g,M.length))}},
   {s:1,sc:()=>tSen(tMark(R.cau))+tScene('🧰',`Đủ ${M.length}/${M.length} món, rương sắp mở`,tLoot(M,M.length)),ask:'Tác giả liệt kê như vậy để làm gì?',col:true,opts:tOpts(R.td,R.tdSai)}]},
  xong:R=>{const M=tGood(R.cau);return tScene('💎','Rương đã mở!',tLoot(M,M.length)+(R.nho?`<p class="gem14">${tB(R.nho)}</p>`:''),1)}},
 // {cau:'{Thấp thoáng} sau rặng tre những mái ngói đỏ tươi.', xep:['những mái ngói đỏ tươi','thấp thoáng','sau rặng tre'], nhan:'thấp thoáng', nhanSai:[], giai}
 'lau-dai':{per:4,u:'Lâu đài',nx:'Lâu đài tiếp theo',st:['Xoay lại','Tìm điểm nhấn'],
  ph:R=>[{s:0,sc:()=>tScene('🙃','Câu này bị lộn ngược',tCastle(0)+tSen(tF(R.cau.replace(/[{}]/g,'')))),ask:'Xếp lại theo thứ tự thường: <b>sự vật</b> đứng trước, rồi đến hoạt động hoặc đặc điểm, cuối cùng là nơi chốn.',xep:R.xep,nhac:R.nhac||'Chưa tới lượt cụm từ này. Hỏi lần lượt: Cái gì? Thế nào? Ở đâu?'},
   {s:1,sc:()=>tScene('🏰','Lâu đài đã đứng thẳng',tCastle(1)+`<div class="two"><p><b>Câu của tác giả</b>${tF(R.cau.replace(/[{}]/g,''))}</p><p><b>Thứ tự thường</b>${esc(cap(R.xep.join(' ')))}.</p></div>`),ask:'Tác giả đưa từ ngữ nào lên đầu câu để nhấn mạnh?',nhac:'So hai câu: từ ngữ nào đã đổi chỗ lên đầu?',opts:tOpts(R.nhan,R.nhanSai)}],
  xong:R=>tScene('🏰','Bí mật của lâu đài',tCastle(1)+tSen(tF(R.cau)),1)},
 // {cau, loai:'biet'|'lo', nhac, y:'ẩn ý đúng', ySai:[], giai}   loai 'biet' không cần y
 'khong-loi-dap':{per:5,u:'Câu',nx:'Câu tiếp theo',st:R=>R.loai==='lo'?['Chọn hòm thư','Nghe ẩn ý']:['Chọn hòm thư'],
  ph:R=>{const bub=`<div class="bub">${tF(R.cau)}</div>`,a=[{s:0,sc:()=>tScene('💬','Có câu hỏi gửi đến',bub),ask:'Bỏ câu hỏi vào hòm thư nào?',nhac:R.nhac,cls:'bins',opts:[{t:'biet',ok:R.loai==='biet',h:'📮<b>Hỏi để biết</b><small>cần người trả lời</small>'},{t:'lo',ok:R.loai==='lo',h:'💌<b>Hỏi để bộc lộ</b><small>không cần trả lời</small>'}]}];
   if(R.loai==='lo')a.push({s:1,sc:()=>tScene('💌','Hỏi để bộc lộ',bub),ask:'Người viết thật ra muốn nói điều gì?',col:true,opts:tOpts(R.y,R.ySai)});return a},
  xong:R=>tScene(R.loai==='lo'?'💌':'📮',R.loai==='lo'?'Đã nghe ra ẩn ý':'Câu hỏi này cần người trả lời',`<div class="bub">${tF(R.cau)}</div>${R.loai==='lo'?`<p class="gem14">→ ${esc(R.y)}</p>`:''}`,1)},
 // Đảo Viết đoạn: lời hỏi riêng từng bước (không bắt buộc) là hoiLl, hoiDc · hoiYk, hoiLd, hoiTn · hoiBat · canh[].hoi
 // {de, cao:'lời phản đối', ll, llSai:[], dc, dcSai:[], mo:'câu mở của đoạn', ket?:'câu kết', giai}
 'hung-bien':{doc:true,per:3,u:'Trận',nx:'Trận tiếp theo',st:['Lí lẽ','Dẫn chứng'],
  ph:R=>[{s:0,sc:()=>`<div class="de"><span class="lbl">Câu hỏi tranh luận</span><p>${esc(R.de)}</p></div>`+tScene('🦊','Bạn Cáo trả lời',`<div class="bub">${esc(R.cao)}</div>`)+tPower(20),ask:R.hoiLl?tB(R.hoiLl):'Chọn <b>lí lẽ</b> mạnh nhất để đáp lại.',col:true,opts:tOpts(R.ll,R.llSai)},
   {s:1,sc:()=>`<div class="de"><span class="lbl">Lí lẽ của em</span><p>${esc(R.ll)}</p></div>`+tPower(60),ask:R.hoiDc?tB(R.hoiDc):'Chọn <b>dẫn chứng</b> khớp với lí lẽ trên.',col:true,opts:tOpts(R.dc,R.dcSai)}],
  xong:R=>tScene('🏅','Em đã thắng trận!',R.doan?tBai(R.doan,[R.ll,R.dc]):`<p class="para">${esc(R.mo)} ${tHl(esc(R.ll))} ${tHl(esc(R.dc),'hl2')}${R.ket?' '+esc(R.ket):''}</p>`,1)+tPower(100)},
 // {chuyen, hoi:'Còn em, …?', yk, ykSai:[], ld, ldSai:[], hoiTn:'lời mời kể', goi:['gợi ý 1?','2?','3?'], r?:1, tn, doan, giai}
 // Trải nghiệm: bé tự viết. tn + doan + giai là bài của một bạn khác, chỉ hiện sau khi bé viết xong. r:1 = ý kiến là chuyện riêng của bạn trong gương, chuyện của bé để đoạn riêng.
 'guong-than':{doc:true,per:3,u:'Câu',nx:'Câu tiếp theo',st:['Ý kiến','Lí do','Trải nghiệm'],them:'Em hãy đọc to bài này cho cả nhà cùng nghe nhé.',
  ph:R=>{const m=()=>tMirror(`${esc(R.chuyen)}<b>${esc(R.hoi)}</b>`);return [{s:0,sc:m,ask:R.hoiYk?tB(R.hoiYk):'Chọn câu nêu <b>ý kiến</b> trả lời đúng câu hỏi.',col:true,opts:tOpts(R.yk,R.ykSai)},
   {s:1,sc:()=>m()+tSlots(R,1),ask:R.hoiLd?tB(R.hoiLd):'Vì sao em nghĩ như vậy? Chọn <b>lí do</b> hợp với ý kiến.',col:true,opts:tOpts(R.ld,R.ldSai)},
   {s:2,viet:true,goi:R.goi,sc:()=>m()+tSlots(R,2,2),ask:R.hoiTn?tB(R.hoiTn):'Hãy kể một <b>trải nghiệm</b> thật của em.',sau:()=>R.goi?`<div class="goi">${R.goi.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}]},
  xong:R=>{const cua=`<span class="pt cua">${esc(G.vt.trim()).replace(/\s*\n+\s*/g,'<br>')}</span>`,dau=R.doan?R.doan.split('{2}')[0]+'{2}':'{1} {2}',bai=tBai(dau,[R.yk,R.ld]);
   return tMirror('Gương đã sáng! ✨')+(R.r?tScene('🪞','Bạn trong gương kể',bai)+tScene('📝','Còn đây là chuyện của chính em',`<p class="para">${cua}</p>`,1)
     :tScene('📝','Bài nói hoàn chỉnh của em',bai.replace('</p>',' '+cua+'</p>'),1))
   +(R.doan?`<details class="mau"><summary>Đọc thêm bài của một bạn khác</summary>${tBai(R.doan,[R.yk,R.ld,R.tn])}<p class="hay"><b>Bài này hay ở đâu?</b> ${tB(R.giai)}</p></details>`:'')}},
 // {doan:'… {1} … {2} …', loi:[{s:'chỗ sai', d:'cách sửa', sai:[], hoi:'câu hỏi khi sửa'}], giai}
 'but-do':{doc:true,per:3,u:'Bài',nx:'Bài tiếp theo',st:['Bắt lỗi','Sửa lỗi'],
  ph:R=>{const N=R.loi.length;G.fix=new Set();
   const bat=()=>({s:0,one:true,tk:tDoan(R),sc:()=>tScene('✍️',`Đã bắt ${G.fix.size}/${N} lỗi`,`<p class="para">${tTap('tp')}</p>`),ask:R.hoiBat&&!G.fix.size?tB(R.hoiBat):`Bài của bạn có ${N} lỗi${G.fix.size?`, em đã sửa ${G.fix.size}`:''}. Chạm vào chỗ em thấy chưa ổn.`,nhac:'Chỗ này dùng đúng rồi. Em đọc lại từng câu nhé.'});
   const sua=()=>{const e=G.last.e,L=R.loi[e];G.fix.add(e);return {s:1,sc:()=>tScene('✍️',`Đã bắt ${G.fix.size}/${N} lỗi`,`<p class="para">${tDoanH(R,e)}</p>`),ask:tB(L.hoi),col:L.d.length>24,opts:tOpts(L.d,L.sai)}};
   return R.loi.flatMap(()=>[bat,sua])},
  xong:R=>tScene('💯','Bài đã sạch lỗi',`<p class="para">${tDoanH(R,-1)}</p>`,1)},
 // {phim:'Lan chào bác bảo vệ', canh:[{n:'Dáng vẻ',ok,sai:[]},…], doan:'đoạn ghép', giai}
 'dao-dien':{doc:true,per:3,u:'Phim',nx:'Phim tiếp theo',st:R=>R.canh.map(c=>c.n),
  ph:R=>R.canh.map((c,i)=>({s:i,sc:()=>tScene('🎬','Phim: '+esc(R.phim),tFilm(R,i)),ask:c.hoi?tB(c.hoi):`Cảnh ${i+1}: chọn chi tiết cho thấy rõ <b>${esc(lc(c.n))}</b>.`,col:true,opts:tOpts(c.ok,c.sai)})),
  xong:R=>tScene('🍿','Phim đã quay xong',tFilm(R,R.canh.length)+`<p class="para">${esc(R.doan)}</p>`,1)},
 // {tho:'… {sen}#Lá xanh … [*chen] nhị [vàng~lý do]', by, tieng:'sen', nhip:'2 / 2 / 2', nhipSai:[], ngat:'Trong đầm / gì đẹp / bằng {sen}#…', giai}
 'van-tho':{per:4,u:'Bài',nx:'Bài tiếp theo',st:['Bắt vần','Đặt nhịp'],
  ph:R=>{const by=`<div class="by">${esc(R.by)}</div>`;return [{s:0,tap:R.tho,sc:()=>tScene('💃','Hai tiếng nào nắm tay nhau?',tSen(tTap('chunk')+by,'poem')),ask:`Chạm vào tiếng <b>bắt vần</b> với “${esc(R.tieng)}”.`},
   {s:1,sc:()=>tScene('🥁','Đặt nhịp cho điệu nhảy',tSen(tF(tPlain(R.tho).replace(/[{}]/g,''))+by,'poem')),ask:R.hoiNhip?tB(R.hoiNhip):'Cách ngắt nhịp nào đúng với câu đầu?',opts:tOpts(R.nhip,R.nhipSai)}]},
  xong:R=>tScene('🎶','Câu thơ đã vào nhịp',tSen(tF(R.ngat).replace(/ \/ /g,' <i class="bt">/</i> ')+`<div class="by">${esc(R.by)}</div>`,'poem'),1)},
 // {doan:'[Trời rét.~lý do] [*Bà nhường…] …', ai:'bà', manh:['Hành động: …','Lời nói: …'], hoi, pc, pcSai:[], mat:'👵', giai}
 'chan-dung':{per:3,u:'Chân dung',nx:'Chân dung tiếp theo',st:['Tìm manh mối','Đoán phẩm chất'],
  ph:R=>{const n=tGood(R.doan).length;return [{s:0,sc:()=>tScene('🖼️',`Chân dung còn che kín · ${G.hit.size}/${n} manh mối`,'<div class="por"><span>?</span></div>'),ask:`Chạm vào <b>${n} manh mối</b> cho thấy ${esc(R.ai)} là người thế nào.`,tap:R.doan,nhac:'Chỗ này chưa nói lên tính cách nhân vật.',sau:()=>tSen(tTap('chunk'),'sm')},
   {s:1,sc:()=>tScene('🖼️',`Đủ ${n}/${n} manh mối`,`<div class="por half"><span>${R.mat}</span></div><div class="clue">${R.manh.map(m=>`<span>${esc(m)}</span>`).join('')}</div>`),ask:esc(R.hoi),col:true,opts:tOpts(R.pc,R.pcSai)}]},
  xong:R=>tScene('🖼️','Chân dung đã hiện rõ',`<div class="por full"><span>${R.mat}</span></div><p class="gem14"><b>${esc(R.pc)}</b></p>`,1)}
};
const tThr=R=>`<div class="thr"><p>${tF(R.a)}</p><i></i><p>${tF(R.b,tHl(esc(R.ok)))}</p></div>`;
const tJn=(R,on)=>`<div class="jn"><span>${esc(R.a)}</span><em class="${on?'on':''}">${on?R.dau:'?'}</em><span>${esc(R.b)}</span></div>`;
// Bút đỏ: cắt đoạn văn thành cụm để chạm; chỗ sai không được đánh dấu trước. Chỗ đã sửa hiện chữ đỏ.
const tFix=L=>`<s>${esc(L.s)}</s> <span class="fix">${esc(L.d)}</span>`;
function tDoan(R){let i=0;const out=[];R.doan.split(/\{(\d+)\}/).forEach((x,j)=>{
  if(j%2){const e=+x-1,L=R.loi[e];out.push(G.fix.has(e)?{html:tFix(L)}:{i:i++,ok:true,t:L.s,e});if(G.fix.has(e))i++;return}
  (x.match(/\s+|[^\s,.!?;:][^,.!?;:]*[,.!?;:”]*|[,.!?;:”]+/g)||[]).forEach(p=>{const m=/^(.*?)(\s*)$/s.exec(p);if(/^[\s,.!?;:”]*$/.test(p)){out.push(p);return}out.push({i:i++,ok:false,t:m[1]});if(m[2])out.push(m[2])})});return out}
const tDoanH=(R,cur)=>R.doan.split(/\{(\d+)\}/).map((x,j)=>{if(!(j%2))return esc(x);const e=+x-1,L=R.loi[e];return e===cur?`<span class="err">${esc(L.s)}</span>`:cur<0||G.fix.has(e)?tFix(L):esc(L.s)}).join('');
// chỗ chạm là <span role="button">: cho bấm bằng phím Enter / phím cách
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target.closest&&e.target.closest('.t14 [role="button"][data-act]');if(b){e.preventDefault();b.click()}});
return Object.fromEntries(TRO14.map(g=>[g.id,()=>t14Build(g.id)]));
})();
