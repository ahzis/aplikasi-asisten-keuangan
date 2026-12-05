const CATS={out:{Makanan:['🍜','#ff8a4c'],Transportasi:['🚗','#3aa0ff'],Belanja:['🛍️','#b25cff'],Tagihan:['💡','#f5c431'],Hiburan:['🎮','#ff5c9a'],Kesehatan:['💊','#17c3a0'],Lainnya:['📦','#8b93b5']},
in:{Gaji:['💼','#13a77a'],Bonus:['🎁','#2bc4d6'],Usaha:['🏪','#7d8bff'],Lainnya:['💰','#8b93b5']}};
let hid=false;try{hid=localStorage.getItem('duitku.hide')==='1'}catch(e){}
const rpr=n=>'Rp\u00a0'+Math.round(n).toLocaleString('id-ID');
const rp=n=>hid?'Rp\u00a0••••••':rpr(n);
const mk=t=>hid?String(t).replace(/Rp[\s\u00a0]?[\d.,]+/g,'Rp\u00a0••••••'):t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.toISOString().slice(0,10);
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return iso(d)};
let tx=[],view='home',type='out',filter='all',chat=[],sample=null,busy=false;
let U=null;const sk=k=>'duitku.'+(U?'u.'+U+'.':'')+k;
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(sk(k)));return v==null?d:v}catch(e){return d}};
let bud={total:0,alloc:{}},wl=[],openBal=0;
function loadData(){tx=rd('v1',[]);bud=Object.assign({total:0,alloc:{}},rd('bud',{}));wl=rd('wl',[]);openBal=+localStorage.getItem(sk('open'))||0;wals=rd('wal',[]);recs=rd('rec',[]);goals=rd('goal',[]);ccat=Object.assign({out:{},in:{}},rd('cat',{}));zk=rd('zk',{});bk=Object.assign({every:7},rd('bk',{}));applyCats()}
const save=()=>{if(!U)return;try{localStorage.setItem(sk('v1'),JSON.stringify(tx));autoFileSoon()}catch(e){toast('Penyimpanan penuh. Ekspor backup lalu hapus transaksi berfoto yang lama.')}};
const saveBud=()=>{if(!U)return;try{localStorage.setItem(sk('bud'),JSON.stringify(bud))}catch(e){}};
const saveWl=()=>{if(!U)return;try{localStorage.setItem(sk('wl'),JSON.stringify(wl));autoFileSoon()}catch(e){}};
const saveOpen=()=>{if(!U)return;try{localStorage.setItem(sk('open'),String(openBal))}catch(e){}};
const $=s=>document.querySelector(s);
const ym=d=>d.slice(0,7);
const sum=(l,t)=>l.filter(x=>x.type===t).reduce((a,b)=>a+b.amt,0);
const mon=()=>tx.filter(x=>ym(x.date)===ym(today())&&!x.k);
const catInfo=(t,c)=>c==='Utang'?['💳','#f0506e']:c==='Piutang'?['🤝','#2bc4d6']:c==='Aset'?['🏦','#13a77a']:((CATS[t]||CATS.out)[c]||(CATS[t]||CATS.out).Lainnya);

function item(x,del){const tf=x.type==='tf',[i,c]=tf?['🔄','#7d8bff']:catInfo(x.type,x.cat),multi=walList().length>1;
 const where=tf?walOf(x.from).name+' → '+walOf(x.to).name:multi&&x.type!=='nc'?walOf(x.wal).name:'';
 return `<div class="item"><div class="ico" style="background:${c}22">${i}</div><div class="m"><b>${esc(mk(x.note||x.cat))}</b><small>${esc(x.cat)}${x.type==='nc'?' (tanpa kas)':''}${x.rec?' 🔁':''} · ${new Date(x.date+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short'})}${where?' · '+esc(where):''}</small></div><div class="rt"><div class="amt ${x.type}">${x.type==='in'?'+':x.type==='out'?'−':''}${rp(x.amt)}</div>${del?`<div class="acts"><button class="x" data-rc="${x.id}" aria-label="Bukti">🧾</button><button class="x" data-act="edit" data-id="${x.id}" aria-label="Edit">✏️</button><button class="x" data-del="${x.id}" aria-label="Hapus">🗑</button></div>`:''}</div></div>`}

function donut(list){const by={};list.filter(x=>x.type==='out').forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);
 const tot=Object.values(by).reduce((a,b)=>a+b,0);if(!tot)return '<div class="empty">Belum ada pengeluaran bulan ini</div>';
 let off=0,arcs='',leg='';const C=2*Math.PI*40;
 Object.entries(by).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{const col=catInfo('out',k)[1],l=v/tot*C;
  arcs+=`<circle r="40" cx="60" cy="60" fill="none" stroke="${col}" stroke-width="16" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=l;
  leg+=`<div><i style="background:${col}"></i>${esc(k)}<span>${Math.round(v/tot*100)}%</span></div>`});
 return `<div class="donut"><svg viewBox="0 0 120 120">${arcs}<text x="60" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${rp(tot).replace('Rp\u00a0','')}</text></svg><div class="leg">${leg}</div></div>`}

function trend(){const now=new Date(),ms=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);ms.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
 const data=ms.map(m=>{const l=tx.filter(x=>ym(x.date)===m&&!x.k);return[sum(l,'in'),sum(l,'out'),m]});
 const mx=Math.max(1,...data.flat().filter(v=>typeof v==='number'));
 return `<div class="bars">${data.map(([a,b,m])=>`<div class="c"><div class="p"><i style="height:${a/mx*100}%;background:var(--in)"></i><i style="height:${b/mx*100}%;background:var(--out)"></i></div><small>${new Date(m+'-01T00:00').toLocaleDateString('id-ID',{month:'short'})}</small></div>`).join('')}</div>
 <div class="sub" style="margin-top:10px"><span class="in">●</span> Masuk &nbsp; <span class="out">●</span> Keluar</div>`}

function home(){const m=mon(),all=sum(tx,'in')-sum(tx,'out'),mi=sum(m,'in'),mo=sum(m,'out');
 const h=new Date().getHours(),g=h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam';
 const rate=mi?Math.round((mi-mo)/mi*100):null;
 return `<div class="top"><div><div class="sub">${g} 👋</div><h1>Kondisi Keuanganmu</h1></div><button class="btn ghost" id="logout" style="padding:8px 12px;font-size:13px;white-space:nowrap">👤 ${esc(U||'')} · Keluar</button></div>
 <div class="hero"><button class="eyeb" data-eye aria-label="${hid?'Tampilkan angka':'Sembunyikan angka'}">${hid?'🙈':'👁️'}</button><div style="opacity:.85;font-size:13px;padding-right:48px">Kekayaan bersih (dari data yang kamu catat)</div><div class="big">${rp(net())}</div>
 <div class="row w"><div class="pill">💵 Kas<b>${rp(cash())}</b></div><div class="pill">🏦 Aset<b>${rp(wsum('asset'))}</b></div><div class="pill">🤝 Piutang<b>${rp(wsum('recv'))}</b></div><div class="pill">💳 Utang<b>${rp(wsum('debt'))}</b></div></div>${netNote()}</div>
 ${backupBanner()}${zkBanner()}
 <div class="actions"><button class="btn" id="h-scan">📷 Scan struk</button><button class="btn ghost" id="h-ai">✨ Tanya AI</button></div><div style="margin-top:14px">${healthCard()}</div>
 <div class="grid">
 <div class="card"><h2>Pengeluaran per kategori</h2>${donut(m)}</div>
 <div class="card"><h2>Tren 6 bulan</h2>${trend()}</div>
 ${nwCard()}${walCard()}${goals.length?`<div class="card"><h2>Target tabungan</h2>${goals.slice(0,3).map(g=>goalRow(g)).join('')}<div class="pay"><button class="btn ghost" data-go="goal">Kelola target</button></div></div>`:''}${budCard()}${ringkasan()}
 <div class="card"><h2>Transaksi terbaru</h2>${tx.length?[...tx].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).slice(0,5).map(x=>item(x)).join(''):'<div class="empty">Belum ada data.<br><br><button class="btn" id="demo">Muat contoh data</button></div>'}</div>
 </div>`}

function aiv(){const q=['Analisis keuangan saya bulan ini','Di mana saya bisa berhemat?','Buat rencana anggaran bulan depan','Apakah pengeluaran saya sehat?'];
 return `<div class="top"><div><h1>Asisten AI ✨</h1><div class="sub">Tanya apa saja tentang uangmu</div></div></div>
 ${aiSetup()}<div class="chips">${q.map(t=>`<button class="chip" data-q="${esc(t)}">${t}</button>`).join('')}</div>
 <div class="card"><div class="chat" id="chat">${chat.length?chat.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}">${esc(mk(m.content))}</div>`).join(''):'<div class="empty">Halo! Saya bisa menganalisis pengeluaran, memberi tips hemat, dan membantu merencanakan anggaran berdasarkan datamu.</div>'}</div>
 <div class="ask"><input id="q" placeholder="Ketik pertanyaan…"><button class="btn" id="send">Kirim</button></div></div>`}

function render(){$('#main').innerHTML=(VIEWS[view]||home)();
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===(['home','trx','ai','bud','wlt'].includes(view)?view:'menu')));
 const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
 on('#h-scan',()=>{openModal();$('#file').click()});on('#h-ai',()=>go('ai'));on('#send',()=>ask());
 on('#demo',demo);on('#logout',logout);bindExtra();bindMore();bindAi();
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f;shown=100;render()});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>delTx(b.dataset.del));
 document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>ask(b.dataset.q));
 const q=$('#q');if(q)q.onkeydown=e=>{if(e.key==='Enter')ask()}}
function go(v){view=v;render();window.scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.v));

/* form */
function fillCats(){$('#f-cat').innerHTML=Object.keys(type==='asset'?ACATS:type==='in'?CATS.in:CATS.out).map(c=>`<option>${c}</option>`).join('')}
function setType(t){type=t;document.querySelectorAll('#modal .seg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$('#f-refbox').style.display=WK.includes(t)?'block':'none';$('#f-catl').textContent=t==='asset'?'Jenis aset':'Kategori';fillCats();fillRef();syncCash();$('#f-repbox').style.display=WK.includes(t)?'none':'flex';resetWarn()}
function openModal(){pendingImg=null;$('#f-wal').innerHTML=walOpts();$('#f-rep').checked=false;resetWarn();setType('out');$('#f-cash').checked=true;$('#f-due').value='';$('#f-rate').value='';$('#f-per').value='y';$('#f-mode').value='c';$('#f-amt').value='';$('#f-note').value='';$('#f-date').value=today();$('#modal').classList.add('show')}
const closeModal=()=>{$('#modal').classList.remove('show');$('#scan').classList.remove('show')};
$('#fab').onclick=openModal;$('#close').onclick=closeModal;
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>setType(b.dataset.t));
$('#save').onclick=()=>{const a=num($('#f-amt'));if(!(a>0)){$('#f-amt').focus();return}
 if(WK.includes(type)){saveWealth(a);return}const w=checkLimit(a);if(w&&!forced){showWarn(w);return}forced=false;
 const nx={id:uid(),type,amt:a,cat:$('#f-cat').value,note:$('#f-note').value.trim(),wal:$('#f-wal').value,date:$('#f-date').value||today()};if(pendingImg){nx.img=pendingImg;pendingImg=null}if($('#f-rep').checked){const r={id:uid(),type,cat:nx.cat,amt:a,note:nx.note,wal:nx.wal,freq:'m',day:+nx.date.slice(8),next:addMonths(nx.date,1),end:'',on:true};nx.rec=r.id;recs.push(r);saveRecs()}tx.push(nx);save();runRec();closeModal();render();showReceipt(nx)};

/* AI */
function ctx(){const m=mon(),by={};m.filter(x=>x.type==='out').forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);
 return JSON.stringify({tanggal_hari_ini:today(),saldo_kas:cash(),skor_kesehatan:health().sc,harta:wlSum(),dompet:walList().map(w=>[w.name,walBal(w.id)]),target_tabungan:goals.map(g=>[g.name,Math.round(goalNow(g)),g.target]),kekayaan_bersih:net(),bulan_ini:{pemasukan:sum(m,'in'),pengeluaran:sum(m,'out'),pengeluaran_per_kategori:by},transaksi_terakhir:[...tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,40).map(x=>[x.date,x.type,x.cat,x.amt,x.note])})}
async function ask(text){const q=$('#q'),t=(text||(q&&q.value)||'').trim();if(!t||busy)return;
 if(view!=='ai')go('ai');chat.push({role:'user',content:t});chat.push({role:'assistant',content:'Sedang berpikir…'});render();
 const box=$('#chat'),idx=chat.length-1;busy=true;
 try{const s=await getAI();if(!s)throw{code:'na'};
  const hist=chat.slice(0,-1).slice(-8).map(m=>({role:m.role,content:m.content}));while(hist.length&&hist[0].role!=='user')hist.shift();
  hist[hist.length-1].content='Kamu adalah asisten keuangan pribadi yang ramah di aplikasi DuitKu. Jawab dalam Bahasa Indonesia, ringkas, praktis, tanpa markdown berat. Pakai angka Rupiah. Data pengguna (JSON): '+ctx()+'\n\nPertanyaan: '+t;
  const r=await s(hist,{cache:false,onText:({text})=>{chat[idx].content=text;box.lastChild.textContent=mk(text)}});
  chat[idx].content=r.text}
 catch(e){chat[idx].content=aiErr(e)}
 busy=false;render();const c=$('#chat');if(c)c.lastChild.scrollIntoView({block:'nearest'})}

/* kamera */
$('#scanbtn').onclick=()=>$('#file').click();
function shrink(f,M=1280,Q=.82){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const k=Math.min(1,M/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),'image/jpeg',Q)};img.onerror=rej;img.src=u})}
$('#file').onchange=$('#file2').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 const sc=$('#scan');sc.textContent='⏳ AI sedang membaca struk…';sc.classList.add('show');
 try{const s=await getAI();if(!s)throw{code:'na'};const blob=await shrink(f);pendingImg=await new Promise(r=>{shrink(f,640,.55).then(t=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(t)}).catch(()=>r(null))});
  const r=await s.json('Ini foto struk atau nota belanja. Ekstrak dan balas HANYA JSON: {"total":angka rupiah tanpa titik,"toko":string,"tanggal":"YYYY-MM-DD" atau null,"kategori":salah satu dari '+Object.keys(CATS.out).join(', ')+'}. Hari ini '+today()+'.',{images:[blob],cache:false});
  setType('out');if(r.total)$('#f-amt').value=fmt(Math.round(r.total));
  if(r.kategori&&CATS.out[r.kategori])$('#f-cat').value=r.kategori;
  if(r.toko)$('#f-note').value=r.toko;if(r.tanggal&&/^\d{4}-\d{2}-\d{2}$/.test(r.tanggal))$('#f-date').value=r.tanggal;
  sc.textContent='✅ Struk terbaca! Periksa lalu simpan.'}
 catch(err){sc.textContent='⚠️ Gagal membaca struk. '+(err&&err.code?aiErr(err):'')+' Kamu bisa isi manual.'}};

function demo(){const d=n=>{const x=new Date();x.setDate(x.getDate()-n);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return iso(x)};
 const r=[['in','Gaji',6500000,'Gaji bulanan',0],['out','Tagihan',850000,'Listrik & internet',2],['out','Makanan',45000,'Makan siang',1],['out','Transportasi',120000,'Bensin',3],['out','Belanja',310000,'Belanja bulanan',4],['out','Hiburan',75000,'Nonton bioskop',6],['out','Makanan',68000,'Kopi & roti',5],['out','Kesehatan',95000,'Vitamin',8],['in','Usaha',900000,'Jualan online',9]];
 tx=r.map((v,i)=>({id:Date.now()+i,type:v[0],cat:v[1],amt:v[2],note:v[3],date:d(v[4])}));save();render()}
/* anggaran */
let forced=false;
const spentBy=(c,m=ym(today()))=>tx.filter(x=>x.type==='out'&&x.cat===c&&ym(x.date)===m).reduce((a,b)=>a+b.amt,0);
const allocated=()=>Object.values(bud.alloc).reduce((a,b)=>a+(+b||0),0);
function checkLimit(a){if(type!=='out'||!bud.total)return null;const c=$('#f-cat').value,lim=+bud.alloc[c]||0,sp=spentBy(c,ym($('#f-date').value||today()));
 if(!lim)return 'Kategori '+c+' belum punya alokasi anggaran.';
 if(sp+a>lim)return 'Melebihi alokasi '+c+'! Batas '+rp(lim)+', sudah terpakai '+rp(sp)+', sisa hanya '+rp(Math.max(0,lim-sp))+'.';return null}
function showWarn(m){const w=$('#warn');w.textContent='⚠️ '+m;w.style.display='block';forced=true;$('#save').textContent='Tetap simpan (melebihi batas)'}
function resetWarn(){forced=false;const w=$('#warn');if(w)w.style.display='none';$('#save').textContent='Simpan'}
$('#f-amt').oninput=$('#f-cat').onchange=$('#f-date').onchange=resetWarn;
function budv(){
 return `<div class="top"><div><h1>Anggaran 🎯</h1><div class="sub">Bagi uang bulananmu ke pos-pos pengeluaran</div></div></div>
 <div class="card"><label style="margin-top:0">Uang bulanan (Rp)</label><input id="b-total" class="money" type="text" inputmode="numeric" value="${fmt(bud.total)}" placeholder="mis. 5.000.000" autocomplete="off">
 <div class="bar" style="margin-top:14px"><i id="b-bar" style="width:0"></i></div><div class="sub" id="b-sum"></div><div class="sub out" id="b-msg" style="margin-top:6px;font-weight:600"></div></div>
 <div class="card" style="margin-top:14px"><h2>Alokasi per pos <span class="sub" style="font-weight:500">· ketuk angka untuk mengubah</span></h2>${Object.keys(CATS.out).map(c=>{const [i,col]=CATS.out[c],a=+bud.alloc[c]||0,s=spentBy(c),p=a?Math.min(100,s/a*100):(s?100:0);
 return `<div class="env"><div class="ico" style="background:${col}22">${i}</div><div class="m"><b>${c}</b><div class="bar"><i class="${s>a?'over':''}" style="width:${p}%;background:${col}"></i></div><small>Terpakai ${rp(s)} · Sisa ${rp(Math.max(0,a-s))}</small></div><input data-a="${c}" class="money" type="text" inputmode="numeric" value="${fmt(a)}" placeholder="0" autocomplete="off"></div>`}).join('')}</div>
 <div class="actions"><button class="btn" id="b-save">💾 Simpan perubahan</button></div>
 <div class="actions"><button class="btn ghost" id="b-even">⚖️ Bagi rata</button><button class="btn ghost" id="b-ai">✨ Saran AI</button><button class="btn ghost" id="b-reset">🗑 Reset</button></div>`}
function budCard(){if(!bud.total)return '<div class="card"><h2>Anggaran bulan ini</h2><div class="empty">Belum ada anggaran bulanan.<br><br><button class="btn" id="b-set">Atur anggaran</button></div></div>';
 const rows=Object.keys(CATS.out).filter(c=>bud.alloc[c]>0).map(c=>{const a=bud.alloc[c],s=spentBy(c),col=CATS.out[c][1];return `<div class="env sm"><div class="m"><b>${CATS.out[c][0]} ${c}</b><div class="bar"><i class="${s>a?'over':''}" style="width:${Math.min(100,s/a*100)}%;background:${col}"></i></div></div><span class="amt ${s>a?'out':''}" style="font-size:12px">${rp(a-s)}</span></div>`}).join('');
 return `<div class="card"><h2>Sisa anggaran bulan ini</h2>${rows||'<div class="empty">Belum ada alokasi pos.</div>'}</div>`}
/* file */
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e)}e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',3200)}
async function saveFile(name,data){
 if(window.claude&&window.claude.use){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data});return true}}catch(e){if(e&&e.code==='declined')return false}toast('Download tidak tersedia di tampilan ini.');return false}
 try{const b=data instanceof Blob?data:new Blob([data],{type:name.endsWith('.csv')?'text/csv':'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return true}catch(e){toast('Download tidak tersedia di tampilan ini.');return false}}
const q2=s=>'"'+String(s).replace(/"/g,'""')+'"';
function exportCSV(){saveFile('duitku-transaksi.csv','tanggal,jenis,kategori,jumlah,catatan,dompet\n'+tx.filter(x=>!x.k&&x.type!=='tf').sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[x.date,x.type==='in'?'masuk':'keluar',x.cat,x.amt,q2(x.note||''),q2(walOf(x.wal).name)].join(',')).join('\n'))}
function parseCSV(t){const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','||ch===';'){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x))rows.push(r);r=[]}else c+=ch}
 r.push(c);if(r.some(x=>x))rows.push(r);return rows}
async function importFile(f){try{const t=await f.text();
 if(f.name.toLowerCase().endsWith('.json')){const j=JSON.parse(t);if(!j||!Array.isArray(j.tx))throw 0;return importChoice(j)}
 const rows=parseCSV(t),h=rows.shift().map(s=>s.trim().toLowerCase()),g=(r,k)=>(r[h.indexOf(k)]||'').trim();
 mergeImport({tx:rows.map(r=>({type:/^(masuk|in|income|pemasukan)$/i.test(g(r,'jenis'))?'in':'out',date:g(r,'tanggal'),cat:g(r,'kategori')||'Lainnya',amt:parseFloat(g(r,'jumlah').replace(/[^\d.-]/g,'')),note:g(r,'catatan'),walName:g(r,'dompet')}))})}
 catch(e){toast('File tidak bisa dibaca. Gunakan CSV atau JSON dari DuitKu.')}}
/* gabung: hanya transaksi kas biasa; catatan harta/utang dan transfer butuh pemulihan penuh */
function mergeImport(j){const key=x=>[x.date,x.type,x.cat,x.amt,x.note||''].join('|'),seen=new Set(tx.map(key));let n=0,skip=0;
 (j.tx||[]).forEach(x=>{if(!x||!(+x.amt>0)||!/^\d{4}-\d{2}-\d{2}$/.test(x.date))return;if(x.k||x.type==='tf'||x.type==='nc'){skip++;return}
  const ty=x.type==='in'?'in':'out',cat=CATS[ty][x.cat]?x.cat:'Lainnya',o={type:ty,cat,amt:+x.amt,note:String(x.note||'').slice(0,80),date:x.date};if(seen.has(key(o)))return;seen.add(key(o));
  const nm=x.walName||((j.wal||[]).find(w=>String(w.id)===String(x.wal))||{}).name,w=nm&&walList().find(w=>w.name.toLowerCase()===String(nm).toLowerCase());tx.push({id:uid(),...o,wal:w?String(w.id):'main'});n++});
 save();render();toast(n+' transaksi diimpor'+(skip?' · '+skip+' catatan harta/transfer dilewati':''))}
$('#upbtn').onclick=()=>$('#file2').click();
function bindExtra(){const $$=(s,f)=>{const e=$(s);if(e)e.onclick=f};
 if($('#b-total')){document.querySelectorAll('#b-total,#main [data-a]').forEach(i=>i.oninput=()=>budLive(true));budLive(false)}
 $$('#b-save',()=>{const d=draft(),sm=Object.values(d.alloc).reduce((x,y)=>x+y,0);if(sm>d.total){budLive(true);return toast('Total alokasi melebihi uang bulanan.')}bud.total=d.total;bud.alloc=d.alloc;saveBud();render();toast('Anggaran disimpan ✅')});
 $$('#b-even',()=>{const d=draft();if(!d.total)return toast('Isi dulu uang bulanan.');const each=Math.floor(d.total/Object.keys(CATS.out).length/1000)*1000;document.querySelectorAll('#main [data-a]').forEach(i=>i.value=fmt(each));budLive(true)});
 $$('#b-reset',()=>{const b=$('#b-reset');if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Yakin? Ketuk lagi';setTimeout(()=>{if(b.isConnected){b.dataset.s='';b.textContent='🗑 Reset'}},3000);return}bud.alloc={};saveBud();render();toast('Alokasi direset')});
 $$('#b-ai',()=>ask('Saya punya uang bulanan '+rp(bud.total)+'. Alokasi saya saat ini: '+JSON.stringify(bud.alloc)+'. Beri saran pembagian anggaran yang ideal.'));
 $$('#b-set',()=>go('bud'));bindWl($$);bindHome($$);bindRc();bindRs()}
/* harta: utang, piutang, aset */
const KIND={debt:['Utang','💳','#f0506e'],recv:['Piutang','🤝','#2bc4d6'],asset:['Aset','🏦','#13a77a']};
const ACATS={Tabungan:'🏧',Emas:'🥇',Properti:'🏠',Kendaraan:'🚙',Investasi:'📈',Elektronik:'💻',Lainnya:'📦'};
const rem=x=>Math.max(0,x.amt-(x.paid||0));
/* bunga: tunggal (sederhana) atas pokok tersisa, harian; cicilan melunasi bunga dulu baru pokok */
const dr=x=>(+x.rate||0)/100*(x.per==='d'?365:x.per==='m'?12:1)/365;
const dB=(a,b)=>Math.round((new Date(b+'T00:00')-new Date(a+'T00:00'))/864e5);
const acc=(x,d)=>{d=d||today();if(!x.rate||x.kind==='asset')return x.ia||0;return (x.ia||0)+rem(x)*dr(x)*Math.max(0,dB(x.ad||d,d))};
const owe=x=>Math.round(rem(x)+acc(x));
const roll=(x,d)=>{if(x.rate&&x.ad&&d>x.ad){x.ia=acc(x,d);x.ad=d}};
const rateTxt=n=>String(+n).replace('.',',');
/* aset berbunga: tumbuh otomatis, majemuk harian dari nilai dasar sejak tanggal ad */
const perTxt=p=>p==='d'?'hari':p==='m'?'bulan':'tahun';
const pdays=x=>x.per==='d'?1:x.per==='m'?365/12:365;
const avalDays=(x,n)=>{const t=Math.max(0,n)/pdays(x),r=(+x.rate||0)/100;return x.mode==='s'?x.amt*(1+r*t):x.amt*Math.pow(1+r,t)};
const aDays=x=>Math.max(0,dB(x.ad||today(),today()));
const val=x=>x.kind!=='asset'?0:(x.rate&&x.ad?avalDays(x,aDays(x)):x.amt);
const aest=(x,n)=>avalDays(x,aDays(x)+n)-avalDays(x,aDays(x));
const wsum=k=>wl.filter(x=>x.kind===k).reduce((a,x)=>a+(k==='asset'?val(x):owe(x)),0);
const wlSum=()=>({aset:wsum('asset'),piutang_belum_diterima:wsum('recv'),utang_belum_lunas:wsum('debt'),daftar:wl.map(x=>[KIND[x.kind][0],x.name,x.kind==='asset'?Math.round(val(x)):x.amt,x.paid||0,x.due||'',x.rate?x.rate+'% per '+perTxt(x.per)+(x.kind==='asset'?(x.mode==='s'?' (tunggal)':' (majemuk)'):''):'tanpa bunga',Math.round(acc(x))])});
const cash=()=>openAll()+sum(tx,'in')-sum(tx,'out');
const net=()=>cash()+wsum('asset')+wsum('recv')-wsum('debt');
const dd=d=>Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5);
const dtxt=n=>n<0?'lewat '+(-n)+' hari':n===0?'hari ini':n+' hari lagi';
function dueTag(x){if(!x.due||x.kind==='asset'||!owe(x))return '';const n=dd(x.due);return `<small class="${n<=3?'out':''}">⏰ Jatuh tempo ${dtxt(n)}</small>`}
function wealthCard(){const dues=wl.filter(x=>x.kind!=='asset'&&owe(x)>0&&x.due&&dd(x.due)<=7).sort((a,b)=>a.due.localeCompare(b.due));
 return `<div class="card span2"><h2>Kekayaan bersih</h2><div class="big2 ${net()<0?'out':'in'}">${rp(net())}</div><div class="sub">Saldo kas + aset + piutang − utang</div>
 <div class="tri"><div><small>Aset</small><b>${rp(wsum('asset'))}</b></div><div><small>Piutang</small><b>${rp(wsum('recv'))}</b></div><div><small>Utang</small><b class="out">${rp(wsum('debt'))}</b></div></div>
 ${dues.map(x=>`<div class="due">⏰ ${esc(x.name)} (${KIND[x.kind][0]}) · ${dtxt(dd(x.due))} · ${rp(owe(x))}</div>`).join('')}</div>`}
function wrow(x){const a=x.kind==='asset',r=rem(x),o=owe(x),ac=a?0:Math.round(acc(x)),K=KIND[x.kind],ic=a?(ACATS[x.cat]||'📦'):K[1],p=a?0:Math.min(100,(x.paid||0)/x.amt*100);
 const sub=a?esc(x.cat||'Aset')+(x.rate&&val(x)-x.amt>=1?' · +'+rp(val(x)-x.amt)+' dari bunga':''):(o?'Pokok '+rp(r)+(ac?' + bunga '+rp(ac):'')+' dari '+rp(x.amt):'✅ Lunas'),rt=x.rate?`<small style="display:block">📈 ${a?'Tumbuh otomatis':'Bunga'} ${rateTxt(x.rate)}% per ${perTxt(x.per)} · ${a?'nilai dasar '+rp(x.amt)+' ('+(x.mode==='s'?'tunggal':'majemuk')+')':'bunga terbayar '+rp(x.ip||0)}</small>${a?`<small style="display:block">≈ +${rp(aest(x,1))}/hari · +${rp(aest(x,365/12))}/bulan · +${rp(aest(x,365))}/tahun</small>`:''}`:'';
 return `<div class="wi"><div class="item" style="border:0;padding:0"><div class="ico" style="background:${K[2]}22">${ic}</div><div class="m"><b>${esc(x.name)}</b><small>${sub}${x.note?' · '+esc(x.note):''}</small>${rt}${dueTag(x)}</div><div class="amt">${a?rp(val(x)):rp(o)}</div><button class="x" data-wdel="${x.id}" aria-label="Hapus">🗑</button></div>
 ${a?'':`<div class="bar"><i style="width:${p}%;background:${K[2]}"></i></div>`}${a&&!x.amt?`<div class="pay"><span class="sub" style="flex:1">✅ Sudah dijual/ditarik semua</span><button class="btn ghost" data-act="arch" data-id="${x.id}">Arsipkan</button></div>`:(a||o)?`<div class="pay"><button class="btn ghost" data-wact="${x.id}">${a?'✏️ Perbarui nilai':x.kind==='debt'?'💸 Bayar cicilan':'📥 Terima pembayaran'}</button>${a?`<button class="btn ghost" data-act="sell" data-id="${x.id}">💱 Jual / tarik</button>`:''}</div>`:''}</div>`}
function wltv(){const sec=k=>{const l=wl.filter(x=>x.kind===k&&!x.arch),ti=l.reduce((a,x)=>a+(k==='asset'?val(x)-x.amt:acc(x)),0);return `<div class="card" style="margin-top:14px"><h2>${KIND[k][1]} ${KIND[k][0]} · ${rp(wsum(k))}</h2>${ti>=1?'<div class="sub" style="margin:-6px 0 8px">Termasuk '+(k==='asset'?'pertumbuhan bunga ':'bunga berjalan ')+rp(ti)+'</div>':''}${l.length?l.map(wrow).join(''):'<div class="empty">Belum ada catatan</div>'}</div>`};
 return `<div class="top"><div><h1>Harta &amp; Kewajiban</h1><div class="sub">Utang, piutang, dan aset kamu</div></div><button class="btn" id="w-add">+ Catat</button></div>
 <div class="hero" style="background:linear-gradient(135deg,#0fa57c,#2b8cff);box-shadow:0 14px 32px rgba(15,165,124,.3)"><button class="eyeb" data-eye aria-label="${hid?'Tampilkan angka':'Sembunyikan angka'}">${hid?'🙈':'👁️'}</button><div style="opacity:.85;font-size:13px;padding-right:48px">Kekayaan bersih</div><div class="big">${rp(net())}</div><div class="row"><div class="pill">Aset<b>${rp(wsum('asset'))}</b></div><div class="pill">Piutang<b>${rp(wsum('recv'))}</b></div><div class="pill">Utang<b>${rp(wsum('debt'))}</b></div></div></div><div class="pay" style="margin-top:12px"><button class="btn ghost" data-go="sim">🧮 Simulasi utang</button><button class="btn ghost" data-go="goal">🎯 Target</button><button class="btn ghost" data-go="nw">📈 Grafik</button></div>${sec('debt')}${sec('recv')}${sec('asset')}`}
const WK=['debt','recv','asset'];
function fillRef(){if(!WK.includes(type))return;const k=type,l=wl.filter(x=>x.kind===k&&!x.arch&&(k==='asset'||owe(x)>0));
 $('#f-ref').innerHTML='<option value="">'+(k==='asset'?'➕ Catat aset baru':k==='debt'?'➕ Catat utang baru':'➕ Catat piutang baru')+'</option>'+l.map(x=>`<option value="${x.id}">${k==='asset'?'✏️ Perbarui nilai: ':k==='debt'?'💸 Bayar cicilan: ':'📥 Terima pembayaran: '}${esc(x.name)}${k==='asset'?'':' (sisa '+rp(owe(x))+(x.rate?' termasuk bunga':'')+')'}</option>`).join('')}
function syncCash(){const w=WK.includes(type),ref=w&&$('#f-ref').value,nw=w&&!ref;
 $('#f-catbox').style.display=(!w||(type==='asset'&&nw))?'block':'none';
 $('#f-duebox').style.display=(nw&&type!=='asset')?'block':'none';$('#f-ratebox').style.display=((nw&&type!=='asset')||type==='asset')?'block':'none';$('#f-ratel').textContent=type==='asset'?'Bunga / pertumbuhan otomatis (opsional)':'Bunga (opsional)';$('#f-mode').style.display=type==='asset'?'block':'none';if(type==='asset'&&ref){const it=wl.find(x=>x.id==ref);if(it){$('#f-rate').value=it.rate?String(it.rate).replace('.',','):'';$('#f-per').value=it.per||'y';$('#f-mode').value=it.mode||'c'}}
 $('#f-cashbox').style.display=nw?'flex':'none';
 $('#f-notel').textContent=nw?'Nama':'Catatan'+(w?' (opsional)':'');
 $('#f-note').placeholder=nw?(type==='asset'?'mis. Emas 10 gram':'mis. Pinjaman ke Budi'):'mis. makan siang';
 $('#f-walbox').style.display=(type==='asset'&&ref)?'none':'block';$('#f-cashl').textContent=type==='debt'?'Uang pinjaman diterima di kas (menambah kas)':type==='recv'?'Uang dipinjamkan keluar dari kas (mengurangi kas)':'Dibeli dari uang kas (mengurangi kas)'}
$('#f-ref').onchange=()=>{resetWarn();syncCash()};$('#f-cash').onchange=resetWarn;
function saveWealth(a){const t=type,ref=$('#f-ref').value,date=$('#f-date').value||today(),note=$('#f-note').value.trim(),cs=$('#f-cash').checked,id=uid(),wsel=$('#f-wal').value;let nx;const rt=Math.max(0,Math.min(1000,parseFloat(String($('#f-rate').value).replace(',','.'))||0)),per=$('#f-per').value;
 if(!ref){if(!note){$('#f-note').focus();return toast('Isi nama dulu.')}
  if(t==='recv'&&cs&&a>cash()){const w=$('#warn');w.textContent='⛔ Kas tidak cukup. Kas tersedia '+rp(cash())+', sedangkan uang yang ingin dipinjamkan '+rp(a)+'. Kurangi jumlahnya atau tambah kas dulu (mis. lewat Saldo awal kas atau catat pemasukan).';w.style.display='block';return}if(t!=='debt'&&cs&&walList().length>1&&a>walBal(wsel)){const w=$('#warn');w.textContent='⛔ Saldo '+walOf(wsel).name+' tidak cukup ('+rpr(walBal(wsel))+'). Pilih dompet lain atau transfer dulu.';w.style.display='block';return}wl.push({id,kind:t,...(t==='asset'?{cost:a}:{}),name:note.slice(0,60),amt:a,paid:0,cat:t==='asset'?$('#f-cat').value:'',due:t==='asset'?'':$('#f-due').value,note:'',rate:rt,per,mode:$('#f-mode').value,ad:date,ia:0,ip:0});
  const L={debt:['Utang baru: ','Utang','in'],recv:['Piutang baru: ','Piutang','out'],asset:['Aset baru: ','Aset','out']}[t];
  nx={id,type:cs?L[2]:'nc',k:t+'_new',cat:L[1],amt:a,note:L[0]+note+(rt?' ('+rateTxt(rt)+'%/'+(per==='d'?'hr':per==='m'?'bln':'thn')+')':''),date,w:id}}
 else{const it=wl.find(x=>x.id==ref);if(!it)return;
  if(t==='asset'){it.amt=a;it.ad=date;it.rate=rt;it.per=per;it.mode=$('#f-mode').value;it.arch=false;nx={id,type:'nc',k:'asset_upd',cat:'Aset',amt:a,note:'Nilai '+it.name+' diperbarui'+(note?' · '+note:''),date,w:it.id}}
  else{roll(it,date);const p=Math.min(a,owe(it)),pi=Math.min(p,it.ia||0);if(!(p>0))return toast('Sudah lunas.');it.ia=(it.ia||0)-pi;it.ip=(it.ip||0)+pi;it.paid=(it.paid||0)+(p-pi);nx={id,type:t==='debt'?'out':'in',k:t+'_pay',cat:t==='debt'?'Utang':'Piutang',amt:p,pi,note:(t==='debt'?'Bayar utang: ':'Terima piutang: ')+it.name+(pi>=1?' (bunga '+rpr(pi)+')':'')+(note?' · '+note:''),date,w:it.id}}}
 if(pendingImg){nx.img=pendingImg;pendingImg=null}
 if(nx.type!=='nc')nx.wal=wsel;tx.push(nx);save();saveWl();closeModal();render();showReceipt(nx)}
function bindWl($$){$$('#w-add',()=>{openModal();setType('debt')});
 document.querySelectorAll('[data-wdel]').forEach(b=>b.onclick=()=>{if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Hapus? Ketuk lagi';b.style.cssText='font-size:12px;color:var(--out);font-weight:700';setTimeout(()=>{if(b.isConnected){b.dataset.s='';b.textContent='🗑';b.style.cssText=''}},3000);return}const id=+b.dataset.wdel;wl=wl.filter(x=>x.id!==id);tx=tx.filter(t=>t.w!==id);recs=recs.filter(r=>r.debt!==id);saveRecs();save();saveWl();render();toast('Dihapus beserta semua transaksinya, kas ikut dikoreksi.')});
 document.querySelectorAll('[data-wact]').forEach(b=>b.onclick=()=>{const x=wl.find(w=>w.id==b.dataset.wact);if(!x)return;openModal();setType(x.kind);$('#f-ref').value=String(x.id);syncCash();$('#f-amt').value=fmt(x.kind==='asset'?val(x):owe(x));$('#f-amt').focus()})}
/* kondisi keuangan sebenarnya */
function health(){const m=mon(),mi=sum(m,'in'),mo=sum(m,'out'),c=cash(),real=tx.filter(x=>!x.k);
 const avgOf=t=>{const ms=[...new Set(real.filter(x=>x.type===t).map(x=>ym(x.date)))].sort().slice(-3);return ms.length?ms.reduce((a,k)=>a+real.filter(x=>x.type===t&&ym(x.date)===k).reduce((q,x)=>q+x.amt,0),0)/ms.length:0};
 const avg=avgOf('out'),inc=avgOf('in')||mi,cl=v=>Math.max(0,Math.min(100,v)),lin=(v,a,b)=>cl((b-v)/(b-a)*100);
 const debts=wl.filter(x=>x.kind==='debt'&&owe(x)>0),dt=wsum('debt'),as=wsum('asset'),rc=wsum('recv'),tot=Math.max(0,c)+as+rc;
 const over=debts.filter(x=>x.due&&dd(x.due)<0),soon=debts.filter(x=>x.due&&dd(x.due)>=0&&dd(x.due)<=7);
 const due30=debts.filter(x=>x.due&&dd(x.due)<=30).reduce((a,x)=>a+owe(x),0),free=c-due30;
 const I=[];const add=(n,v,s,h,w)=>I.push({n,v,s,h,w});
 if(mi>0)add('Tabungan',Math.round((mi-mo)/mi*100)+'% dari pemasukan',cl((mi-mo)/mi/.2*100),'target ≥ 20%',1);
 if(avg>0)add('Dana darurat',Math.max(0,free/avg).toFixed(1)+' bulan pengeluaran',cl(free/avg/6*100),'target 6 bulan (kas dikurangi utang ≤30 hari)',2);
 if(!dt)add('Beban utang','Bebas utang 🎉',100,'tidak ada utang berjalan',3);
 else{
  if(inc>0)add('Utang vs pemasukan',(dt/inc).toFixed(1)+'× pemasukan bulanan',lin(dt/inc,.5,6),'sehat jika ≤ 0,5×',3);else add('Utang vs pemasukan','belum ada pemasukan tercatat',0,'isi pemasukanmu',3);
  add('Utang vs harta',tot?Math.round(dt/tot*100)+'% dari kas+aset+piutang':'tidak ada harta untuk menutup',tot?lin(dt/tot,.2,1):0,'sehat jika ≤ 20%',3);
  const pd=tx.filter(x=>x.k==='debt_pay'&&ym(x.date)===ym(today())).reduce((a,x)=>a+x.amt,0);
  if(pd>0&&mi>0)add('Cicilan bulan ini',Math.round(pd/mi*100)+'% dari pemasukan',lin(pd/mi,.3,.6),'batas aman 30%',2)}
 if(debts.some(x=>x.due))add('Jatuh tempo utang',over.length?over.length+' lewat jatuh tempo':soon.length?soon.length+' jatuh tempo ≤ 7 hari':'Tidak ada yang mendesak',over.length?0:soon.length?50:100,'bayar tepat waktu',3);
 const al=Object.keys(CATS.out).filter(k=>bud.alloc[k]>0),ov=al.filter(k=>spentBy(k)>bud.alloc[k]);
 if(al.length)add('Disiplin anggaran',ov.length?ov.length+' pos melebihi batas':'Semua pos aman',100-ov.length/al.length*100,'pos dalam batas',1);
 const caps=[];
 if(net()<0)caps.push([35,'Kekayaan bersih negatif: utangmu lebih besar dari hartamu.']);
 if(c<0)caps.push([35,'Saldo kas negatif.']);
 if(over.length)caps.push([50,'Ada utang yang sudah lewat jatuh tempo.']);
 if(dt>0&&inc>0&&dt/inc>=6)caps.push([50,'Total utang ≥ 6× pemasukan bulanan.']);
 if(dt>0&&(!tot||dt/tot>=.8))caps.push([55,'Utang hampir sebesar seluruh hartamu.']);
 if(dt>0&&avg>0&&free/avg<1)caps.push([70,'Kas tipis untuk menutup utang dan kebutuhan bulanan.']);
 let sc=null,why=[];
 if((tx.length||wl.length)&&I.length>=2){const W=I.reduce((a,x)=>a+x.w,0),raw=I.reduce((a,x)=>a+x.s*x.w,0)/W,cap=Math.min(100,...caps.map(x=>x[0]));sc=Math.round(Math.min(raw,cap));why=caps.filter(x=>x[0]<raw).map(x=>x[1])}
 return{I,sc,c,mi,mo,why}}
function healthCard(){const H=health(),col=s=>s>=80?'var(--in)':s>=60?'#f5a524':s>=40?'#ff8a4c':'var(--out)',sc=H.sc;
 const lab=sc===null?'Belum cukup data':sc>=80?'Sehat 💚':sc>=60?'Cukup baik 🟡':sc>=40?'Rawan 🟠':'Berisiko 🔴';
 const left=bud.total?bud.total-H.mo:H.mi-H.mo,now=new Date(),dl=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
 const al=[];if(H.c<0)al.push('Saldo kas negatif. Periksa saldo awal atau pengeluaranmu.');
 if(bud.total&&left<0)al.push('Uang bulanan sudah terlampaui '+rp(-left)+'.');
 Object.keys(CATS.out).filter(k=>bud.alloc[k]>0&&spentBy(k)>bud.alloc[k]).forEach(k=>al.push('Pos '+k+' melebihi anggaran '+rp(spentBy(k)-bud.alloc[k])+'.'));
 wl.filter(x=>x.kind!=='asset'&&owe(x)>0&&x.due&&dd(x.due)<=7).sort((a,b)=>a.due.localeCompare(b.due)).forEach(x=>al.push(KIND[x.kind][0]+' '+x.name+' jatuh tempo '+dtxt(dd(x.due))+' ('+rp(owe(x))+').'));
 return `<div class="card"><h2>Kesehatan keuangan</h2><div class="hs"><div class="ring" style="--p:${sc||0};--c:${sc===null?'var(--line)':col(sc)}"><b>${sc===null?'–':sc}</b></div><div><div style="font-size:18px;font-weight:800">${lab}</div><div class="sub">Utang berat atau lewat jatuh tempo membatasi skor maksimal</div></div></div>
 <div class="tri"><div><small>${bud.total?'Sisa uang bulanan':'Surplus bulan ini'}</small><b class="${left<0?'out':'in'}">${rp(left)}</b></div><div><small>Aman dipakai / hari</small><b>${rp(Math.max(0,left)/dl)}</b></div><div><small>Kas saat ini</small><b class="${H.c<0?'out':''}">${rp(H.c)}</b></div></div>
 ${H.I.map(x=>`<div class="ind"><b>${x.n}</b><small>${esc(x.v)} · ${x.h}</small><div class="bar"><i style="width:${x.s}%;background:${col(x.s)}"></i></div></div>`).join('')}
 ${H.why.map(t=>`<div class="due" style="background:#f5a5241f;color:#e08a00">🔒 Skor dibatasi: ${esc(t)}</div>`).join('')}
 ${al.map(t=>`<div class="due">⚠️ ${esc(t)}</div>`).join('')}
 <label style="margin-top:16px">Saldo awal ${esc(walOf('main').name)} (uang yang sudah kamu punya sebelum mulai mencatat)</label><div class="pay"><input id="o-in" class="money" type="text" inputmode="numeric" value="${fmt(openBal)}" placeholder="0"><button class="btn ghost" id="o-save">Simpan</button></div></div>`}
function bindHome($$){$$('#o-save',()=>{openBal=num($('#o-in'));saveOpen();render();toast('Saldo awal disimpan ✅')})}
/* bukti transaksi */
let pendingImg=null,rcCur=null,rcCv=null;
const noOf=x=>'DK-'+x.date.replace(/-/g,'')+'-'+String(x.id).slice(-4);
function balAfter(x){let b=openAll();for(const t of [...tx].sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id)){b+=t.type==='in'?t.amt:t.type==='out'?-t.amt:0;if(t.id===x.id)break}return b}
const loadImg=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
async function drawReceipt(x){const rp=rpr,W=480,P=32,F='ui-monospace,Menlo,Consolas,monospace',img=x.img?await loadImg(x.img):null;
 const m=document.createElement('canvas').getContext('2d');m.font='14px '+F;
 const note=[];let l='';for(const ch of String(x.note||'-')){if(m.measureText(l+ch).width>W-2*P-110){note.push(l);l=ch}else l+=ch}note.push(l);
 const ih=img?img.height*Math.min((W-2*P)/img.width,520/img.height):0,noteH=note.length*20+10,H=Math.round(418+noteH+(img?ih+52:0));
 const cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const g=cv.getContext('2d');g.scale(2,2);
 g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#5b4bff');gr.addColorStop(1,'#8a5bff');g.fillStyle=gr;g.fillRect(0,0,W,86);
 g.fillStyle='#fff';g.textAlign='center';g.font='800 24px system-ui,sans-serif';g.fillText('💸 DuitKu',W/2,42);g.font='13px system-ui,sans-serif';g.fillText('BUKTI TRANSAKSI',W/2,66);
 let y=124;g.font='14px '+F;
 const row=(k,v,c)=>{g.textAlign='left';g.fillStyle='#6b7390';g.fillText(k,P,y);g.textAlign='right';g.fillStyle=c||'#161b2e';g.fillText(v,W-P,y);y+=26};
 const dash=()=>{g.strokeStyle='#c9cee3';g.setLineDash([5,5]);g.beginPath();g.moveTo(P,y);g.lineTo(W-P,y);g.stroke();g.setLineDash([])};
 row('No.',noOf(x));row('Tanggal',new Date(x.date+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}));row('Jenis',x.k?({debt_new:'Utang baru',debt_pay:'Bayar utang',recv_new:'Piutang baru',recv_pay:'Terima piutang',asset_new:'Aset baru',asset_upd:'Update nilai aset',asset_sell:'Jual/tarik aset'}[x.k]):(x.type==='tf'?'Transfer':x.type==='in'?'Pemasukan':'Pengeluaran'));row('Kategori',x.cat);
 g.textAlign='left';g.fillStyle='#6b7390';g.fillText('Catatan',P,y);g.textAlign='right';g.fillStyle='#161b2e';note.forEach((t,i)=>g.fillText(t,W-P,y+i*20));y+=noteH;
 dash();y+=36;g.textAlign='center';g.font='800 30px system-ui,sans-serif';g.fillStyle=x.type==='in'?'#13a77a':x.type==='out'?'#f0506e':'#5b4bff';g.fillText((x.type==='in'?'+':x.type==='out'?'−':'')+rp(x.amt),W/2,y);y+=40;g.font='14px '+F;
 row('Saldo kas setelahnya',rp(balAfter(x)));dash();y+=34;
 g.textAlign='center';g.fillStyle='#6b7390';g.font='12px '+F;g.fillText('Dicatat '+new Date(x.id).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}),W/2,y);g.fillText('Dibuat dengan DuitKu · bukti pencatatan pribadi',W/2,y+18);y+=44;
 if(img){g.textAlign='left';g.fillStyle='#6b7390';g.fillText('Lampiran foto struk',P,y);const s=Math.min((W-2*P)/img.width,520/img.height),w=img.width*s;g.drawImage(img,(W-w)/2,y+12,w,ih)}
 return cv}
async function showReceipt(x){rcCur=x;rcCv=await drawReceipt(x);$('#rc-img').src=rcCv.toDataURL('image/png');$('#m3').classList.add('show')}
$('#rc-dl').onclick=()=>rcCv.toBlob(b=>saveFile('bukti-'+noOf(rcCur)+'.png',b),'image/png');
$('#m3x').onclick=()=>$('#m3').classList.remove('show');$('#m3').onclick=e=>{if(e.target.id==='m3')e.target.classList.remove('show')};
function bindRc(){document.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const x=tx.find(t=>t.id==b.dataset.rc);if(x)showReceipt(x)})}
/* pemisah ribuan otomatis */
const fmt=n=>n?Math.round(n).toLocaleString('id-ID'):'';
const num=e=>parseFloat(String(e.value).replace(/\D/g,''))||0;
document.addEventListener('input',e=>{const t=e.target;if(!t.classList||!t.classList.contains('money'))return;
 const pos=t.selectionStart,n=t.value.slice(0,pos).replace(/\D/g,'').length,d=t.value.replace(/\D/g,'');
 t.value=d?(+d).toLocaleString('id-ID'):'';let c=0,i=0;if(n>0){for(;i<t.value.length&&c<n;i++)if(/\d/.test(t.value[i]))c++}else i=0;
 try{t.setSelectionRange(i,i)}catch(x){}});
/* anggaran: mode ubah */
const draft=()=>{const al={};document.querySelectorAll('#main [data-a]').forEach(i=>al[i.dataset.a]=num(i));return{total:num($('#b-total')),alloc:al}};
function budLive(dirty){const d=draft(),sm=Object.values(d.alloc).reduce((a,b)=>a+b,0),free=d.total-sm;
 $('#b-sum').innerHTML='Dialokasikan <b>'+rp(sm)+'</b> · Belum dialokasikan <b class="'+(free<0?'out':'in')+'">'+rp(free)+'</b>'+(dirty?' · <b style="color:var(--pri)">belum disimpan</b>':'');
 $('#b-bar').style.width=(d.total?Math.min(100,sm/d.total*100):0)+'%';$('#b-bar').className=free<0?'over':'';
 $('#b-msg').textContent=free<0?'Alokasi melebihi uang bulanan sebesar '+rp(-free)+'. Kurangi dulu sebelum menyimpan.':''}
/* ringkasan */
let rsP='m';
function ringkasan(){const L=rsP==='m'?tx.filter(x=>ym(x.date)===ym(today())):tx,R=L.filter(x=>!x.k&&x.type!=='tf'),W=L.filter(x=>x.k),mi=sum(R,'in'),mo=sum(R,'out'),sel=mi-mo,rate=mi?Math.round(sel/mi*100):null;
 const f=k=>W.filter(x=>x.k===k).reduce((a,x)=>a+x.amt,0),first=R.length?R.map(x=>x.date).sort()[0]:today();
 const days=rsP==='m'?new Date().getDate():Math.max(1,Math.round((new Date(today()+'T00:00')-new Date(first+'T00:00'))/864e5)+1);
 const row=(i,c,t,sub,val,cls,g)=>`<div class="item" data-gof="${g}" style="cursor:pointer"><div class="ico" style="background:${c}22">${i}</div><div class="m"><b>${t}</b><small>${sub}</small></div><div class="amt ${cls||''}">${val}</div></div>`;
 return `<div class="card"><h2>Ringkasan</h2><div class="chips" style="margin-bottom:6px"><button class="chip ${rsP==='m'?'on':''}" data-rs="m">Bulan ini</button><button class="chip ${rsP==='a'?'on':''}" data-rs="a">Semua waktu</button></div>
 ${row('⬇','#13a77a','Pemasukan','Uang masuk (di luar pinjaman)',rp(mi),'in','in')}
 ${row('⬆','#f0506e','Pengeluaran','Uang keluar (di luar cicilan & aset)',rp(mo),'out','out')}
 ${row('⚖️','#5b4bff','Selisih',rate===null?'Belum ada pemasukan':'Tingkat tabungan '+rate+'%',(sel<0?'−':'')+rp(Math.abs(sel)),sel<0?'out':'in','all')}
 ${row('🔥','#ff8a4c','Rata-rata pengeluaran/hari',days+' hari dihitung',rp(mo/days),'','out')}
 ${row('💳','#f0506e','Utang','Baru '+rp(f('debt_new'))+' · Dibayar '+rp(f('debt_pay')),rp(wsum('debt')),'out','w')}
 ${row('🤝','#2bc4d6','Piutang','Diberikan '+rp(f('recv_new'))+' · Diterima '+rp(f('recv_pay')),rp(wsum('recv')),'','w')}
 ${row('🏦','#13a77a','Aset','Dibeli '+rp(f('asset_new'))+' · '+W.filter(x=>x.k==='asset_upd').length+'× update nilai',rp(wsum('asset')),'','w')}
 ${row('🧾','#8b93b5','Jumlah transaksi',R.length+' kas · '+W.length+' utang/piutang/aset',L.length,'','all')}
 <div class="sub" style="margin-top:8px">Nilai di kanan utang, piutang, dan aset adalah posisi saat ini. Ketuk baris untuk melihat transaksinya.</div></div>`}
function bindRs(){document.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{rsP=b.dataset.rs;render()});
 document.querySelectorAll('[data-gof]').forEach(b=>b.onclick=()=>{filter=b.dataset.gof;go('trx')})}
function netNote(){const m=[];if(!openAll())m.push('saldo awal kas');if(!wl.some(x=>x.kind==='asset'))m.push('aset (tabungan, emas, kendaraan, properti, dll)');
 return `<div style="margin-top:12px;font-size:12px;line-height:1.5;opacity:.92;position:relative;z-index:1">${m.length?'⚠️ Belum lengkap: '+m.join(' dan ')+' belum dicatat, jadi angka ini bisa lebih kecil dari kenyataan.':'✅ Dihitung dari saldo awal, semua transaksi, aset, piutang, dan utang yang kamu catat.'}</div>`}
function applyHide(){document.body.classList.toggle('hide',hid)}
function toggleHide(){hid=!hid;try{localStorage.setItem('duitku.hide',hid?'1':'0')}catch(e){}applyHide();render();toast(hid?'Angka disembunyikan':'Angka ditampilkan')}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-eye]'))toggleHide()});
/* login lokal (akun & data tersimpan di perangkat ini) */
const KEYS=['v1','bud','wl','open','wal','rec','goal','cat','zk','bk','snap','gk'];
const userList=()=>{try{return JSON.parse(localStorage.getItem('duitku.users')||'{}')||{}}catch(e){return{}}};
const putUsers=u=>localStorage.setItem('duitku.users',JSON.stringify(u));
async function hashPw(pw,salt,sch){const enc=new TextEncoder();
 try{if(sch!=='c'&&window.crypto&&crypto.subtle){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},k,256);return 's:'+Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){}
 const t=salt+':'+pw;let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return 'c:'+(4294967296*(2097151&h2)+(h1>>>0)).toString(16)}
const newSalt=()=>{try{return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')}catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36)}};
let aMode='in',aFail=0,aLock=0,aBusy=false;
const amsg=(t,ok)=>{const m=$('#a-msg');m.textContent=t;m.style.color=ok?'var(--in)':'var(--out)'};
function aSet(m){aMode=m;document.querySelectorAll('#a-seg button').forEach(b=>b.classList.toggle('on',b.dataset.a===m));
 $('#a-pw2box').style.display=m==='up'?'block':'none';$('#a-go').textContent=m==='up'?'Buat akun':'Masuk';$('#a-forgot').style.display=m==='in'?'block':'none';$('#a-reset').style.display='none';
 $('#a-pw').autocomplete=m==='up'?'new-password':'current-password';$('#a-msg').textContent='';
 const first=!Object.keys(userList()).length,old=KEYS.some(k=>localStorage.getItem('duitku.'+k)!==null);
 $('#a-info').textContent=(m==='up'&&first&&old?'Data DuitKu yang sudah ada di perangkat ini akan otomatis masuk ke akun pertama ini. ':'')+'Akun dan data tersimpan di perangkat ini saja, bukan di server, dan kata sandi tidak bisa dipulihkan jika lupa.'}
function showAuth(){const us=Object.keys(userList());aSet(us.length?'in':'up');$('#a-user').value=us.length===1?us[0]:'';$('#a-pw').value='';$('#a-pw2').value='';$('#auth').classList.add('show');setTimeout(()=>{try{(us.length===1?$('#a-pw'):$('#a-user')).focus()}catch(e){}},50)}
function startSession(name,remember){U=name;try{if(remember){localStorage.setItem('duitku.session',name);sessionStorage.removeItem('duitku.session')}else{sessionStorage.setItem('duitku.session',name);localStorage.removeItem('duitku.session')}}catch(e){}
 loadData();chat=[];view='home';filter='all';onStart();$('#auth').classList.remove('show');render();window.scrollTo(0,0)}
function logout(){try{localStorage.removeItem('duitku.session');sessionStorage.removeItem('duitku.session')}catch(e){}
 U=null;tx=[];bud={total:0,alloc:{}};wl=[];openBal=0;wals=[];recs=[];goals=[];ccat={out:{},in:{}};zk={};bk={every:7};fh=null;fState='';applyCats();chat=[];closeModal();shut();$('#m3').classList.remove('show');$('#main').innerHTML='';showAuth()}
async function aGo(){if(aBusy)return;const name=$('#a-user').value.trim().toLowerCase(),pw=$('#a-pw').value,us=userList();
 if(!/^[a-z0-9_.-]{3,24}$/.test(name))return amsg('Nama pengguna 3–24 karakter: huruf kecil, angka, titik, strip, atau garis bawah.');
 aBusy=true;$('#a-go').disabled=true;
 try{
  if(aMode==='up'){
   if(us[name])return amsg('Nama pengguna sudah dipakai.');
   if(pw.length<6)return amsg('Kata sandi minimal 6 karakter.');
   if(pw!==$('#a-pw2').value)return amsg('Ulangi kata sandi tidak sama.');
   const first=!Object.keys(us).length,salt=newSalt();us[name]={salt,hash:await hashPw(pw,salt),at:today()};
   try{putUsers(us);if(first)KEYS.forEach(k=>{const v=localStorage.getItem('duitku.'+k);if(v!==null){localStorage.setItem('duitku.u.'+name+'.'+k,v);localStorage.removeItem('duitku.'+k)}})}catch(e){return amsg('Penyimpanan penuh atau tidak tersedia di browser ini.')}
   startSession(name,$('#a-rem').checked);return}
  if(Date.now()<aLock)return amsg('Terlalu banyak percobaan. Coba lagi '+Math.ceil((aLock-Date.now())/1000)+' detik.');
  const u=us[name];
  if(!u||await hashPw(pw,u.salt,String(u.hash).charAt(0))!==u.hash){if(++aFail>=5){aFail=0;aLock=Date.now()+30000;return amsg('Terlalu banyak percobaan. Tunggu 30 detik.')}return amsg('Nama pengguna atau kata sandi salah.')}
  aFail=0;startSession(name,$('#a-rem').checked)}
 finally{aBusy=false;$('#a-go').disabled=false;$('#a-pw').value='';$('#a-pw2').value=''}}
document.querySelectorAll('#a-seg button').forEach(b=>b.onclick=()=>aSet(b.dataset.a));
$('#a-go').onclick=aGo;
$('#a-eye').onclick=()=>{const i=$('#a-pw'),sh=i.type==='password';i.type=sh?'text':'password';$('#a-pw2').type=i.type;$('#a-eye').textContent=sh?'🙈':'👁️'};
$('#a-forgot').onclick=()=>{$('#a-reset').style.display='block'};
$('#a-del').onclick=()=>{const b=$('#a-del'),name=$('#a-user').value.trim().toLowerCase(),us=userList();
 if(!us[name])return amsg('Isi nama pengguna yang ingin dihapus di atas.');
 if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Yakin hapus semuanya? Ketuk lagi';setTimeout(()=>{b.dataset.s='';b.innerHTML='🗑 Hapus akun &amp; data'},4000);return}
 b.dataset.s='';b.innerHTML='🗑 Hapus akun &amp; data';delete us[name];try{putUsers(us);KEYS.forEach(k=>localStorage.removeItem('duitku.u.'+name+'.'+k))}catch(e){}
 showAuth();amsg('Akun dihapus. Silakan daftar ulang.',true)};
['a-user','a-pw','a-pw2'].forEach(id=>{$('#'+id).onkeydown=e=>{if(e.key==='Enter')aGo()}});
function init(){let r=null,n=null;try{r=localStorage.getItem('duitku.session');n=r||sessionStorage.getItem('duitku.session')}catch(e){}
 if(n&&userList()[n])startSession(n,!!r);else showAuth()}
/* ===================== FITUR TAMBAHAN ===================== */
let wals=[],recs=[],goals=[],ccat={out:{},in:{}},zk={},bk={every:7},nwN=12,flt={q:'',from:'',to:'',cat:'',wal:''},repM='',sim={extra:0};
const BASECATS=JSON.parse(JSON.stringify(CATS));
let lastId=0;const uid=()=>lastId=Math.max(Date.now(),lastId+1);
const put=(k,v)=>{if(!U)return false;try{localStorage.setItem(sk(k),JSON.stringify(v));autoFileSoon();return true}catch(e){toast('Penyimpanan penuh. Unduh backup lalu hapus transaksi berfoto yang lama.');return false}};
const saveWals=()=>put('wal',wals),saveRecs=()=>put('rec',recs),saveGoals=()=>put('goal',goals),saveCats=()=>put('cat',ccat),saveZk=()=>put('zk',zk),saveBk=()=>put('bk',bk);
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return dstr(d)};
const addMonths=(s,n,day)=>{const d=new Date(s+'T00:00'),t=new Date(d.getFullYear(),d.getMonth()+n,1),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day||d.getDate(),last));return dstr(t)};
const tgl=s=>s?new Date(s+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-';
const bln=(m,o)=>new Date(m+'-01T00:00').toLocaleDateString('id-ID',o||{month:'long',year:'numeric'});
const sgn=n=>(n<0?'−':'+')+rp(Math.abs(n));
const dec=s=>Math.max(0,parseFloat(String(s).replace(',','.'))||0);
const opt=(v,t,s)=>`<option value="${esc(v)}" ${String(v)===String(s)?'selected':''}>${esc(t)}</option>`;
const moneyIn=(id,v,ph)=>`<input id="${id}" class="money" type="text" inputmode="numeric" autocomplete="off" value="${fmt(v)}" placeholder="${ph||'0'}">`;

/* dompet */
const walList=()=>[{id:'main',name:(wals.find(w=>w.id==='main')||{}).name||'Tunai',icon:(wals.find(w=>w.id==='main')||{}).icon||'💵',open:openBal},...wals.filter(w=>w.id!=='main')];
const walId=v=>walList().some(w=>String(w.id)===String(v))?String(v):'main';
const walOf=v=>walList().find(w=>String(w.id)===walId(v));
const walBal=(id,upto)=>tx.reduce((a,t)=>{if(upto&&t.date>upto)return a;if(t.type==='tf'){if(walId(t.from)===String(id))a-=t.amt;if(walId(t.to)===String(id))a+=t.amt}else if(walId(t.wal)===String(id))a+=t.type==='in'?t.amt:t.type==='out'?-t.amt:0;return a},+walOf(id).open||0);
const openAll=()=>walList().reduce((a,w)=>a+(+w.open||0),0);
const walOpts=s=>walList().map(w=>opt(w.id,w.icon+' '+w.name,walId(s))).join('');

/* lembar dialog umum */
function sheet(title,html,mount){$('#m4t').textContent=title;$('#m4b').innerHTML=html;$('#m4').classList.add('show');if(mount)mount()}
const shut=()=>{$('#m4').classList.remove('show');$('#m4b').innerHTML=''};
const fail=m=>{const e=$('#m4e');if(e){e.textContent='⚠️ '+m;e.style.display='block'}else toast(m)};
const errBox='<div id="m4e" class="due" style="display:none"></div>';
const okBtn=t=>`${errBox}<button class="btn" id="m4ok" style="width:100%;margin-top:18px">${t||'Simpan'}</button>`;
function twice(b,label){if(b.dataset.s==='1')return true;const old=b.innerHTML;b.dataset.s='1';b.textContent=label||'Yakin? Ketuk lagi';setTimeout(()=>{if(b.isConnected){b.dataset.s='';b.innerHTML=old}},3500);return false}

/* 1. jual / tarik aset */
const costOf=x=>{if(x.cost!=null)return +x.cost;const n=tx.find(t=>t.w===x.id&&t.k==='asset_new');return n?n.amt:x.amt};
const valAt=(x,d)=>x.rate&&x.ad?avalDays(x,Math.max(0,dB(x.ad,d))):x.amt;
function sellSheet(id){const x=wl.find(w=>w.id==id);if(!x)return;
 sheet('Jual / tarik: '+x.name,`<div class="sub" style="margin-top:8px">Nilai sekarang <b>${rp(val(x))}</b></div>
 <label>Nilai aset yang dijual / ditarik (Rp)</label>${moneyIn('s-val',val(x))}
 <button class="btn ghost mini" id="s-all">Semua</button> <button class="btn ghost mini" id="s-half">Separuh</button>
 <label>Uang yang benar-benar diterima (Rp)</label>${moneyIn('s-get',val(x))}
 <label>Modal / harga beli seluruh aset ini (Rp)</label>${moneyIn('s-cost',costOf(x))}
 <label>Masuk ke dompet</label><select id="s-wal">${walOpts()}</select>
 <label>Tanggal</label><input id="s-date" type="date" value="${today()}" max="${today()}">
 <label>Catatan (opsional)</label><input id="s-note">
 <div id="s-res" class="note"></div>${okBtn('Catat penjualan')}`,()=>{
  let touched=false;
  const calc=()=>{const d=$('#s-date').value||today(),v=valAt(x,d),s=num($('#s-val')),f=v?Math.min(1,s/v):0,cb=num($('#s-cost'))*f,g=num($('#s-get'))-cb;
   $('#s-res').innerHTML=`Modal bagian ini ${rp(cb)} · <b class="${g<0?'out':'in'}">${g<0?'Rugi':'Untung'} ${rp(Math.abs(g))}</b> · Sisa aset ${rp(v*(1-f))}`;return{d,v,s,f,cb,g}};
  const sync=()=>{if(!touched)$('#s-get').value=$('#s-val').value;calc()};
  $('#s-val').oninput=()=>setTimeout(sync);$('#s-get').oninput=()=>{touched=true;setTimeout(calc)};$('#s-cost').oninput=()=>setTimeout(calc);$('#s-date').onchange=calc;
  $('#s-all').onclick=()=>{$('#s-val').value=fmt(valAt(x,$('#s-date').value||today()));sync()};
  $('#s-half').onclick=()=>{$('#s-val').value=fmt(valAt(x,$('#s-date').value||today())/2);sync()};
  calc();
  $('#m4ok').onclick=()=>{const c=calc(),got=num($('#s-get'));
   if(!(c.s>0))return fail('Isi nilai yang dijual.');if(c.s>Math.round(c.v)+1)return fail('Melebihi nilai aset pada tanggal itu ('+rp(c.v)+').');
   if(!(got>0))return fail('Isi uang yang diterima.');if(c.d>today())return fail('Tanggal tidak boleh di masa depan.');if(x.ad&&c.d<x.ad)return fail('Tanggal tidak boleh sebelum nilai aset terakhir dicatat ('+tgl(x.ad)+').');
   const f=c.s>=Math.round(c.v)-1?1:c.f,total=num($('#s-cost')),cb=total*f,da=x.amt*f,g=got-cb,note=$('#s-note').value.trim();
   const nx={id:uid(),type:'in',k:'asset_sell',cat:'Aset',amt:got,w:x.id,wal:$('#s-wal').value,date:c.d,f,da,dc:Math.round(cb),g:Math.round(g),sv:Math.round(c.s),note:(f===1?'Jual/tarik semua: ':'Jual/tarik sebagian: ')+x.name+' ('+(g<0?'rugi ':'untung ')+rpr(Math.abs(g))+')'+(note?' · '+note:'')};
   x.amt=f===1?0:x.amt-da;x.cost=Math.round(total-cb);tx.push(nx);save();saveWl();shut();render();showReceipt(nx)}})}

/* 2. edit & hapus transaksi */
const linked=x=>x.k?tx.filter(t=>t.w===x.w&&t.id!==x.id):[];
function revertPay(x,it){const pr=x.amt-(x.pi||0);it.paid=Math.max(0,(it.paid||0)-pr);if(x.pi){it.ia=(it.ia||0)+x.pi;it.ip=Math.max(0,(it.ip||0)-x.pi)}}
function applyPay(it,amount,date){roll(it,date);const p=Math.min(amount,owe(it)),pi=Math.min(p,it.ia||0);if(!(p>0))return null;it.ia=(it.ia||0)-pi;it.ip=(it.ip||0)+pi;it.paid=(it.paid||0)+(p-pi);return{p,pi}}
function delTx(id){const x=tx.find(t=>t.id==id);if(!x)return;
 if(x.k){const it=wl.find(w=>w.id===x.w);
  if(/_new$/.test(x.k)){if(linked(x).length)return toast('Catatan ini punya transaksi lanjutan. Hapus lewat halaman Harta.');wl=wl.filter(w=>w.id!==x.w)}
  else if(it&&/_pay$/.test(x.k))revertPay(x,it);
  else if(it&&x.k==='asset_sell'){it.cost=costOf(it)+(x.dc||0);it.arch=false;if(tx.some(t=>t.w===x.w&&t.k==='asset_upd'&&t.id>x.id))toast('Nilai aset sudah diperbarui setelah penjualan ini. Periksa nilai asetnya.');else it.amt+=x.da||0}
  saveWl()}
 tx=tx.filter(t=>t.id!=id);save();render()}
function editSheet(id){const x=tx.find(t=>t.id==id);if(!x)return;
 const tf=x.type==='tf',k=x.k,it=k&&wl.find(w=>w.id===x.w),amtOk=!k||(it&&(/_pay$/.test(k)||(/_new$/.test(k)&&!linked(x).length)));
 sheet('Edit transaksi',`${!k&&!tf?`<label>Jenis</label><select id="e-type">${opt('out','Pengeluaran',x.type)}${opt('in','Pemasukan',x.type)}</select>`:''}
 <label>Jumlah (Rp)</label>${moneyIn('e-amt',x.amt)}${amtOk?'':'<div class="sub">Jumlah transaksi ini terkait riwayat harta. Untuk mengubahnya, hapus lalu catat ulang.</div>'}
 ${!k&&!tf?'<label>Kategori</label><select id="e-cat"></select>':''}
 ${tf?`<label>Dari</label><select id="e-from">${walOpts(x.from)}</select><label>Ke</label><select id="e-to">${walOpts(x.to)}</select>`:x.type==='nc'?'':`<label>Dompet</label><select id="e-wal">${walOpts(x.wal)}</select>`}
 <label>Catatan</label><input id="e-note" value="${esc(x.note||'')}"><label>Tanggal</label><input id="e-date" type="date" value="${x.date}">${okBtn('Simpan perubahan')}`,()=>{
  if(!amtOk)$('#e-amt').disabled=true;
  const fill=()=>{const t=$('#e-type').value;$('#e-cat').innerHTML=Object.keys(CATS[t]).map(c=>opt(c,c,x.cat)).join('')};
  if($('#e-type')){fill();$('#e-type').onchange=fill}
  $('#m4ok').onclick=()=>{const a=amtOk?num($('#e-amt')):x.amt,date=$('#e-date').value||x.date;if(!(a>0))return fail('Isi jumlah.');
   if(tf){const f=$('#e-from').value,t=$('#e-to').value;if(f===t)return fail('Dompet asal dan tujuan harus berbeda.');x.from=f;x.to=t}
   if(k&&it&&(a!==x.amt||date!==x.date)){
    if(/_pay$/.test(k)&&a!==x.amt){const copy={...it};revertPay(x,copy);const r=applyPay(copy,a,date);if(!r)return fail('Tidak ada sisa yang bisa dibayar.');Object.assign(it,copy);x.amt=r.p;x.pi=r.pi}
    else if(/_new$/.test(k)&&!linked(x).length){it.amt=a;if(k==='asset_new')it.cost=a;it.ad=date;x.amt=a}
    saveWl()}
   else x.amt=a;
   if($('#e-type')){x.type=$('#e-type').value;x.cat=$('#e-cat').value}
   if($('#e-wal'))x.wal=$('#e-wal').value;x.note=$('#e-note').value.trim();x.date=date;save();shut();render();toast('Transaksi diperbarui ✅')}})}

/* 3. transaksi berulang */
const FREQ={w:'Mingguan',m:'Bulanan',y:'Tahunan'};
const nextDate=(r,d)=>r.freq==='w'?addDays(d,7):addMonths(d,r.freq==='y'?12:1,r.day);
function runRec(){if(!U)return 0;let n=0,dirtyW=false;const t=today();
 recs.forEach(r=>{let g=0;while(r.on&&r.next&&r.next<=t&&g++<120){
  if(r.end&&r.next>r.end){r.on=false;break}
  const base={id:uid(),date:r.next,wal:walId(r.wal),rec:r.id};
  if(r.type==='pay'){const it=wl.find(w=>w.id===r.debt&&w.kind==='debt'),res=it&&applyPay(it,r.amt,r.next);if(!res){r.on=false;break}
   tx.push({...base,type:'out',k:'debt_pay',cat:'Utang',amt:res.p,pi:res.pi,w:it.id,note:'Bayar utang: '+it.name+' (otomatis)'});dirtyW=true}
  else tx.push({...base,type:r.type,cat:CATS[r.type][r.cat]?r.cat:'Lainnya',amt:r.amt,note:r.note||r.cat});
  n++;r.next=nextDate(r,r.next)}});
 if(n){save();if(dirtyW)saveWl()}saveRecsQuiet();return n}
const saveRecsQuiet=()=>{if(recs.length)saveRecs()};
function recSheet(id){const r=recs.find(x=>x.id==id),v=r||{type:'out',freq:'m',next:today(),amt:0,note:'',wal:'main'},debts=wl.filter(w=>w.kind==='debt'&&owe(w)>0);
 sheet(r?'Edit transaksi berulang':'Transaksi berulang baru',`<label>Jenis</label><select id="r-type">${opt('out','Pengeluaran',v.type)}${opt('in','Pemasukan',v.type)}${debts.length||v.type==='pay'?opt('pay','Cicilan utang',v.type):''}</select>
 <div id="r-cb"><label>Kategori</label><select id="r-cat"></select></div><div id="r-db"><label>Utang yang dicicil</label><select id="r-debt">${debts.map(d=>opt(d.id,d.name+' (sisa '+rp(owe(d))+')',v.debt)).join('')}</select></div>
 <label>Jumlah (Rp)</label>${moneyIn('r-amt',v.amt)}<label>Nama / catatan</label><input id="r-note" value="${esc(v.note||'')}" placeholder="mis. Gaji, Listrik, Netflix">
 <label>Dompet</label><select id="r-wal">${walOpts(v.wal)}</select><label>Seberapa sering</label><select id="r-freq">${Object.entries(FREQ).map(([k,t])=>opt(k,t,v.freq)).join('')}</select>
 <label>Tanggal berikutnya</label><input id="r-next" type="date" value="${v.next}"><label>Berakhir (opsional)</label><input id="r-end" type="date" value="${v.end||''}">
 <div class="sub" style="margin-top:8px">Dicatat otomatis saat aplikasi dibuka pada atau setelah tanggalnya. Jika tanggal berikutnya sudah lewat, periode yang terlewat ikut dicatat.</div>${okBtn()}`,()=>{
  const sync=()=>{const t=$('#r-type').value;$('#r-cb').style.display=t==='pay'?'none':'block';$('#r-db').style.display=t==='pay'?'block':'none';if(t!=='pay')$('#r-cat').innerHTML=Object.keys(CATS[t]).map(c=>opt(c,c,v.cat)).join('')};sync();$('#r-type').onchange=sync;
  $('#m4ok').onclick=()=>{const t=$('#r-type').value,a=num($('#r-amt')),next=$('#r-next').value;if(!(a>0))return fail('Isi jumlah.');if(!next)return fail('Isi tanggal berikutnya.');if(t==='pay'&&!$('#r-debt').value)return fail('Pilih utang.');
   const o={id:r?r.id:uid(),type:t,cat:t==='pay'?'Utang':$('#r-cat').value,debt:t==='pay'?+$('#r-debt').value:null,amt:a,note:$('#r-note').value.trim().slice(0,60),wal:$('#r-wal').value,freq:$('#r-freq').value,next,end:$('#r-end').value,day:r&&r.next===next?r.day:+next.slice(8),on:true};
   if(r)recs[recs.indexOf(r)]=o;else recs.push(o);saveRecs();const n=runRec();shut();render();toast(n?n+' transaksi langsung dicatat ✅':'Jadwal disimpan ✅')}})}
function recv_(){return head('Transaksi berulang 🔁','Gaji, tagihan, cicilan, dan langganan tercatat otomatis',`<button class="btn" data-act="recNew">+ Jadwal</button>`)+
 `<div class="card">${recs.length?recs.map(r=>{const d=r.type==='pay'&&wl.find(w=>w.id===r.debt),[i,c]=r.type==='pay'?['💳','#f0506e']:catInfo(r.type,r.cat);
  return `<div class="wi"><div class="item" style="border:0;padding:0"><div class="ico" style="background:${c}22">${i}</div><div class="m"><b>${esc(r.note||(d?'Cicilan '+d.name:r.cat))}</b><small>${FREQ[r.freq]} · ${r.on?'berikutnya '+tgl(r.next):'⏸ dijeda / selesai'}</small><small style="display:block">${walOf(r.wal).icon} ${esc(walOf(r.wal).name)}${r.end?' · sampai '+tgl(r.end):''}</small></div><div class="amt ${r.type==='in'?'in':'out'}">${rp(r.amt)}</div></div>
  <div class="pay"><button class="btn ghost" data-act="recToggle" data-id="${r.id}">${r.on?'⏸ Jeda':'▶ Aktifkan'}</button><button class="btn ghost" data-act="recEdit" data-id="${r.id}">✏️ Edit</button><button class="btn ghost" data-act="recDel" data-id="${r.id}">🗑 Hapus</button></div></div>`}).join(''):'<div class="empty">Belum ada jadwal. Tambahkan gaji atau tagihan bulananmu.</div>'}</div>`}

/* 4. target tabungan */
const goalSrc=g=>{const s=String(g.src||'m');if(s[0]==='a'){const x=wl.find(w=>w.id==s.slice(2)&&w.kind==='asset');if(x)return{x}}if(s[0]==='w'&&walList().some(w=>String(w.id)===s.slice(2)))return{w:s.slice(2)};return{}};
const goalNow=g=>{const s=goalSrc(g);return s.x?val(s.x):s.w?Math.max(0,walBal(s.w,today())):+g.saved||0};
/* proyeksi n bulan ke depan, setoran ikut tumbuh dengan bunga aset yang ditautkan */
function goalAt(g,n,monthly){const x=goalSrc(g).x,base=goalNow(g);if(!x||!x.rate)return base+monthly*n;
 const r=(+x.rate)/100,per=(365/12)/pdays(x);
 if(x.mode==='s'){const gm=x.amt*r*per;return base+gm*n+monthly*n+monthly*r*per*n*(n-1)/2}
 const i=Math.pow(1+r,per)-1;return base*Math.pow(1+i,n)+(i?monthly*(Math.pow(1+i,n)-1)/i:monthly*n)}
function goalMonths(g){if(goalNow(g)>=g.target)return 0;for(let n=1;n<=600;n++)if(goalAt(g,n,+g.monthly||0)>=g.target-.5)return n;return null}
function goalNeed(g){if(!g.deadline)return null;const n=Math.max(1,Math.round(dB(today(),g.deadline)/(365/12)));if(goalAt(g,n,0)>=g.target)return{n,m:0};let a=0,b=g.target;for(let i=0;i<50;i++){const c=(a+b)/2;if(goalAt(g,n,c)>=g.target)b=c;else a=c}return{n,m:Math.ceil(b/1000)*1000}}
function goalRow(g,full){const c=goalNow(g),p=Math.min(100,c/g.target*100),n=goalMonths(g),s=goalSrc(g),need=goalNeed(g);
 const est=n===0?'🎉 Target tercapai':n===null?'Isi rencana setoran bulanan untuk melihat estimasi':'Perkiraan tercapai '+bln(addMonths(today(),n,1).slice(0,7))+' ('+n+' bulan)';
 return `<div class="wi"><div class="item" style="border:0;padding:0"><div class="ico" style="background:#5b4bff22">🎯</div><div class="m"><b>${esc(g.name)}</b><small>${rp(c)} dari ${rp(g.target)} · ${Math.floor(p)}%</small></div></div><div class="bar"><i style="width:${p}%"></i></div>
 <div class="sub">${est}</div>${full?`<div class="sub">${s.x?'Tertaut aset: '+esc(s.x.name)+(s.x.rate?' (bunga ikut dihitung)':''):s.w?'Tertaut dompet: '+esc(walOf(s.w).name):'Dicatat manual (tidak mengubah kas)'} · setoran ${rp(g.monthly||0)}/bulan</div>
 ${need&&n!==0?`<div class="sub">Agar tercapai ${tgl(g.deadline)}: setor ± <b>${rp(need.m)}</b>/bulan${n===null||n>need.n?' <span class="out">(rencana sekarang belum cukup)</span>':' <span class="in">(on track)</span>'}</div>`:''}
 <div class="pay">${!s.x&&!s.w?`<button class="btn ghost" data-act="goalAdd" data-id="${g.id}">➕ Setor / tarik</button>`:''}<button class="btn ghost" data-act="goalEdit" data-id="${g.id}">✏️ Edit</button><button class="btn ghost" data-act="goalDel" data-id="${g.id}">🗑 Hapus</button></div>`:''}</div>`}
function goalv(){return head('Target tabungan 🎯','Dana darurat, liburan, dan impian lainnya',`<button class="btn" data-act="goalNew">+ Target</button>`)+`<div class="card">${goals.length?goals.map(g=>goalRow(g,1)).join(''):'<div class="empty">Belum ada target. Contoh: Dana darurat Rp 20 juta.</div>'}</div>`}
function goalSheet(id){const g=goals.find(x=>x.id==id),v=g||{name:'',target:0,monthly:0,saved:0,src:'m',deadline:''};
 sheet(g?'Edit target':'Target baru',`<label>Nama target</label><input id="g-name" value="${esc(v.name)}" placeholder="mis. Dana darurat"><label>Jumlah target (Rp)</label>${moneyIn('g-target',v.target,'20.000.000')}
 <label>Sumber dana</label><select id="g-src">${opt('m','✍️ Catat manual',v.src)}${wl.filter(x=>x.kind==='asset'&&x.amt>0).map(x=>opt('a:'+x.id,'🏦 Aset: '+x.name,v.src)).join('')}${walList().map(w=>opt('w:'+w.id,w.icon+' Dompet: '+w.name,v.src)).join('')}</select>
 <div id="g-sb"><label>Sudah terkumpul (Rp)</label>${moneyIn('g-saved',v.saved)}</div><label>Rencana setoran per bulan (Rp)</label>${moneyIn('g-monthly',v.monthly)}<label>Ingin tercapai pada (opsional)</label><input id="g-dl" type="date" value="${v.deadline||''}">${okBtn()}`,()=>{
  const s=()=>$('#g-sb').style.display=$('#g-src').value==='m'?'block':'none';s();$('#g-src').onchange=s;
  $('#m4ok').onclick=()=>{const name=$('#g-name').value.trim(),t=num($('#g-target'));if(!name)return fail('Isi nama target.');if(!(t>0))return fail('Isi jumlah target.');
   const o={id:g?g.id:uid(),name:name.slice(0,40),target:t,src:$('#g-src').value,saved:num($('#g-saved')),monthly:num($('#g-monthly')),deadline:$('#g-dl').value};if(g)goals[goals.indexOf(g)]=o;else goals.push(o);saveGoals();shut();render()}})}
function goalAddSheet(id){const g=goals.find(x=>x.id==id);if(!g)return;sheet('Setor / tarik: '+g.name,`<label>Tindakan</label><select id="ga-t">${opt(1,'➕ Setor')}${opt(-1,'➖ Tarik')}</select><label>Jumlah (Rp)</label>${moneyIn('ga-a',g.monthly)}${okBtn()}`,()=>$('#m4ok').onclick=()=>{const a=num($('#ga-a'));if(!(a>0))return fail('Isi jumlah.');g.saved=Math.max(0,(+g.saved||0)+a*$('#ga-t').value);saveGoals();shut();render()})}

/* 5. dompet */
function walv(){const l=walList();return head('Dompet & rekening 👛','Tunai, bank, dan e-wallet terpisah',`<button class="btn" data-act="walNew">+ Dompet</button>`)+
 `<div class="card"><div class="sub">Total kas</div><div class="big2 ${cash()<0?'out':''}">${rp(cash())}</div>${l.length>1?'<button class="btn" data-act="tf" style="width:100%">🔄 Transfer antar dompet</button>':'<div class="sub">Tambahkan dompet kedua untuk mulai transfer.</div>'}</div>
 <div class="card" style="margin-top:14px">${l.map(w=>{const b=walBal(w.id);return `<div class="item"><div class="ico" style="background:#5b4bff22">${esc(w.icon)}</div><div class="m"><b>${esc(w.name)}</b><small>Saldo awal ${rp(w.open||0)}</small></div><div class="amt ${b<0?'out':''}">${rp(b)}</div><button class="x" data-act="walEdit" data-id="${w.id}" aria-label="Edit">✏️</button></div>`}).join('')}</div>`}
function walCard(){const l=walList();return `<div class="card"><h2>Dompet</h2>${l.map(w=>`<div class="item"><div class="ico" style="background:#5b4bff22">${esc(w.icon)}</div><div class="m"><b>${esc(w.name)}</b></div><div class="amt ${walBal(w.id)<0?'out':''}">${rp(walBal(w.id))}</div></div>`).join('')}<div class="pay"><button class="btn ghost" data-go="wal">Kelola dompet</button></div></div>`}
function walSheet(id){const w=id!=null?walOf(id):null;
 sheet(w?'Edit dompet':'Dompet baru',`<label>Nama</label><input id="w-name" value="${w?esc(w.name):''}" placeholder="mis. BCA, GoPay"><label>Ikon</label><select id="w-ic">${['💵','🏦','📱','💳','👛','🐖'].map(i=>opt(i,i,w?w.icon:'🏦')).join('')}</select><label>Saldo awal (Rp)</label>${moneyIn('w-open',w?w.open:0)}${okBtn()}
 ${w&&w.id!=='main'?'<button class="btn ghost" id="w-rm" style="width:100%;margin-top:8px;color:var(--out)">🗑 Hapus dompet</button>':''}`,()=>{
  $('#m4ok').onclick=()=>{const name=$('#w-name').value.trim().slice(0,24);if(!name)return fail('Isi nama dompet.');const o={id:w?w.id:uid(),name,icon:$('#w-ic').value,open:num($('#w-open'))};
   if(o.id==='main'){openBal=o.open;saveOpen();o.open=0}const i=wals.findIndex(a=>String(a.id)===String(o.id));if(i>=0)wals[i]=o;else wals.push(o);saveWals();shut();render()};
  const rm=$('#w-rm');if(rm)rm.onclick=()=>{if(!twice(rm,'Transaksinya pindah ke dompet utama. Ketuk lagi'))return;const k=String(w.id),mv=v=>String(v)===k?'main':v;
   openBal+=+w.open||0;tx.forEach(t=>{if(t.wal!=null)t.wal=mv(t.wal);if(t.type==='tf'){t.from=mv(t.from);t.to=mv(t.to)}});tx=tx.filter(t=>!(t.type==='tf'&&walId(t.from)===walId(t.to)));recs.forEach(r=>r.wal=mv(r.wal));
   wals=wals.filter(a=>String(a.id)!==k);saveOpen();save();saveRecs();saveWals();shut();render()}})}
function tfSheet(){const l=walList();sheet('Transfer antar dompet',`<label>Dari</label><select id="t-from">${walOpts(l[0].id)}</select><label>Ke</label><select id="t-to">${walOpts(l[1].id)}</select><label>Jumlah (Rp)</label>${moneyIn('t-amt',0)}<label>Biaya admin (opsional)</label>${moneyIn('t-fee',0)}<label>Catatan</label><input id="t-note" placeholder="mis. tarik tunai"><label>Tanggal</label><input id="t-date" type="date" value="${today()}">${okBtn('Transfer')}`,()=>$('#m4ok').onclick=()=>{
 const f=$('#t-from').value,t=$('#t-to').value,a=num($('#t-amt')),fee=num($('#t-fee')),date=$('#t-date').value||today();if(f===t)return fail('Dompet asal dan tujuan harus berbeda.');if(!(a>0))return fail('Isi jumlah.');if(a+fee>walBal(f))return fail('Saldo '+walOf(f).name+' tidak cukup ('+rp(walBal(f))+').');
 tx.push({id:uid(),type:'tf',cat:'Transfer',amt:a,from:f,to:t,date,note:$('#t-note').value.trim()||'Transfer '+walOf(f).name+' → '+walOf(t).name});
 if(fee)tx.push({id:uid(),type:'out',cat:'Lainnya',amt:fee,wal:f,date,note:'Biaya admin transfer'});save();shut();render();toast('Transfer dicatat ✅')})}

/* 6. simulasi pelunasan utang */
const monthlyInt=d=>rem(d)*dr(d)*365/12;
const minOf=d=>d.min!=null?+d.min:Math.ceil(Math.max(owe(d)/12,monthlyInt(d)*1.5)/10000)*10000;
function simulate(list,extra,order){const D=list.map(d=>({n:d.name,p:rem(d),i:acc(d),m:dr(d)*365/12,min:minOf(d),r:dr(d),done:0}));
 const budget=D.reduce((a,d)=>a+d.min,0)+extra;let int=0,paid=0,seq=[];
 for(let mo=1;mo<=600;mo++){D.forEach(d=>{if(!d.done){const x=d.p*d.m;d.i+=x}});
  let cash=budget;const live=D.filter(d=>!d.done);
  const pay=(d,a)=>{a=Math.min(a,d.p+d.i,cash);const pi=Math.min(a,d.i);d.i-=pi;d.p-=a-pi;cash-=a;paid+=a;int+=pi};
  live.forEach(d=>pay(d,d.min));
  [...live].sort(order==='ava'?(a,b)=>b.r-a.r||a.p-b.p:(a,b)=>(a.p+a.i)-(b.p+b.i)||b.r-a.r).forEach(d=>{if(cash>0)pay(d,cash)});
  live.forEach(d=>{if(d.p+d.i<1){d.done=mo;seq.push([d.n,mo])}});
  if(D.every(d=>d.done))return{ok:true,mo,int,paid,seq}}
 return{ok:false,int,paid,seq}}
function simv(){const l=wl.filter(x=>x.kind==='debt'&&owe(x)>0),h=head('Simulasi pelunasan 🧮','Berapa lama lunas, dan strategi mana yang lebih hemat');
 if(!l.length)return h+'<div class="card"><div class="empty">Tidak ada utang berjalan. 🎉<br>Catat utang di halaman Harta untuk memakai simulasi.</div></div>';
 return h+`<div class="card"><h2>Cicilan bulanan tiap utang</h2>${l.map(d=>`<div class="env"><div class="m"><b>${esc(d.name)}</b><small>Sisa ${rp(owe(d))} · ${d.rate?rateTxt(d.rate)+'% per '+perTxt(d.per):'tanpa bunga'}</small></div><input class="money" data-min="${d.id}" inputmode="numeric" value="${fmt(minOf(d))}"></div>`).join('')}
 <label>Tambahan di atas cicilan, per bulan (Rp)</label>${moneyIn('sim-x',sim.extra,'mis. 500.000')}<button class="btn" id="sim-go" style="width:100%;margin-top:12px">Hitung</button></div><div id="sim-out">${simOut(l)}</div>`}
function simOut(l){const base=simulate(l,0,'ava'),a=simulate(l,sim.extra,'ava'),s=simulate(l,sim.extra,'snow');
 const box=(t,sub,r)=>`<div class="card" style="margin-top:14px"><h2>${t}</h2><div class="sub" style="margin-top:-8px">${sub}</div>${r.ok?`<div class="tri"><div><small>Lunas dalam</small><b>${r.mo} bulan</b></div><div><small>Selesai</small><b>${bln(addMonths(today(),r.mo,1).slice(0,7),{month:'short',year:'numeric'})}</b></div><div><small>Total bunga</small><b class="out">${rp(r.int)}</b></div><div><small>Total dibayar</small><b>${rp(r.paid)}</b></div></div><div class="sub" style="margin-top:10px">Urutan lunas: ${r.seq.map(([n,m])=>esc(n)+' (bulan ke-'+m+')').join(' → ')}</div>`:'<div class="due">Tidak akan lunas dalam 50 tahun: cicilan terlalu kecil dibanding bunganya. Naikkan cicilan.</div>'}</div>`;
 let v='';if(a.ok&&s.ok){const d=s.int-a.int;v=d>1000?'Melunasi <b>bunga tertinggi dulu</b> lebih hemat '+rp(d)+'.':d<-1000?'Melunasi <b>utang terkecil dulu</b> lebih hemat '+rp(-d)+'.':'Kedua strategi hampir sama biayanya.';if(sim.extra&&base.ok)v+=' Tambahan '+rp(sim.extra)+'/bulan mempercepat '+(base.mo-a.mo)+' bulan dan menghemat bunga '+rp(Math.max(0,base.int-a.int))+'.'}
 return (v?`<div class="card" style="margin-top:14px">💡 ${v}</div>`:'')+box('Tanpa tambahan','Hanya cicilan di atas',base)+box('Bunga tertinggi dulu','Cicilan + tambahan; sisa dana difokuskan ke bunga terbesar',a)+box('Utang terkecil dulu','Cicilan + tambahan; sisa dana difokuskan ke saldo terkecil',s)+'<div class="sub" style="margin-top:10px">Perkiraan dengan bunga dihitung dari sisa pokok per bulan. Cicilan yang sudah lunas dialihkan ke utang berikutnya. Biaya denda atau penalti tidak dihitung.</div>'}
function bindSim(){const go_=$('#sim-go');if(!go_)return;go_.onclick=()=>{document.querySelectorAll('[data-min]').forEach(i=>{const d=wl.find(w=>w.id==i.dataset.min);if(d)d.min=num(i)});saveWl();sim.extra=num($('#sim-x'));$('#sim-out').innerHTML=simOut(wl.filter(x=>x.kind==='debt'&&owe(x)>0));toast('Simulasi diperbarui')}}

/* 7. grafik kekayaan bersih: direkonstruksi dari riwayat catatan */
function histAt(d){if(d>=today())return{cash:cash(),asset:wsum('asset'),recv:wsum('recv'),debt:wsum('debt'),net:net()};
 const r={cash:openAll()+tx.filter(t=>t.date<=d).reduce((a,t)=>a+(t.type==='in'?t.amt:t.type==='out'?-t.amt:0),0),asset:0,recv:0,debt:0};
 wl.forEach(x=>{const ev=tx.filter(t=>t.w===x.id).sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id),n=ev.find(t=>/_new$/.test(t.k)),start=n?n.date:x.ad;if(!start||d<start)return;
  const past=ev.filter(t=>t.date<=d&&t!==n);
  if(x.kind==='asset'){let base=n?n.amt:x.amt,bd=start;past.forEach(e=>{if(e.k==='asset_upd'){base=e.amt;bd=e.date}else if(e.k==='asset_sell')base*=1-(e.f||0)});r.asset+=x.rate?avalDays({...x,amt:base},Math.max(0,dB(bd,d))):base}
  else{let p=n?n.amt:x.amt,i=0,ad=start;past.filter(e=>/_pay$/.test(e.k)).forEach(e=>{i+=p*dr(x)*Math.max(0,dB(ad,e.date));ad=e.date;const pi=e.pi||0;p=Math.max(0,p-(e.amt-pi));i=Math.max(0,i-pi)});i+=p*dr(x)*Math.max(0,dB(ad,d));r[x.kind]+=p>0?p+i:0}});
 r.net=r.cash+r.asset+r.recv-r.debt;return r}
function nwSeries(n){const now=today(),first=[...tx.map(t=>t.date)].sort()[0]||now,out=[];for(let i=n-1;i>=0;i--){const m=addMonths(now,-i,1).slice(0,7);if(m<first.slice(0,7))continue;const end=i?addDays(addMonths(m+'-01',1,1),-1):now;out.push({m,...histAt(end)})}return out}
const short=v=>{if(hid)return '•••';const a=Math.abs(v),s=v<0?'−':'';return s+(a>=1e9?(a/1e9).toFixed(1).replace('.',',')+' M':a>=1e6?(a/1e6).toFixed(1).replace('.',',')+' jt':a>=1e3?Math.round(a/1e3)+' rb':Math.round(a))};
function nwSvg(S){if(S.length<2)return '<div class="empty">Grafik muncul setelah ada catatan minimal 2 bulan.</div>';
 const W=340,H=170,L=52,R=10,T=12,B=24,v=S.map(s=>s.net);let lo=Math.min(...v),hi=Math.max(...v);if(hi===lo){hi+=1;lo-=1}const pad=(hi-lo)*.1;hi+=pad;lo-=pad;
 const X=i=>L+i*(W-L-R)/(S.length-1),Y=n=>T+(hi-n)/(hi-lo)*(H-T-B),pts=S.map((s,i)=>X(i).toFixed(1)+','+Y(s.net).toFixed(1)).join(' '),step=Math.ceil(S.length/6);
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Grafik kekayaan bersih">${[0,.5,1].map(f=>{const n=lo+pad+(hi-lo-2*pad)*f;return `<line x1="${L}" x2="${W-R}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(n)+3}" text-anchor="end" font-size="9" fill="var(--mut)">${short(n)}</text>`}).join('')}
 ${lo<0&&hi>0?`<line x1="${L}" x2="${W-R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--out)" stroke-dasharray="3 3"/>`:''}
 <polygon points="${L},${H-B} ${pts} ${W-R},${H-B}" fill="var(--pri)" opacity=".1"/><polyline points="${pts}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/>
 ${S.map((s,i)=>`<circle cx="${X(i)}" cy="${Y(s.net)}" r="3.5" fill="var(--pri)"><title>${bln(s.m)}: ${rp(s.net)}</title></circle><circle cx="${X(i)}" cy="${Y(s.net)}" r="11" fill="transparent" data-act="pt" data-id="${bln(s.m)}: ${rp(s.net)}" style="cursor:pointer"/>${(S.length-1-i)%step===0?`<text x="${X(i)}" y="${H-8}" text-anchor="${i===S.length-1?'end':'middle'}" font-size="9" fill="var(--mut)">${bln(s.m,{month:'short'})}</text>`:''}`).join('')}</svg>`}
function nwCard(){const S=nwSeries(6),d=S.length>1?S[S.length-1].net-S[S.length-2].net:null;return `<div class="card span2"><h2>Kekayaan bersih dari waktu ke waktu</h2>${nwSvg(S)}${d===null?'':`<div class="sub">Dibanding akhir bulan lalu: <b class="${d<0?'out':'in'}">${sgn(d)}</b></div>`}<div class="pay"><button class="btn ghost" data-go="nw">Lihat rincian</button></div></div>`}
function nwv(){const S=nwSeries(nwN);return head('Grafik kekayaan 📈','Apakah hartamu naik atau turun tiap bulan')+`<div class="chips">${[6,12,24].map(n=>`<button class="chip ${nwN===n?'on':''}" data-act="nwN" data-id="${n}">${n} bulan</button>`).join('')}</div><div class="card">${nwSvg(S)}</div>
 <div class="card" style="margin-top:14px">${[...S].reverse().map((s,i,a)=>{const p=a[i+1],d=p?s.net-p.net:null;return `<div class="item"><div class="m"><b>${bln(s.m)}</b><small>Kas ${rp(s.cash)} · Aset ${rp(s.asset)} · Piutang ${rp(s.recv)} · Utang ${rp(s.debt)}</small></div><div style="text-align:right"><div class="amt">${rp(s.net)}</div>${d===null?'':`<small class="${d<0?'out':'in'}">${d<0?'▼':'▲'} ${rp(Math.abs(d))}</small>`}</div></div>`}).join('')}</div>
 <div class="sub" style="margin-top:10px">Bulan lalu direkonstruksi dari tanggal catatanmu. Saldo awal dianggap sudah ada sejak awal, dan bunga memakai tarif yang berlaku sekarang.</div>`}

/* 8. pencarian & filter */
function filtered(){const q=flt.q.trim().toLowerCase(),qn=q.replace(/[.\s]/g,'');
 return tx.filter(x=>(filter==='all'||(filter==='w'?x.k:filter==='tf'?x.type==='tf':(x.type===filter&&!x.k)))&&(!flt.from||x.date>=flt.from)&&(!flt.to||x.date<=flt.to)&&(!flt.cat||x.cat===flt.cat)&&(!flt.wal||(x.type==='tf'?walId(x.from)===flt.wal||walId(x.to)===flt.wal:x.type!=='nc'&&walId(x.wal)===flt.wal))&&(!q||((x.note||'')+' '+x.cat).toLowerCase().includes(q)||(/^\d+$/.test(qn)&&String(Math.round(x.amt)).includes(qn)))).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id)}
let shown=100;
function listHtml(){const l=filtered(),R=l.filter(x=>!x.k);return `<div class="sub" style="margin-bottom:8px">${l.length} transaksi · masuk <b class="in">${rp(sum(R,'in'))}</b> · keluar <b class="out">${rp(sum(R,'out'))}</b></div><div class="card">${l.length?l.slice(0,shown).map(x=>item(x,1)).join(''):'<div class="empty">Tidak ada transaksi yang cocok</div>'}</div>${l.length>shown?'<div class="actions"><button class="btn ghost" data-act="more">Tampilkan lebih banyak</button></div>':''}`}
function trxv(){const cats=[...new Set([...Object.keys(CATS.out),...Object.keys(CATS.in),...tx.map(x=>x.cat)])],adv=flt.from||flt.to||flt.cat||flt.wal;
 return `<div class="top"><h1>Transaksi</h1><button class="btn ghost mini" data-go="bk">💾 Backup & file</button></div>
 <input id="s-q" placeholder="🔍 Cari catatan, kategori, atau jumlah…" value="${esc(flt.q)}">
 <details ${adv?'open':''} style="margin:10px 0"><summary class="sub" style="cursor:pointer;font-weight:700">Filter tanggal, kategori, dompet</summary><div class="two"><div><label>Dari</label><input type="date" data-flt="from" value="${flt.from}"></div><div><label>Sampai</label><input type="date" data-flt="to" value="${flt.to}"></div><div><label>Kategori</label><select data-flt="cat">${opt('','Semua',flt.cat)}${cats.map(c=>opt(c,c,flt.cat)).join('')}</select></div><div><label>Dompet</label><select data-flt="wal">${opt('','Semua',flt.wal)}${walList().map(w=>opt(w.id,w.name,flt.wal)).join('')}</select></div></div><button class="btn ghost mini" data-act="fltReset" style="margin-top:10px">Hapus filter</button></details>
 <div class="chips">${[['all','Semua'],['in','Pemasukan'],['out','Pengeluaran'],['tf','Transfer'],['w','Utang/Piutang/Aset']].map(([k,t])=>`<button class="chip ${filter===k?'on':''}" data-f="${k}">${t}</button>`).join('')}</div><div id="t-list">${listHtml()}</div>`}
function bindFlt(){const q=$('#s-q');if(q)q.oninput=()=>{flt.q=q.value;shown=100;$('#t-list').innerHTML=listHtml()};
 document.querySelectorAll('[data-flt]').forEach(e=>e.onchange=()=>{flt[e.dataset.flt]=e.value;shown=100;$('#t-list').innerHTML=listHtml()})}

/* 9. laporan bulanan PDF */
function repData(m){const pm=addMonths(m+'-01',-1,1).slice(0,7),pick=k=>tx.filter(x=>ym(x.date)===k),A=pick(m),B=pick(pm),R=A.filter(x=>!x.k),P=B.filter(x=>!x.k);
 const by=l=>l.filter(x=>x.type==='out').reduce((o,x)=>(o[x.cat]=(o[x.cat]||0)+x.amt,o),Object.create(null)),c=by(R),p=by(P);
 const end=k=>{const e=addDays(addMonths(k+'-01',1,1),-1);return e>today()?today():e};
 return{m,pm,mi:sum(R,'in'),mo:sum(R,'out'),pi:sum(P,'in'),po:sum(P,'out'),cats:[...new Set([...Object.keys(c),...Object.keys(p)])].map(k=>[k,c[k]||0,p[k]||0]).sort((a,b)=>b[1]-a[1]),
  top:R.filter(x=>x.type==='out').sort((a,b)=>b.amt-a.amt).slice(0,10),gain:A.filter(x=>x.k==='asset_sell').reduce((a,x)=>a+(x.g||0),0),
  w:['debt_pay','recv_pay','asset_sell','debt_new','recv_new','asset_new'].map(k=>[k,A.filter(x=>x.k===k&&x.type!=='nc').reduce((a,x)=>a+x.amt,0)]),
  now:histAt(end(m)),prev:histAt(end(pm)),wals:walList().map(w=>[w.name,walBal(w.id,end(m))]),n:A.length}}
const pct=(a,b)=>b?(a>=b?'▲ ':'▼ ')+Math.abs(Math.round((a-b)/b*100))+'%':a?'baru':'–';
const WL_LBL={debt_pay:'Bayar utang',recv_pay:'Terima piutang',asset_sell:'Jual/tarik aset',debt_new:'Pinjaman diterima',recv_new:'Dipinjamkan',asset_new:'Beli aset'};
function repv(){repM=repM||today().slice(0,7);const d=repData(repM);
 const cmp=(t,a,b,good)=>`<div class="item"><div class="m"><b>${t}</b><small>${bln(d.pm,{month:'short'})}: ${rp(b)}</small></div><div style="text-align:right"><div class="amt">${rp(a)}</div><small class="${a===b?'':(a>b)===good?'in':'out'}">${pct(a,b)}</small></div></div>`;
 return head('Laporan bulanan 📄','Ringkasan dengan perbandingan bulan sebelumnya')+`<input type="month" id="rep-m" value="${repM}" max="${today().slice(0,7)}">
 <div class="card" style="margin-top:12px"><h2>${bln(repM)}</h2>${cmp('Pemasukan',d.mi,d.pi,true)}${cmp('Pengeluaran',d.mo,d.po,false)}<div class="item"><div class="m"><b>Selisih</b></div><div class="amt ${d.mi<d.mo?'out':'in'}">${sgn(d.mi-d.mo)}</div></div><div class="item"><div class="m"><b>Kekayaan bersih akhir bulan</b><small>Sebelumnya ${rp(d.prev.net)}</small></div><div class="amt">${rp(d.now.net)}</div></div>${d.gain?`<div class="item"><div class="m"><b>Untung/rugi jual aset</b></div><div class="amt ${d.gain<0?'out':'in'}">${sgn(d.gain)}</div></div>`:''}</div>
 <div class="card" style="margin-top:14px"><h2>Pengeluaran per kategori</h2>${d.cats.length?d.cats.map(([k,a,b])=>cmp(esc(k),a,b,false)).join(''):'<div class="empty">Tidak ada pengeluaran</div>'}</div>
 <div class="actions"><button class="btn" id="rep-dl">⬇ Unduh laporan PDF</button></div>`}
function drawReport(d){const W=595,H=842,M=44,pages=[];let g,y;
 const page=()=>{const c=document.createElement('canvas');c.width=W*2;c.height=H*2;g=c.getContext('2d');g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,W,H);pages.push(c);y=M};
 const txt=(s,x,yy,o={})=>{g.font=(o.w||400)+' '+(o.s||11)+'px system-ui,sans-serif';g.fillStyle=o.c||'#161b2e';g.textAlign=o.a||'left';s=String(s);if(o.max)while(s.length>3&&g.measureText(s).width>o.max)s=s.slice(0,-2)+'…';g.fillText(s,x,yy)};
 const need=h=>{if(y+h>H-M)page()};
 const title=t=>{need(60);y+=16;txt(t,M,y,{w:800,s:13,c:'#5b4bff'});y+=8;g.fillStyle='#e6e9f3';g.fillRect(M,y,W-2*M,1);y+=16};
 const row=(cols,o={})=>{need(18);const xs=[M,360,455,W-M];cols.forEach((s,i)=>txt(s,xs[i],y,{...o,a:i?'right':'left',max:i?90:220}));y+=18};
 const R=rpr,sg=n=>(n<0?'−':'+')+R(Math.abs(n)),head2={w:700,s:10,c:'#6b7390'};
 page();g.fillStyle='#5b4bff';g.fillRect(0,0,W,92);txt('DuitKu · Laporan Bulanan',M,42,{w:800,s:21,c:'#fff'});txt(bln(d.m)+' · '+(U||'')+' · dibuat '+tgl(today())+(d.m===today().slice(0,7)?' (bulan masih berjalan)':''),M,66,{c:'#fff',s:11});y=104;
 const mp=bln(d.pm,{month:'short',year:'2-digit'}),mc=bln(d.m,{month:'short',year:'2-digit'});
 title('Ringkasan');row(['',mc,mp,'Perubahan'],head2);
 [['Pemasukan',d.mi,d.pi],['Pengeluaran',d.mo,d.po],['Selisih',d.mi-d.mo,d.pi-d.po],['Saldo kas akhir',d.now.cash,d.prev.cash],['Aset',d.now.asset,d.prev.asset],['Piutang',d.now.recv,d.prev.recv],['Utang',d.now.debt,d.prev.debt],['Kekayaan bersih',d.now.net,d.prev.net]].forEach(([t,a,b])=>row([t,R(a),R(b),sg(a-b)]));
 row(['Tingkat tabungan',d.mi?Math.round((d.mi-d.mo)/d.mi*100)+'%':'–',d.pi?Math.round((d.pi-d.po)/d.pi*100)+'%':'–','']);
 title('Pengeluaran per kategori');row(['Kategori',mc,mp,'Perubahan'],head2);if(!d.cats.length)row(['Tidak ada pengeluaran']);
 d.cats.forEach(([k,a,b])=>{row([k,R(a),R(b),pct(a,b)]);need(10);g.fillStyle=catInfo('out',k)[1];g.fillRect(M,y-12,Math.max(1,(d.mo?a/d.mo:0)*220),3);y+=4});
 const al=Object.keys(CATS.out).filter(k=>bud.alloc[k]>0);if(al.length&&d.m===today().slice(0,7)){title('Anggaran bulan ini');row(['Pos','Batas','Terpakai','Sisa'],head2);al.forEach(k=>{const s=spentBy(k,d.m);row([k,R(bud.alloc[k]),R(s),sg(bud.alloc[k]-s)])})}
 title('10 pengeluaran terbesar');if(!d.top.length)row(['Tidak ada pengeluaran']);d.top.forEach(x=>row([x.note||x.cat,tgl(x.date),x.cat,R(x.amt)]));
 title('Utang, piutang, dan aset bulan ini');d.w.forEach(([k,v])=>row([WL_LBL[k],'','',R(v)]));row(['Untung / rugi jual aset','','',sg(d.gain)]);
 title('Saldo dompet akhir periode');d.wals.forEach(([n,v])=>row([n,'','',R(v)]));
 pages.forEach((c,i)=>{g=c.getContext('2d');txt('Halaman '+(i+1)+' / '+pages.length,W-M,H-20,{a:'right',s:9,c:'#6b7390'})});return pages}
function makePdf(canvases){const enc=new TextEncoder(),parts=[],off=[];let len=0;
 const add=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length};
 const obj=(n,body,stream)=>{off[n]=len;add(n+' 0 obj\n'+body);if(stream){add('\nstream\n');add(stream);add('\nendstream')}add('\nendobj\n')};
 add('%PDF-1.4\n');const N=canvases.length;
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+N+' /Kids ['+canvases.map((c,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 canvases.forEach((c,i)=>{const p=3+i*3,jpg=Uint8Array.from(atob(c.toDataURL('image/jpeg',.92).split(',')[1]),ch=>ch.charCodeAt(0)),cmd='q 595 0 0 842 0 0 cm /I Do Q';
  obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I '+(p+2)+' 0 R >> >> /Contents '+(p+1)+' 0 R >>');
  obj(p+1,'<< /Length '+cmd.length+' >>',enc.encode(cmd));
  obj(p+2,'<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>',jpg)});
 const x=len,total=3+N*3;add('xref\n0 '+total+'\n0000000000 65535 f \n');for(let n=1;n<total;n++)add(String(off[n]).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
function bindRep(){const m=$('#rep-m');if(!m)return;m.onchange=()=>{if(m.value){repM=m.value;render()}};$('#rep-dl').onclick=()=>saveFile('duitku-laporan-'+repM+'.pdf',makePdf(drawReport(repData(repM))))}

/* 10. kategori buatan sendiri */
const COLORS=['#ff8a4c','#3aa0ff','#b25cff','#f5c431','#ff5c9a','#17c3a0','#7d8bff','#2bc4d6','#e5604d','#6abf4b'];
const ICONS=['🏠','👶','🎓','🐱','☕','✈️','🎁','📱','👕','💄','🏋️','📚','🕌','🤲','🛠️','🌱','💼','💻','🏪','⭐'];
const catNameOk=n=>/^[\p{L}\p{N}][\p{L}\p{N} .\-]{0,19}$/u.test(n)&&!(n in {})&&!['utang','piutang','aset','transfer'].includes(n.toLowerCase());
function applyCats(){['out','in'].forEach(t=>{const b=BASECATS[t],o={};Object.keys(b).filter(k=>k!=='Lainnya').forEach(k=>o[k]=b[k]);
 Object.entries(ccat[t]||{}).forEach(([k,v])=>{if(catNameOk(k)&&!b[k]&&Array.isArray(v))o[k]=[ICONS.includes(v[0])?v[0]:'⭐',/^#[0-9a-f]{6}$/i.test(v[1])?v[1]:'#7d8bff']});o.Lainnya=b.Lainnya;CATS[t]=o})}
function catv(){const sec=(t,title)=>`<div class="card" style="margin-top:14px"><h2>${title}</h2>${Object.entries(CATS[t]).map(([k,[i,c]])=>`<div class="item"><div class="ico" style="background:${c}22">${i}</div><div class="m"><b>${esc(k)}</b><small>${ccat[t][k]?'Buatanmu':'Bawaan'}</small></div>${ccat[t][k]?`<button class="x" data-act="catEdit" data-id="${t}:${esc(k)}" aria-label="Edit">✏️</button>`:''}</div>`).join('')}</div>`;
 return head('Kategori 🏷️','Buat kategori sendiri beserta ikonnya',`<button class="btn" data-act="catNew">+ Kategori</button>`)+sec('out','Pengeluaran')+sec('in','Pemasukan')}
function renameCat(t,from,to){tx.forEach(x=>{if(x.type===t&&!x.k&&x.cat===from)x.cat=to});recs.forEach(r=>{if(r.type===t&&r.cat===from)r.cat=to});if(t==='out'&&from in bud.alloc){if(to!=='Lainnya')bud.alloc[to]=bud.alloc[from];delete bud.alloc[from]}save();saveBud();saveRecs()}
function catSheet(key){const [t0,old]=key?key.split(':'):['out',''],v=old?ccat[t0][old]:['🏠',COLORS[0]];
 sheet(old?'Edit kategori':'Kategori baru',`<label>Jenis</label><select id="c-t" ${old?'disabled':''}>${opt('out','Pengeluaran',t0)}${opt('in','Pemasukan',t0)}</select><label>Nama</label><input id="c-n" maxlength="20" value="${esc(old)}" placeholder="mis. Kos, Anak"><label>Ikon</label><div class="pick">${ICONS.map(i=>`<button type="button" data-ic="${i}" class="${i===v[0]?'on':''}">${i}</button>`).join('')}</div><label>Warna</label><div class="pick">${COLORS.map(c=>`<button type="button" data-co="${c}" aria-label="Warna ${c}" class="${c===v[1]?'on':''}" style="background:${c}"></button>`).join('')}</div>${okBtn()}${old?'<button class="btn ghost" id="c-rm" style="width:100%;margin-top:8px;color:var(--out)">🗑 Hapus kategori</button>':''}`,()=>{
  let ic=v[0],co=v[1];const pick=(a,f)=>document.querySelectorAll('['+a+']').forEach(b=>b.onclick=()=>{document.querySelectorAll('['+a+']').forEach(o=>o.classList.toggle('on',o===b));f(b.getAttribute(a))});pick('data-ic',x=>ic=x);pick('data-co',x=>co=x);
  $('#m4ok').onclick=()=>{const t=$('#c-t').value,n=$('#c-n').value.trim();if(!catNameOk(n))return fail('Nama 1–20 huruf/angka, dan bukan Utang, Piutang, Aset, atau Transfer.');
   if(Object.keys(CATS[t]).some(k=>k!==old&&k.toLowerCase()===n.toLowerCase()))return fail('Nama kategori sudah ada.');
   if(old&&old!==n){delete ccat[t][old];ccat[t][n]=[ic,co];applyCats();renameCat(t,old,n)}else ccat[t][n]=[ic,co];saveCats();applyCats();shut();render()};
  const rm=$('#c-rm');if(rm)rm.onclick=()=>{if(!twice(rm,'Transaksinya pindah ke Lainnya. Ketuk lagi'))return;delete ccat[t0][old];applyCats();renameCat(t0,old,'Lainnya');saveCats();shut();render()}})}

/* 11. backup */
const allData=()=>({app:'duitku',v:2,at:today(),tx,bud,wl,open:openBal,wal:wals,rec:recs,goal:goals,cat:ccat,zk});
const noImg=d=>({...d,tx:d.tx.map(({img,...r})=>r)});
function snapshot(force){if(!U||!(tx.length||wl.length))return;let s=rd('snap',[]);if(!force&&s[0]&&s[0].d===today())return;s.unshift({d:today(),t:Date.now(),data:JSON.parse(JSON.stringify(noImg(allData())))});s=s.slice(0,3);
 while(s.length){try{localStorage.setItem(sk('snap'),JSON.stringify(s));return}catch(e){s.pop()}}}
function restore(j){const imgs=new Map(tx.filter(x=>x.img).map(x=>[x.id,x.img])),arr=v=>Array.isArray(v)?v.filter(o=>o&&typeof o==='object'):[],idOk=v=>v==='main'||Number.isFinite(v);
 tx=arr(j.tx).filter(x=>Number.isFinite(x.id)&&+x.amt>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&['in','out','nc','tf'].includes(x.type)).map(x=>{const o={...x,amt:+x.amt,cat:String(x.cat||'Lainnya'),note:String(x.note||'')};if(!o.img&&imgs.has(o.id))o.img=imgs.get(o.id);return o});
 wl=arr(j.wl).filter(x=>Number.isFinite(x.id)&&KIND[x.kind]).map(x=>({...x,name:String(x.name||'')}));
 bud=Object.assign({total:0,alloc:{}},j.bud);openBal=+j.open||0;wals=arr(j.wal).filter(w=>idOk(w.id)).map(w=>({...w,name:String(w.name||'Dompet'),icon:String(w.icon||'🏦').slice(0,4)}));
 recs=arr(j.rec).filter(r=>Number.isFinite(r.id)&&FREQ[r.freq]);goals=arr(j.goal).filter(g=>Number.isFinite(g.id)&&+g.target>0);ccat=Object.assign({out:{},in:{}},j.cat);zk=Object.assign({},j.zk);applyCats();
 save();saveBud();saveWl();saveOpen();saveWals();saveRecs();saveGoals();saveCats();saveZk()}
async function backupNow(){if(await saveFile('duitku-backup-'+today()+'.json',JSON.stringify(allData(),null,1))){bk.last=today();saveBk();render()}}
function backupBanner(){if(tx.length+wl.length<5||bk.snooze>today())return '';const n=bk.last?dB(bk.last,today()):null;if(!bk.every||(n!==null&&n<bk.every))return '';
 return `<div class="card note-card">💾 <b>${n===null?'Kamu belum pernah membuat backup.':'Backup terakhir '+n+' hari lalu.'}</b> Data hanya ada di perangkat ini.<div class="pay"><button class="btn" data-act="bkNow">Backup sekarang</button><button class="btn ghost" data-act="bkLater">Nanti</button></div></div>`}
/* backup otomatis ke satu file (hanya browser yang mendukung) */
const canFile=()=>!!window.showSaveFilePicker&&window.top===window;
const idb=(mode,fn)=>new Promise((res,rej)=>{const r=indexedDB.open('duitku',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onerror=()=>rej(r.error);r.onsuccess=()=>{const t=r.result.transaction('h',mode),q=fn(t.objectStore('h'));t.oncomplete=()=>{res(q&&q.result);r.result.close()};t.onerror=()=>rej(t.error)}});
let fh=null,fTimer=null,fState='';
async function loadHandle(){fh=null;fState='';if(!canFile()||!U)return;try{fh=await idb('readonly',s=>s.get(U))||null;if(fh)fState=await fh.queryPermission({mode:'readwrite'})==='granted'?'ok':'ask'}catch(e){}}
function autoFileSoon(){if(!fh||fState!=='ok')return;clearTimeout(fTimer);const u=U;fTimer=setTimeout(async()=>{if(U!==u||!fh)return;try{const w=await fh.createWritable();await w.write(JSON.stringify(allData()));await w.close();bk.last=today();localStorage.setItem(sk('bk'),JSON.stringify(bk))}catch(e){fState='ask'}},1500)}
async function pickFile(){try{if(fh&&fState==='ask'){if(await fh.requestPermission({mode:'readwrite'})!=='granted')return}else{fh=await showSaveFilePicker({suggestedName:'duitku-backup-otomatis.json',types:[{accept:{'application/json':['.json']}}]});await idb('readwrite',s=>s.put(fh,U))}fState='ok';autoFileSoon();render();toast('Backup otomatis aktif ✅')}catch(e){if(!e||e.name!=='AbortError')toast('Browser menolak akses file.')}}
function bkv(){const s=rd('snap',[]);return head('Backup & file 💾','Amankan datamu')+`<div class="card"><h2>Backup ke file</h2><div class="sub">${bk.last?'Backup terakhir: '+tgl(bk.last):'Belum pernah backup.'}</div><div class="pay"><button class="btn" data-act="bkNow">⬇ Unduh backup</button><button class="btn ghost" data-act="imp">⬆ Pulihkan / impor</button></div><div class="pay"><button class="btn ghost" data-act="csv">⬇ Ekspor CSV</button></div><input type="file" id="imp" accept=".csv,.json" hidden>
 <label>Ingatkan backup</label><select id="bk-every">${[[1,'Setiap hari'],[7,'Setiap minggu'],[30,'Setiap bulan'],[0,'Jangan ingatkan']].map(([v,t])=>opt(v,t,bk.every)).join('')}</select></div>
 <div class="card" style="margin-top:14px"><h2>Backup otomatis ke file</h2>${canFile()?`<div class="sub">${fState==='ok'?'✅ Aktif: file diperbarui setiap ada perubahan.':fState==='ask'?'Perlu izin lagi sejak aplikasi dibuka ulang.':'Pilih satu file (mis. di folder Google Drive), lalu DuitKu memperbaruinya setiap ada perubahan.'}</div><div class="pay"><button class="btn" data-act="bkFile">${fState==='ask'?'Izinkan lagi':fState==='ok'?'Ganti file':'Pilih file'}</button>${fh?'<button class="btn ghost" data-act="bkOff">Matikan</button>':''}</div>`:'<div class="sub">Browser atau tampilan ini tidak mendukung penulisan file otomatis (tersedia di Chrome/Edge komputer saat aplikasi dibuka langsung). Gunakan pengingat dan tombol unduh di atas.</div>'}</div>
 <div class="card" style="margin-top:14px"><h2>Titik pemulihan otomatis</h2><div class="sub">Dibuat sekali sehari di perangkat ini (3 terakhir, tanpa foto). Berguna jika salah hapus, tetapi ikut hilang kalau data browser dihapus.</div>${s.length?s.map((p,i)=>`<div class="item"><div class="m"><b>${tgl(p.d)}</b><small>${p.data.tx.length} transaksi · ${p.data.wl.length} harta/utang</small></div><button class="btn ghost mini" data-act="snapBack" data-id="${i}">Pulihkan</button></div>`).join(''):'<div class="empty">Belum ada</div>'}</div>`}
function importChoice(j){const apply=()=>{snapshot(true);restore(j);shut();render();toast('Data dipulihkan dari backup ✅')};
 if(!tx.length&&!wl.length)return apply();
 sheet('Impor backup',`<div class="note">File berisi ${(j.tx||[]).length} transaksi dan ${(j.wl||[]).length} harta/utang${j.at?' ('+esc(tgl(j.at))+')':''}.</div><button class="btn" id="im-all" style="width:100%">♻️ Ganti semua data dengan isi file</button><div class="sub" style="margin:6px 0 14px">Data sekarang disimpan dulu sebagai titik pemulihan.</div><button class="btn ghost" id="im-add" style="width:100%">➕ Gabungkan transaksi saja</button>`,()=>{$('#im-all').onclick=e=>{if(twice(e.target))apply()};$('#im-add').onclick=()=>{shut();mergeImport(j)}})}

/* 12. pasang sebagai aplikasi */
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(U&&view==='pwa')render()});
const hasManifest=()=>!!document.querySelector('link[rel="manifest"]');
if(hasManifest()&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
function pwav(){const alone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 return head('Pasang di HP 📲','Buka dari layar utama dan tetap jalan tanpa internet')+`<div class="card">${alone?'✅ DuitKu sudah berjalan sebagai aplikasi.':!hasManifest()?'Versi ini adalah satu file HTML, jadi belum bisa dipasang. Gunakan paket <b>DuitKu-PWA.zip</b>: unggah isinya ke hosting HTTPS (mis. Netlify atau GitHub Pages), buka alamatnya di HP, lalu kembali ke halaman ini.':installEvt?'<button class="btn" data-act="install" style="width:100%">📲 Pasang DuitKu</button>':'<b>Android (Chrome):</b> menu ⋮ → Pasang aplikasi / Tambahkan ke layar utama.<br><br><b>iPhone (Safari):</b> tombol Bagikan → Tambah ke Layar Utama.'}</div>
 <div class="card" style="margin-top:14px"><div class="sub">Data tersimpan terpisah untuk tiap alamat. Untuk memindahkan data lama: unduh backup di versi lama, lalu pulihkan di aplikasi yang baru. Di aplikasi terpasang, aktifkan AI di halaman Asisten dengan kunci API Gemini.</div></div>`}

/* 13. zakat maal */
const zkOn=(k,d)=>zk.sel&&k in zk.sel?zk.sel[k]:d;
function zkItems(){return[{k:'cash',t:'💵 Kas semua dompet',v:Math.max(0,cash()),s:1,d:true},
 ...wl.filter(x=>x.kind==='asset'&&val(x)>0).map(x=>({k:'a'+x.id,t:(ACATS[x.cat]||'📦')+' '+x.name,v:val(x),s:1,d:['Tabungan','Emas','Investasi'].includes(x.cat)})),
 ...wl.filter(x=>x.kind==='recv'&&owe(x)>0).map(x=>({k:'r'+x.id,t:'🤝 Piutang: '+x.name,v:owe(x),s:1,d:true})),
 ...wl.filter(x=>x.kind==='debt'&&owe(x)>0).map(x=>({k:'d'+x.id,t:'💳 Kurangi utang: '+x.name,v:owe(x),s:-1,d:!!x.due&&dd(x.due)<=30}))]}
function zkCalc(){const I=zkItems(),total=Math.max(0,I.reduce((a,i)=>a+(zkOn(i.k,i.d)?i.v*i.s:0),0)),nisab=(+zk.gold||0)*85,ok=nisab>0&&total>=nisab,due=zk.haul?addDays(zk.haul,354):'';return{I,total,nisab,ok,due,pay:ok?total*.025:0}}
function zkBanner(){if(!zk.gold||!zk.haul)return '';const z=zkCalc(),n=dd(z.due);if(!z.ok||n>30)return '';return `<div class="card note-card">🕌 <b>${n<=0?'Haul zakat maal sudah tiba.':'Haul zakat maal '+n+' hari lagi.'}</b> Perkiraan ${rp(z.pay)}.<div class="pay"><button class="btn ghost" data-go="zk">Lihat hitungan</button></div></div>`}
function zkv(){const z=zkCalc(),n=z.due?dd(z.due):null;
 return head('Zakat maal 🕌','Opsional. Nisab 85 gram emas, kadar 2,5%, haul 1 tahun hijriah (±354 hari)')+`<div class="card"><label style="margin-top:0">Harga emas per gram hari ini (Rp)</label>${moneyIn('z-gold',zk.gold,'isi harga terbaru')}<label>Harta mulai mencapai nisab sejak (awal haul)</label><input type="date" id="z-haul" value="${zk.haul||''}" max="${today()}"><button class="btn" id="z-save" style="width:100%;margin-top:12px">Simpan & hitung</button></div>
 <div class="card" style="margin-top:14px"><h2>Harta yang dihitung</h2>${z.I.map(i=>`<label class="chk zr"><input type="checkbox" data-zk="${i.k}" ${zkOn(i.k,i.d)?'checked':''}><span>${esc(i.t)}</span><b class="${i.s<0?'out':''}">${i.s<0?'−':''}${rp(i.v)}</b></label>`).join('')}</div>
 <div class="card" style="margin-top:14px"><div class="tri" style="margin:0"><div><small>Harta dihitung</small><b>${rp(z.total)}</b></div><div><small>Nisab</small><b>${z.nisab?rp(z.nisab):'isi harga emas'}</b></div><div><small>Zakat (2,5%)</small><b class="in">${rp(z.pay)}</b></div></div>
 <div class="note">${!z.nisab?'Isi harga emas untuk menghitung nisab.':!z.ok?'Harta belum mencapai nisab, belum wajib zakat maal. Jika sempat turun di bawah nisab, atur ulang tanggal awal haul saat tercapai lagi.':!z.due?'Sudah mencapai nisab. Isi tanggal awal haul.':n>0?'Sudah mencapai nisab. Haul jatuh pada '+tgl(z.due)+' ('+n+' hari lagi).':'Haul sudah tiba ('+tgl(z.due)+'). Zakat dapat ditunaikan.'}</div>
 ${z.pay?'<button class="btn ghost" data-act="zkPay" style="width:100%">✅ Catat pembayaran zakat</button>':''}</div>
 <div class="sub" style="margin-top:10px">Ketentuan tentang piutang, utang, dan jenis aset bisa berbeda antar pendapat. Konfirmasikan ke amil zakat atau lembaga seperti BAZNAS.</div>`}
function bindZk(){const s=$('#z-save');if(!s)return;s.onclick=()=>{zk.gold=num($('#z-gold'));zk.haul=$('#z-haul').value;saveZk();render()};
 document.querySelectorAll('[data-zk]').forEach(c=>c.onchange=()=>{zk.sel=zk.sel||{};zk.sel[c.dataset.zk]=c.checked;zk.gold=num($('#z-gold'));zk.haul=$('#z-haul').value;saveZk();render()})}
function zkPaySheet(){const z=zkCalc();sheet('Catat pembayaran zakat',`<label>Jumlah (Rp)</label>${moneyIn('zp-a',z.pay)}<label>Dompet</label><select id="zp-w">${walOpts()}</select><label>Tanggal</label><input type="date" id="zp-d" value="${today()}">${okBtn()}`,()=>$('#m4ok').onclick=()=>{const a=num($('#zp-a')),d=$('#zp-d').value||today();if(!(a>0))return fail('Isi jumlah.');
 if(!CATS.out.Zakat){ccat.out.Zakat=['🕌','#17c3a0'];saveCats();applyCats()}tx.push({id:uid(),type:'out',cat:'Zakat',amt:a,wal:$('#zp-w').value,date:d,note:'Zakat maal'});zk.haul=d;zk.paid=d;save();saveZk();shut();render();toast('Zakat dicatat. Haul berikutnya dihitung dari tanggal ini.')})}

/* menu & navigasi */
const head=(t,s,btn)=>`<div class="top"><div><h1>${t}</h1><div class="sub">${s||''}</div></div>${btn||''}</div>`;
const MENU=[['wal','👛','Dompet','Rekening & transfer'],['rec','🔁','Berulang','Catat otomatis'],['goal','🎯','Target tabungan','Progres & estimasi'],['sim','🧮','Simulasi utang','Strategi pelunasan'],['nw','📈','Grafik kekayaan','Naik atau turun'],['rep','📄','Laporan PDF','Per bulan'],['cat','🏷️','Kategori','Buat sendiri'],['zk','🕌','Zakat maal','Nisab & haul'],['bk','💾','Backup','Amankan data'],['pwa','📲','Pasang di HP','Seperti aplikasi'],['bud','💼','Anggaran','Batas per pos'],['ai','✨','Asisten AI','Tanya keuanganmu']];
function menuv(){return head('Menu','Semua fitur DuitKu')+`<div class="menu">${MENU.map(([v,i,t,s])=>`<button data-go="${v}"><span>${i}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>`}
const VIEWS={home,trx:trxv,bud:budv,wlt:wltv,ai:aiv,menu:menuv,wal:walv,rec:recv_,goal:goalv,sim:simv,nw:nwv,rep:repv,cat:catv,bk:bkv,pwa:pwav,zk:zkv};
const ACT={edit:editSheet,sell:sellSheet,pt:t=>toast(t),
 recNew:()=>recSheet(),recEdit:recSheet,recToggle:id=>{const r=recs.find(x=>x.id==id);r.on=!r.on;if(r.on)while(r.next<today())r.next=nextDate(r,r.next);saveRecs();runRec();render()},recDel:(id,b)=>{if(!twice(b))return;recs=recs.filter(r=>r.id!=id);saveRecs();render()},
 goalNew:()=>goalSheet(),goalEdit:goalSheet,goalAdd:goalAddSheet,goalDel:(id,b)=>{if(!twice(b))return;goals=goals.filter(g=>g.id!=id);saveGoals();render()},
 walNew:()=>walSheet(),walEdit:id=>walSheet(id),tf:tfSheet,catNew:()=>catSheet(),catEdit:catSheet,nwN:n=>{nwN=+n;render()},
 more:()=>{shown+=100;$('#t-list').innerHTML=listHtml()},fltReset:()=>{flt={q:'',from:'',to:'',cat:'',wal:''};filter='all';render()},
 bkNow:backupNow,bkLater:()=>{bk.snooze=addDays(today(),3);saveBk();render()},imp:()=>$('#imp').click(),csv:()=>exportCSV(),bkFile:pickFile,bkOff:async()=>{fh=null;fState='';try{await idb('readwrite',s=>s.delete(U))}catch(e){}render()},
 snapBack:(i,b)=>{if(!twice(b))return;const p=rd('snap',[])[i];if(!p)return;snapshot(true);restore(p.data);render();toast('Data dipulihkan ✅')},
 arch:id=>{const x=wl.find(w=>w.id==id);if(x){x.arch=true;saveWl();render()}},
 install:async()=>{if(!installEvt)return;installEvt.prompt();await installEvt.userChoice;installEvt=null;render()},zkPay:zkPaySheet};
document.addEventListener('click',e=>{if(!U||!e.target.closest)return;const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}const a=e.target.closest('[data-act]');if(a&&ACT[a.dataset.act])ACT[a.dataset.act](a.dataset.id,a)});
function bindMore(){bindFlt();bindSim();bindRep();bindZk();const e=$('#bk-every');if(e)e.onchange=()=>{bk.every=+e.value;bk.snooze='';saveBk()};
 const im=$('#imp');if(im)im.onchange=ev=>{const f=ev.target.files[0];ev.target.value='';if(f)importFile(f)}}
$('#m4x').onclick=shut;$('#m4').onclick=e=>{if(e.target.id==='m4')shut()};
let seenDay='';
function onStart(){seenDay=today();flt={q:'',from:'',to:'',cat:'',wal:''};repM='';sim={extra:0};snapshot();const n=runRec();if(n)setTimeout(()=>toast(n+' transaksi berulang dicatat otomatis 🔁'),300);loadHandle().then(()=>{if(U&&view==='bk')render()})}
const newDay=()=>{if(U&&!document.hidden&&seenDay!==today()){seenDay=today();snapshot();runRec();render()}};
document.addEventListener('visibilitychange',newDay);setInterval(newDay,60000);

/* ===== AI: di Claude memakai Claude; di luar Claude memakai kunci Gemini milik pengguna ===== */
const inClaude=()=>!!(window.claude&&window.claude.use);
const aiKey=()=>String(rd('gk','')||'');
const GMODELS=['gemini-flash-latest','gemini-3.5-flash','gemini-3.1-flash-lite'];
async function gemini(input,opts={}){const key=aiKey();if(!key)throw{code:'nokey'};
 const turns=typeof input==='string'?[{role:'user',content:input}]:input,contents=turns.map(t=>({role:t.role==='assistant'?'model':'user',parts:[{text:t.content}]}));
 for(const b of [].concat(opts.images||[])){const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});contents[contents.length-1].parts.push({inline_data:{mime_type:b.type||'image/jpeg',data}})}
 let last={code:'upstream_error'};
 for(const m of GMODELS){let res;
  try{res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents,...(opts.asJson?{generationConfig:{responseMimeType:'application/json'}}:{})})})}catch(e){throw{code:'offline'}}
  const j=await res.json().catch(()=>({}));
  if(res.ok){const text=((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).filter(p=>!p.thought).map(p=>p.text||'').join('').trim();if(!text)throw{code:'empty_completion'};if(opts.onText)opts.onText({text,delta:text});return{text}}
  const msg=(j.error&&j.error.message)||'';
  if(res.status===401||res.status===403||/api key/i.test(msg))throw{code:'badkey'};
  last={code:res.status===429?'rate_limited':'upstream_error'};
  if(![404,429,500,503].includes(res.status))break}
 throw last}
gemini.json=async(input,opts={})=>{const{text}=await gemini(input,{...opts,asJson:true});try{return JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1))}catch(e){throw{code:'invalid_json'}}};
async function getAI(){if(inClaude()){if(!sample)try{sample=await window.claude.use('sample')}catch(e){sample=null}if(sample)return sample}return aiKey()?gemini:null}
function aiErr(e){const c=e&&e.code;return c==='not_granted'?'Izin AI belum diberikan. Muat ulang halaman, lalu setujui saat diminta.':
 c==='rate_limited'?'Batas pemakaian AI tercapai. Coba lagi beberapa saat.':c==='badkey'?'Kunci API ditolak. Periksa lagi kuncinya di halaman Asisten.':
 c==='offline'?'Tidak bisa terhubung ke layanan AI. Periksa internetmu.':c==='session_expired'?'Sesi berakhir. Masuk lagi ke Claude.':c==='sampling_disabled'?'AI tidak tersedia untuk akun ini.':
 c==='images_unavailable'?'Tampilan ini tidak bisa mengirim foto ke AI.':c==='image_rejected'?'Foto tidak bisa dibaca. Coba foto lain.':
 c==='nokey'||c==='na'?(inClaude()?'AI tidak tersedia di tampilan ini. Buka DuitKu dari halaman artifact di Claude.':'AI belum aktif. Isi kunci API di halaman Asisten.'):'AI sedang bermasalah. Coba lagi.'}
function aiSetup(){if(inClaude())return '';const k=aiKey();
 return `<div class="card" style="margin-bottom:14px"><details ${k?'':'open'}><summary style="cursor:pointer;font-weight:700">${k?'✅ AI aktif dengan kunci Gemini':'🔑 Aktifkan AI'}</summary>
 <div class="sub" style="margin-top:8px;line-height:1.5">Di luar Claude, AI memakai kunci API Google Gemini milikmu. Buat kuncinya di <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>, lalu tempel di sini.<br>Saat kamu bertanya atau scan struk, ringkasan keuangan atau foto struk dikirim ke Google. Pada paket gratis, Google dapat memakainya untuk meningkatkan produknya.</div>
 <label>Kunci API</label><input id="ai-key" type="password" autocomplete="off" spellcheck="false" placeholder="${k?'tersimpan di perangkat ini':'tempel kunci di sini'}">
 <div class="pay"><button class="btn" id="ai-save">Simpan & tes</button>${k?'<button class="btn ghost" id="ai-del">Hapus kunci</button>':''}</div><div class="sub" id="ai-msg"></div></details></div>`}
function bindAi(){const s=$('#ai-save');if(s)s.onclick=async()=>{const v=$('#ai-key').value.trim(),m=$('#ai-msg');if(!v){m.textContent='Tempel kuncinya dulu.';return}
  const old=aiKey();put('gk',v);s.disabled=true;m.textContent='Menguji…';
  try{await gemini('Balas satu kata: siap');render();toast('AI aktif ✅')}catch(e){if(e.code==='badkey')put('gk',old);m.textContent=e.code==='badkey'?aiErr(e):'Kunci disimpan, tetapi tes gagal. '+aiErr(e);s.disabled=false}};
 const d=$('#ai-del');if(d)d.onclick=()=>{put('gk','');render()}}

applyHide();init();
