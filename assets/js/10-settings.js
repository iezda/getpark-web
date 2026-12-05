/* GetPark · Pengaturan, perangkat, kontak */
/* ----- settings ----- */
const SETT={
id:{pg_set:"Pengaturan",st_pers:"Personalisasi",st_dev:"Perangkat",st_be:"Backend & API",st_pay:"Pembayaran",st_save:"Simpan perubahan",st_saved:"Pengaturan tersimpan",st_reset:"Kembalikan default",st_exp:"Salin JSON",st_imp:"Impor JSON",st_copied:"Konfigurasi disalin",st_note:"Disimpan di browser ini untuk demo. Di produksi, konfigurasi dikirim ke GetPark Edge.",
 p_site:"Nama lokasi",p_name:"Nama tampilan operator",p_acc:"Warna aksen",p_theme:"Tema",p_auto:"Ikuti perangkat",p_light:"Terang",p_dark:"Gelap",p_lang:"Bahasa",p_start:"Halaman awal setelah login",p_toast:"Notifikasi pop-up insiden",p_tz:"Zona waktu",p_preview:"Pratinjau",
 d_all:"Semua",d_cctv:"Kamera CCTV",d_reader:"Reader e-money",d_gate:"Kontroler palang",d_server:"Server",d_add:"Tambah perangkat",d_pingall:"Ping semua",d_auto:"Heartbeat otomatis (10 dtk)",d_total:"Total perangkat",d_on:"Online",d_off:"Offline",d_lat:"Rata-rata latensi",d_ping:"Ping",d_edit:"Ubah",d_del:"Hapus",d_seen:"terakhir terlihat",d_timeout:"waktu habis",d_pinging:"ping…",d_now:"baru saja",d_sago:"dtk lalu",
 f_id:"ID perangkat",f_name:"Nama",f_type:"Tipe",f_gate:"Gerbang / zona",f_rtsp:"URL RTSP",f_user:"Username",f_pass:"Password",f_res:"Resolusi",f_fps:"FPS",f_anpr:"Aktifkan ANPR",f_ip:"Alamat IP",f_port:"Port",f_key:"API key",f_tid:"Terminal ID",f_prov:"Provider SAM",f_relay:"Kanal relay",f_open:"Lama palang terbuka (dtk)",f_url:"URL host",f_cancel:"Batal",f_ok:"Simpan",e_rtsp:"URL harus diawali rtsp:// atau rtsps://",e_ip:"Alamat IP tidak valid",e_req:"Wajib diisi",e_url:"URL harus diawali http(s)://",e_ws:"URL harus diawali ws(s)://",e_dup:"ID sudah dipakai",
 b_api:"URL backend (REST)",b_ws:"URL WebSocket realtime",b_token:"Token API",b_mqtt:"Broker MQTT perangkat",b_sync:"Interval sinkron Edge → cloud (dtk)",b_test:"Tes koneksi",b_dns:"Resolusi DNS",b_tls:"Handshake TLS",b_auth:"Autentikasi token",b_latc:"Latensi",b_simn:"Simulasi: pengujian nyata dijalankan dari GetPark Edge karena halaman ini tidak bisa menghubungi server luar.",b_ok:"Terhubung",b_fail:"Gagal",
 y_env:"Lingkungan",y_sand:"Sandbox",y_prod:"Produksi",y_qris:"QRIS dinamis",y_nmid:"NMID",y_merch:"Nama merchant",y_mdr:"MDR (%)",y_mid:"Merchant ID",y_test:"Tes",y_okk:"Respon OK",y_on:"Aktif",y_show:"Tampilkan",y_hide:"Sembunyikan",y_copy:"Salin"},
en:{pg_set:"Settings",st_pers:"Personalisation",st_dev:"Devices",st_be:"Backend & API",st_pay:"Payments",st_save:"Save changes",st_saved:"Settings saved",st_reset:"Restore defaults",st_exp:"Copy JSON",st_imp:"Import JSON",st_copied:"Configuration copied",st_note:"Stored in this browser for the demo. In production, configuration is pushed to GetPark Edge.",
 p_site:"Site name",p_name:"Operator display name",p_acc:"Accent colour",p_theme:"Theme",p_auto:"Follow device",p_light:"Light",p_dark:"Dark",p_lang:"Language",p_start:"Start page after login",p_toast:"Incident pop-up notifications",p_tz:"Time zone",p_preview:"Preview",
 d_all:"All",d_cctv:"CCTV cameras",d_reader:"E-money readers",d_gate:"Barrier controllers",d_server:"Servers",d_add:"Add device",d_pingall:"Ping all",d_auto:"Auto heartbeat (10 s)",d_total:"Total devices",d_on:"Online",d_off:"Offline",d_lat:"Average latency",d_ping:"Ping",d_edit:"Edit",d_del:"Delete",d_seen:"last seen",d_timeout:"timeout",d_pinging:"ping…",d_now:"just now",d_sago:"s ago",
 f_id:"Device ID",f_name:"Name",f_type:"Type",f_gate:"Gate / zone",f_rtsp:"RTSP URL",f_user:"Username",f_pass:"Password",f_res:"Resolution",f_fps:"FPS",f_anpr:"Enable ANPR",f_ip:"IP address",f_port:"Port",f_key:"API key",f_tid:"Terminal ID",f_prov:"SAM provider",f_relay:"Relay channel",f_open:"Barrier open time (s)",f_url:"Host URL",f_cancel:"Cancel",f_ok:"Save",e_rtsp:"URL must start with rtsp:// or rtsps://",e_ip:"Invalid IP address",e_req:"Required",e_url:"URL must start with http(s)://",e_ws:"URL must start with ws(s)://",e_dup:"ID already in use",
 b_api:"Backend URL (REST)",b_ws:"Realtime WebSocket URL",b_token:"API token",b_mqtt:"Device MQTT broker",b_sync:"Edge → cloud sync interval (s)",b_test:"Test connection",b_dns:"DNS resolution",b_tls:"TLS handshake",b_auth:"Token authentication",b_latc:"Latency",b_simn:"Simulated: real tests run from GetPark Edge because this page cannot reach outside servers.",b_ok:"Connected",b_fail:"Failed",
 y_env:"Environment",y_sand:"Sandbox",y_prod:"Production",y_qris:"Dynamic QRIS",y_nmid:"NMID",y_merch:"Merchant name",y_mdr:"MDR (%)",y_mid:"Merchant ID",y_test:"Test",y_okk:"Response OK",y_on:"Enabled",y_show:"Show",y_hide:"Hide",y_copy:"Copy"},
zh:{pg_set:"设置",st_pers:"个性化",st_dev:"设备",st_be:"后端与 API",st_pay:"支付",st_save:"保存更改",st_saved:"设置已保存",st_reset:"恢复默认",st_exp:"复制 JSON",st_imp:"导入 JSON",st_copied:"配置已复制",st_note:"演示时保存在本浏览器。生产环境中配置会下发到 GetPark Edge。",
 p_site:"站点名称",p_name:"操作员显示名",p_acc:"主题色",p_theme:"主题",p_auto:"跟随设备",p_light:"浅色",p_dark:"深色",p_lang:"语言",p_start:"登录后首页",p_toast:"事件弹窗通知",p_tz:"时区",p_preview:"预览",
 d_all:"全部",d_cctv:"监控摄像头",d_reader:"电子卡读卡器",d_gate:"道闸控制器",d_server:"服务器",d_add:"添加设备",d_pingall:"全部 Ping",d_auto:"自动心跳（10 秒）",d_total:"设备总数",d_on:"在线",d_off:"离线",d_lat:"平均延迟",d_ping:"Ping",d_edit:"编辑",d_del:"删除",d_seen:"最近在线",d_timeout:"超时",d_pinging:"ping…",d_now:"刚刚",d_sago:"秒前",
 f_id:"设备 ID",f_name:"名称",f_type:"类型",f_gate:"道闸 / 区域",f_rtsp:"RTSP 地址",f_user:"用户名",f_pass:"密码",f_res:"分辨率",f_fps:"帧率",f_anpr:"启用车牌识别",f_ip:"IP 地址",f_port:"端口",f_key:"API 密钥",f_tid:"终端 ID",f_prov:"SAM 提供方",f_relay:"继电器通道",f_open:"道闸开启时长（秒）",f_url:"主机地址",f_cancel:"取消",f_ok:"保存",e_rtsp:"地址须以 rtsp:// 或 rtsps:// 开头",e_ip:"IP 地址无效",e_req:"必填",e_url:"地址须以 http(s):// 开头",e_ws:"地址须以 ws(s):// 开头",e_dup:"ID 已被使用",
 b_api:"后端地址（REST）",b_ws:"实时 WebSocket 地址",b_token:"API 令牌",b_mqtt:"设备 MQTT 代理",b_sync:"Edge → 云同步间隔（秒）",b_test:"测试连接",b_dns:"DNS 解析",b_tls:"TLS 握手",b_auth:"令牌认证",b_latc:"延迟",b_simn:"模拟：真实测试由 GetPark Edge 执行，本页面无法连接外部服务器。",b_ok:"已连接",b_fail:"失败",
 y_env:"环境",y_sand:"沙箱",y_prod:"生产",y_qris:"动态 QRIS",y_nmid:"NMID",y_merch:"商户名称",y_mdr:"费率 MDR (%)",y_mid:"商户 ID",y_test:"测试",y_okk:"响应正常",y_on:"启用",y_show:"显示",y_hide:"隐藏",y_copy:"复制"}};
for(const k in SETT)Object.assign(T[k],SETT[k]);
const GATES_ALL=['IN-1','IN-2','OUT-1','OUT-2','ZONA A','LORONG','—'];
const defCfg=()=>({contact:{wa:'6281200000000',email:'halo@getpark.id',hours:'Senin–Sabtu · 08.00–17.00 WIB'},pers:{site:'KITB Batang',name:'',acc:'#1450ff',theme:'auto',start:'ov',toast:true,tz:'Asia/Jakarta'},
 be:{api:'https://api.getpark.id/v1',ws:'wss://api.getpark.id/realtime',token:'gpk_live_9f3a7c21e4b84d0d8a51c6e2',mqtt:'mqtt://192.168.10.2:1883',sync:30},
 pay:{env:'prod',qrm:{on:true,ttl:30,rate:50,dyn:true},qris:{on:true,nmid:'ID1026318842107',merchant:'GetPark KITB',mdr:0.3},banks:[
  {id:'mandiri',n:'e-Money Mandiri',on:true,mid:'MDR-00012388',key:'mdr_live_4b91e07c2d5f'},{id:'bca',n:'Flazz BCA',on:true,mid:'BCA-77310452',key:'bca_live_c83a19f0e6d2'},
  {id:'bri',n:'Brizzi BRI',on:true,mid:'BRI-55120983',key:'bri_live_0e7d4c9b1a36'},{id:'bni',n:'TapCash BNI',on:true,mid:'BNI-31045519',key:'bni_live_7a2f6e3d9c01'},{id:'jak',n:'JakCard',on:false,mid:'JAK-10023471',key:'jak_live_e15c0b8a4f72'}]},
 dev:[...CAMS.map((c,i)=>({id:c.id,ty:'cctv',name:camName(c),gate:c.g==='ZONA A'?'ZONA A':c.g,rtsp:`rtsp://192.168.10.${11+i}:554/Streaming/Channels/101`,user:'admin',pass:'Cctv#2026',res:'1080p',fps:15,anpr:c.ty==='gate',on:!c.off})),
  ...['IN-1','IN-2','OUT-1','OUT-2'].map((g,i)=>({id:'RDR-'+g.replace('-',''),ty:'reader',name:'Reader '+g,gate:g,ip:`192.168.10.${31+i}`,port:7001,key:`rdr_live_${(0x5a3c91+i*7919).toString(16)}e2b7`,tid:'TID-'+(88120+i),prov:'Multi-applet SAM',on:true})),
  ...['IN-1','IN-2','OUT-1','OUT-2'].map((g,i)=>({id:'QRS-'+g.replace('-',''),ty:'scanner',name:'QR scanner '+g,gate:g,ip:`192.168.10.${41+i}`,port:9100,mode:'QR',on:true})),
  ...['IN-1','IN-2','OUT-1','OUT-2'].map((g,i)=>({id:'GC-'+g.replace('-',''),ty:'gate',name:'Controller '+g,gate:g,ip:`192.168.10.${51+i}`,relay:1,open:8,on:g!=='OUT-2'})),
  {id:'EDGE-01',ty:'server',name:'GetPark Edge',gate:'—',url:'http://192.168.10.2:8080',key:'edge_live_3d8c1f6a92b4',on:true}]});
let CFG;try{CFG=JSON.parse(store.get('gp_cfg')||'null')}catch(e){CFG=null}if(!CFG||!CFG.dev)CFG=defCfg();if(!CFG.contact)CFG.contact=defCfg().contact;if(!CFG.pay.qrm)CFG.pay.qrm=defCfg().pay.qrm;if(!CFG.dev.some(d=>d.ty==='scanner')){const sc=defCfg().dev.filter(d=>d.ty==='scanner');const gi=CFG.dev.findIndex(d=>d.ty==='gate');CFG.dev.splice(gi<0?CFG.dev.length:gi,0,...sc)}
const DS={};CFG.dev.forEach(d=>DS[d.id]={lat:[],seen:Date.now()-Math.random()*8000,ping:false});
let setTab='pers',devF='all',hbOn=true,reveal={};
const TYC={cctv:'#06b6d4',reader:'#12b76a',scanner:'#f97316',gate:'#eab308',server:'#8b5cf6'};
const TYI={scanner:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7M17 21v-3"/>',cctv:'<path d="M3 7h13l3 3v4l-3 3H3z"/><circle cx="9" cy="12" r="2.5"/>',reader:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 10q3 2 0 4M12 9q5 3 0 6"/>',gate:'<path d="M4 21V10M4 12l16-6"/><rect x="2" y="17" width="5" height="4" rx="1"/>',server:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'};
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.6 9.6 0 004.2-1"/></svg>',CPY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3"/></svg>';
const svgI=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${d}</svg>`;
const mask=(s,id)=>reveal[id]?esc(s):esc(String(s).slice(0,4))+'••••••'+esc(String(s).slice(-4));
const devAddr=d=>d.ty==='cctv'?d.rtsp.replace(/\/\/[^@]*@/,'//'):d.ty==='server'?d.url:d.ip+(d.port?':'+d.port:'');
function applyPers(){const P=CFG.pers;root.style.setProperty('--blue',P.acc);
  if(P.theme==='auto'&&!store.get('gp_theme')){root.classList.remove('gp-dark','gp-light')}
  const sc=$('#siteC');if(sc)sc.textContent=P.site||'';const un=$('#uName'),ui=$('#uIni');if(P.name&&un){un.textContent=P.name;ui.textContent=P.name[0].toUpperCase()}}
function saveCfg(msg){store.set('gp_cfg',JSON.stringify(CFG));applyPers();if(msg)note(t('st_saved'))}
function note(txt,bad){const el=document.createElement('div');el.className='toast ok'+(bad?' bad':'');el.innerHTML=`<div class="ico">${bad?'!':'✓'}</div><div><b>${esc(txt)}</b></div><button class="tx" aria-label="close">×</button>`;$('#toasts').prepend(el);const k=()=>{el.style.opacity=0;setTimeout(()=>el.remove(),300)};el.querySelector('.tx').onclick=k;setTimeout(k,3200)}
function fld(lbl,inner,err){return `<label class="sf"><span>${esc(lbl)}</span>${inner}${err?`<em class="ferr" data-e="${err}"></em>`:''}</label>`}
const inp=(k,v,type='text',extra='')=>`<input data-k="${k}" type="${type}" value="${esc(v)}" ${extra}>`;
const sel=(k,v,opts)=>`<select data-k="${k}">${opts.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(v)?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
const tog=(k,v)=>`<button type="button" class="tg${v?' on':''}" data-tg="${k}" role="switch" aria-checked="${!!v}"><i></i></button>`;
const secret=(k,v,id)=>`<div class="sec2"><input data-k="${k}" type="${reveal[id]?'text':'password'}" value="${esc(v)}" autocomplete="off"><button type="button" class="ic sm" data-rev="${id}" aria-label="${esc(t(reveal[id]?'y_hide':'y_show'))}">${reveal[id]?EYO:EYE}</button><button type="button" class="ic sm" data-cp="${esc(v)}" aria-label="${esc(t('y_copy'))}">${CPY}</button></div>`;
function renderSet(){if(!$('#setB'))return;
  $('#setTabs').innerHTML=[['pers','st_pers'],['dev','st_dev'],['be','st_be'],['pay','st_pay']].map(x=>`<button data-st="${x[0]}" class="${setTab===x[0]?'on':''}">${esc(t(x[1]))}</button>`).join('');
  const B=$('#setB');
  if(setTab==='pers'){const P=CFG.pers;const accs=['#1450ff','#12b76a','#8b5cf6','#f97316','#e11d48','#0891b2'];
    B.innerHTML=`<div class="sgrid"><div class="cd"><div class="ch"><h3>${esc(t('st_pers'))}</h3></div><div class="sform" data-sec="pers">
      ${fld(t('p_site'),inp('site',P.site))}${fld(t('p_name'),inp('name',P.name,'text','placeholder="operator"'))}
      ${fld(t('p_acc'),`<div class="accs">${accs.map(a=>`<button type="button" class="acc${P.acc===a?' on':''}" data-acc="${a}" style="--a:${a}" aria-label="${a}"></button>`).join('')}<input type="color" data-k="acc" value="${esc(P.acc)}" aria-label="custom"></div>`)}
      ${fld(t('p_theme'),sel('theme',P.theme,[['auto',t('p_auto')],['light',t('p_light')],['dark',t('p_dark')]]))}
      ${fld(t('p_lang'),sel('lang',L,[['id','Bahasa Indonesia'],['en','English'],['zh','中文']]))}
      ${fld(t('p_start'),sel('start',P.start,Object.keys(PG).filter(k=>k!=='set').map(k=>[k,t(PG[k])])))}
      ${fld(t('p_tz'),sel('tz',P.tz,[['Asia/Jakarta','WIB · Asia/Jakarta'],['Asia/Makassar','WITA · Asia/Makassar'],['Asia/Jayapura','WIT · Asia/Jayapura']]))}
      <div class="sf row"><span>${esc(t('p_toast'))}</span>${tog('toast',P.toast)}</div></div></div>
      <div style="display:grid;gap:18px"><div class="cd"><div class="ch"><h3>${esc(t('st_contact'))}</h3></div><div class="sform" data-sec="contact">${fld(t('c_wa'),inp('wa',CFG.contact.wa,'tel','inputmode="numeric" placeholder="628123456789"'),'wa')}${fld(t('c_mail'),inp('email',CFG.contact.email,'email'),'email')}${fld(t('c_hours'),inp('hours',CFG.contact.hours))}<p class="note">${esc(t('c_hint'))}</p></div></div>
      <div class="cd prevc"><div class="ch"><h3>${esc(t('p_preview'))}</h3></div><div class="pvbox"><div class="pvsb"><svg class="gpm" style="width:30px;height:30px;margin-bottom:6px" aria-hidden="true"><use href="#gp-mark"/></svg><span></span><span class="a"></span><span></span><span></span></div><div class="pvmn"><div class="pvtop"><b>${esc(t(PG[P.start]||'pg_ov'))}</b><em>${esc(P.site)}</em><u>${esc((P.name||'O')[0].toUpperCase())}</u></div><div class="pvk"><i></i><i></i><i></i></div><div class="pvbtn">${esc(t('st_save'))}</div></div></div></div></div></div>`}
  else if(setTab==='dev'){const D=CFG.dev,on=D.filter(d=>d.on).length,lats=D.filter(d=>d.on).map(d=>DS[d.id].lat.slice(-1)[0]).filter(x=>x!=null),av=lats.length?Math.round(sum(lats)/lats.length):0;
    const types=['all','cctv','reader','scanner','gate','server'];
    B.innerHTML=`<div class="dsum"><div class="ak"><small>${esc(t('d_total'))}</small><b>${D.length}</b></div><div class="ak" style="--c:#12b76a"><small>${esc(t('d_on'))}</small><b>${on}</b></div><div class="ak" style="--c:#f04438"><small>${esc(t('d_off'))}</small><b>${D.length-on}</b></div><div class="ak" style="--c:#06b6d4"><small>${esc(t('d_lat'))}</small><b>${av} ms</b></div></div>
    <div class="cd"><div class="ch"><div class="seg" id="devF">${types.map(k=>`<button data-df="${k}" class="${devF===k?'on':''}">${esc(t(k==='all'?'d_all':'d_'+k))} <span>${k==='all'?D.length:D.filter(d=>d.ty===k).length}</span></button>`).join('')}</div>
      <div class="flt"><label class="sf row inl"><span>${esc(t('d_auto'))}</span>${tog('hb',hbOn)}</label><button class="btn b-line" id="pingAll">⇄ ${esc(t('d_pingall'))}</button><button class="btn b-blue" id="devAdd">+ ${esc(t('d_add'))}</button></div></div>
      <div class="dvl" id="dvl">${D.filter(d=>devF==='all'||d.ty===devF).map(devRow).join('')}</div></div>`}
  else if(setTab==='be'){const E=CFG.be;
    B.innerHTML=`<div class="sgrid"><div class="cd"><div class="ch"><h3>${esc(t('st_be'))}</h3></div><div class="sform" data-sec="be">
      ${fld(t('b_api'),inp('api',E.api,'url'),'api')}${fld(t('b_ws'),inp('ws',E.ws,'url'),'ws')}${fld(t('b_token'),secret('token',E.token,'tok'))}${fld(t('b_mqtt'),inp('mqtt',E.mqtt))}${fld(t('b_sync'),inp('sync',E.sync,'number','min="5" max="600"'))}</div></div>
      <div class="cd"><div class="ch"><h3>${esc(t('b_test'))}</h3><button class="btn b-blue" id="beTest">▶ ${esc(t('b_test'))}</button></div><div class="tsteps" id="tsteps">${['b_dns','b_tls','b_auth','b_latc'].map(k=>`<div class="ts" data-ts="${k}"><i></i><span>${esc(t(k))}</span><b></b></div>`).join('')}</div><p class="note" style="margin-top:12px">${esc(t('b_simn'))}</p></div></div>`}
  else{const Y=CFG.pay;
    B.innerHTML=`<div class="cd"><div class="ch"><h3>${esc(t('st_pay'))}</h3><div class="seg" id="envS"><button data-env="sand" class="${Y.env==='sand'?'on':''}">${esc(t('y_sand'))}</button><button data-env="prod" class="${Y.env==='prod'?'on':''}">${esc(t('y_prod'))}</button></div></div>
      <div class="payc"><div class="pyc" style="--c:#1450ff" data-sec="qris"><div class="pyh"><b>QRIS</b><span class="note">${esc(t('y_qris'))}</span>${tog('qris.on',Y.qris.on)}</div><div class="sform two">${fld(t('y_nmid'),inp('nmid',Y.qris.nmid))}${fld(t('y_merch'),inp('merchant',Y.qris.merchant))}${fld(t('y_mdr'),inp('mdr',Y.qris.mdr,'number','step="0.1" min="0"'))}</div></div>
      <div class="pyc" style="--c:#ec4899" data-sec="qrm"><div class="pyh"><b>QR Member</b><span class="note">${esc(t('qm_scanner'))} · QRS</span>${tog('qrm.on',Y.qrm.on)}</div><div class="sform two">${fld(t('qm_ttl'),inp('ttl',Y.qrm.ttl,'number','min="10" max="300"'))}${fld(t('qm_rate'),inp('rate',Y.qrm.rate,'number','min="0" max="100"'))}<div class="sf row"><span>${esc(t('qm_dyn'))}</span>${tog('qrm.dyn',Y.qrm.dyn)}</div></div></div>
      ${Y.banks.map((bk,i)=>`<div class="pyc" style="--c:${CC[i+1]||'#888'}" data-bank="${i}"><div class="pyh"><b>${esc(bk.n)}</b><span class="note">${esc(bk.mid)}</span>${tog('bank.'+i,bk.on)}<button class="btn b-line sm" data-btest="${i}">${esc(t('y_test'))}</button></div><div class="sform two">${fld(t('y_mid'),inp('mid',bk.mid))}${fld(t('f_key'),secret('key',bk.key,'bk'+i))}</div><div class="bres" id="bres${i}"></div></div>`).join('')}</div></div>`}
  B.insertAdjacentHTML('beforeend',`<div class="sfoot"><span class="note">${esc(t('st_note'))}</span><div class="flt"><button class="btn b-line" id="cfgReset">${esc(t('st_reset'))}</button><button class="btn b-line" id="cfgExp">⧉ ${esc(t('st_exp'))}</button><button class="btn b-blue" id="cfgSave">✓ ${esc(t('st_save'))}</button></div></div><textarea class="csv" id="cfgTxt" aria-label="JSON"></textarea>`);
  safe(()=>{if(M)M.animate('#setB > *',{opacity:[0,1],y:[12,0]},{delay:M.stagger(.05),duration:.4})})}
function sinceTxt(ms){const s=Math.round((Date.now()-ms)/1000);return s<3?t('d_now'):s+' '+t('d_sago')}
function devRow(d){const st=DS[d.id],l=st.lat.slice(-1)[0];return `<div class="dv${d.on?'':' off'}${st.ping?' pinging':''}" data-dev="${esc(d.id)}" style="--c:${TYC[d.ty]}">
  <div class="dvi">${svgI(TYI[d.ty])}<span class="dot"></span></div>
  <div class="dvm"><b>${esc(d.id)}</b><span>${esc(d.name)} · ${esc(d.gate)}</span><code title="${esc(devAddr(d))}">${esc(devAddr(d))}</code></div>
  <div class="dvs"><span class="ev ${d.on?'out':'bad'}">${esc(t(d.on?'d_on':'d_off'))}</span><small>${esc(t('d_seen'))} ${d.on?sinceTxt(st.seen):'—'}</small></div>
  <div class="dvl2"><div class="spk2">${Array.from({length:12},(_,i)=>{const v=st.lat[st.lat.length-12+i];return `<i class="${v==null?'n':v<0?'x':''}" style="height:${v==null?10:v<0?100:Math.min(100,12+v*1.8)}%"></i>`}).join('')}</div><b>${st.ping?esc(t('d_pinging')):l==null?'—':l<0?esc(t('d_timeout')):l+' ms'}</b></div>
  <div class="dva"><button class="btn b-line sm" data-dping="${esc(d.id)}">${esc(t('d_ping'))}</button><button class="btn b-line sm" data-dedit="${esc(d.id)}">${esc(t('d_edit'))}</button><button class="btn b-line sm dl2" data-ddel="${esc(d.id)}" aria-label="${esc(t('d_del'))}">✕</button></div></div>`}
function refreshDev(id){const d=CFG.dev.find(x=>x.id===id),el=document.querySelector(`.dv[data-dev="${CSS.escape(id)}"]`);if(d&&el){el.outerHTML=devRow(d)}}
function ping(id){return new Promise(res=>{const d=CFG.dev.find(x=>x.id===id);if(!d)return res();const st=DS[id];st.ping=true;if(setTab==='dev')refreshDev(id);
  setTimeout(()=>{st.ping=false;const v=d.on?Math.round(3+Math.random()*(d.ty==='cctv'?38:18)):-1;st.lat.push(v);st.lat=st.lat.slice(-24);if(d.on)st.seen=Date.now();
    if(view==='dashboard'&&curPg==='set'&&setTab==='dev'){refreshDev(id);const el=document.querySelector(`.dv[data-dev="${CSS.escape(id)}"]`);if(el)safe(()=>{if(M)M.animate(el.querySelector('.dvi'),{scale:[1,1.25,1]},{duration:.4})})}res()},d.on?260+Math.random()*420:1500)})}
async function pingAll(){for(const d of CFG.dev.filter(d=>devF==='all'||d.ty===devF)){ping(d.id);await new Promise(r=>setTimeout(r,90))}setTimeout(()=>{if(curPg==='set'&&setTab==='dev')renderSet()},1700)}
setInterval(()=>{if(!hbOn)return;CFG.dev.forEach((d,i)=>setTimeout(()=>ping(d.id),i*60))},10000);
CFG.dev.forEach(d=>{for(let i=0;i<8;i++)DS[d.id].lat.push(d.on?Math.round(3+Math.random()*25):-1)});
/* modal */
function devForm(d,isNew){const ty=d.ty;const f=[fld(t('f_id'),inp('id',d.id,'text',isNew?'':'readonly'),'id'),fld(t('f_name'),inp('name',d.name),'name'),
  fld(t('f_type'),isNew?sel('ty',ty,[['cctv',t('d_cctv')],['reader',t('d_reader')],['scanner',t('d_scanner')],['gate',t('d_gate')],['server',t('d_server')]]):`<input value="${esc(t('d_'+ty))}" readonly>`),fld(t('f_gate'),sel('gate',d.gate,GATES_ALL.map(g=>[g,g])))];
  if(ty==='cctv')f.push(fld(t('f_rtsp'),inp('rtsp',d.rtsp||'rtsp://','text','spellcheck="false"'),'rtsp'),fld(t('f_user'),inp('user',d.user||'')),fld(t('f_pass'),secret('pass',d.pass||'','mpass')),fld(t('f_res'),sel('res',d.res||'1080p',[['2160p','4K'],['1080p','1080p'],['720p','720p']])),fld(t('f_fps'),inp('fps',d.fps||15,'number','min="1" max="60"')),`<div class="sf row"><span>${esc(t('f_anpr'))}</span>${tog('anpr',d.anpr)}</div>`);
  if(ty==='reader')f.push(fld(t('f_ip'),inp('ip',d.ip||''),'ip'),fld(t('f_port'),inp('port',d.port||7001,'number')),fld(t('f_key'),secret('key',d.key||'','mkey')),fld(t('f_tid'),inp('tid',d.tid||'')),fld(t('f_prov'),sel('prov',d.prov||'Multi-applet SAM',[['Multi-applet SAM','Multi-applet SAM'],['Mandiri SAM','Mandiri SAM'],['BCA SAM','BCA SAM']])));
  if(ty==='scanner')f.push(fld(t('f_ip'),inp('ip',d.ip||''),'ip'),fld(t('f_port'),inp('port',d.port||9100,'number')),fld(t('f_mode'),sel('mode',d.mode||'QR',[['QR','QR'],['QR+Barcode','QR + Barcode']])));
  if(ty==='gate')f.push(fld(t('f_ip'),inp('ip',d.ip||''),'ip'),fld(t('f_relay'),inp('relay',d.relay||1,'number','min="1" max="8"')),fld(t('f_open'),inp('open',d.open||8,'number','min="2" max="60"')));
  if(ty==='server')f.push(fld(t('f_url'),inp('url',d.url||'http://'),'url'),fld(t('f_key'),secret('key',d.key||'','mkey')));
  return f.join('')}
let editing=null;
function openDlg(id){const isNew=!id;const d=isNew?{id:'',ty:'cctv',name:'',gate:'IN-1',on:true}:JSON.parse(JSON.stringify(CFG.dev.find(x=>x.id===id)));editing={d,isNew};
  $('#dlgT').textContent=isNew?t('d_add'):t('d_edit')+' · '+d.id;$('#dlgF').innerHTML=devForm(d,isNew);$('#dlg').hidden=false;safe(()=>{if(M)M.animate('#dlg .dlgb',{opacity:[0,1],scale:[.94,1]},{type:'spring',bounce:.3,duration:.5})});setTimeout(()=>{const f=$('#dlgF input:not([readonly])');f&&f.focus()},50)}
function closeDlg(){$('#dlg').hidden=true;editing=null}
function readForm(box){const o={};box.querySelectorAll('[data-k]').forEach(i=>{o[i.dataset.k]=i.type==='number'?+i.value:i.value.trim()});box.querySelectorAll('[data-tg]').forEach(b=>o[b.dataset.tg]=b.classList.contains('on'));return o}
function saveDlg(){const box=$('#dlgF'),v=readForm(box),d=editing.d;Object.assign(d,v);const errs={};
  if(!d.id)errs.id=t('e_req');else if(editing.isNew&&CFG.dev.some(x=>x.id===d.id))errs.id=t('e_dup');if(!d.name)errs.name=t('e_req');
  if(d.ty==='cctv'&&!/^rtsps?:\/\/[^\s]+$/i.test(d.rtsp||''))errs.rtsp=t('e_rtsp');
  if((d.ty==='reader'||d.ty==='gate'||d.ty==='scanner')&&!/^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(d.ip||''))errs.ip=t('e_ip');
  if(d.ty==='server'&&!/^https?:\/\/[^\s]+$/i.test(d.url||''))errs.url=t('e_url');
  box.querySelectorAll('.ferr').forEach(e=>e.textContent=errs[e.dataset.e]||'');if(Object.keys(errs).length){safe(()=>{if(M)M.animate('#dlg .dlgb',{x:[-8,8,-5,5,0]},{duration:.4})});return}
  if(editing.isNew){CFG.dev.push(d);DS[d.id]={lat:[],seen:Date.now(),ping:false}}else{const i=CFG.dev.findIndex(x=>x.id===d.id);CFG.dev[i]=d}
  closeDlg();saveCfg(true);renderSet();ping(d.id)}
/* events */
document.addEventListener('click',async e=>{const tg=e.target.closest('[data-tg]');
  if(tg){tg.classList.toggle('on');tg.setAttribute('aria-checked',tg.classList.contains('on'));const k=tg.dataset.tg;
    if(k==='hb'){hbOn=tg.classList.contains('on');return}if(tg.closest('#dlgF'))return;
    if(k==='toast')CFG.pers.toast=tg.classList.contains('on');else if(k==='qris.on')CFG.pay.qris.on=tg.classList.contains('on');else if(k==='qrm.on')CFG.pay.qrm.on=tg.classList.contains('on');else if(k==='qrm.dyn')CFG.pay.qrm.dyn=tg.classList.contains('on');else if(k.startsWith('bank.'))CFG.pay.banks[+k.split('.')[1]].on=tg.classList.contains('on');return}
  const st=e.target.closest('#setTabs button');if(st){setTab=st.dataset.st;renderSet();return}
  const df=e.target.closest('[data-df]');if(df){devF=df.dataset.df;renderSet();return}
  const ac=e.target.closest('[data-acc]');if(ac){CFG.pers.acc=ac.dataset.acc;applyPers();renderSet();return}
  const rv=e.target.closest('[data-rev]');if(rv){const box=rv.closest('.sec2'),i=box.querySelector('input');reveal[rv.dataset.rev]=!reveal[rv.dataset.rev];i.type=reveal[rv.dataset.rev]?'text':'password';rv.innerHTML=reveal[rv.dataset.rev]?EYO:EYE;return}
  const cp=e.target.closest('[data-cp]');if(cp){const v=cp.closest('.sec2').querySelector('input').value;try{await navigator.clipboard.writeText(v);note(t('copied'))}catch(_){}return}
  const ev=e.target.closest('[data-env]');if(ev){CFG.pay.env=ev.dataset.env;renderSet();return}
  if(e.target.closest('#pingAll')){pingAll();return}if(e.target.closest('#devAdd')){openDlg(null);return}
  const dp=e.target.closest('[data-dping]');if(dp){ping(dp.dataset.dping);return}
  const de=e.target.closest('[data-dedit]');if(de){openDlg(de.dataset.dedit);return}
  const dd=e.target.closest('[data-ddel]');if(dd){const id=dd.dataset.ddel;if(dd.dataset.sure){CFG.dev=CFG.dev.filter(x=>x.id!==id);saveCfg(true);renderSet()}else{dd.dataset.sure=1;dd.textContent=t('d_del')+'?';dd.classList.add('warn');setTimeout(()=>{if(dd.isConnected){delete dd.dataset.sure;dd.textContent='✕';dd.classList.remove('warn')}},2500)}return}
  if(e.target.closest('#dlgX')||e.target.id==='dlg'){closeDlg();return}if(e.target.closest('#dlgOk')){saveDlg();return}
  if(e.target.closest('#beTest')){beTest();return}
  const bt=e.target.closest('[data-btest]');if(bt){const i=+bt.dataset.btest,el=$('#bres'+i);el.innerHTML=`<span class="spin"></span>`;setTimeout(()=>{const ok=CFG.pay.banks[i].on;el.innerHTML=ok?`<span class="ev out">✓ ${esc(t('y_okk'))} · ${Math.round(80+Math.random()*160)} ms · ${esc(t(CFG.pay.env==='prod'?'y_prod':'y_sand'))}</span>`:`<span class="ev bad">${esc(t('b_fail'))}</span>`},900);return}
  if(e.target.closest('#cfgSave')){collectSet();saveCfg(true);renderSet();return}
  if(e.target.closest('#cfgReset')){const keepDev=null;CFG=defCfg();CFG.dev.forEach(d=>{if(!DS[d.id])DS[d.id]={lat:[],seen:Date.now(),ping:false}});saveCfg(true);renderSet();return}
  if(e.target.closest('#cfgExp')){collectSet();const js=JSON.stringify(CFG,null,2);try{await navigator.clipboard.writeText(js);note(t('st_copied'))}catch(_){const ta=$('#cfgTxt');ta.style.display='block';ta.value=js;ta.select()}return}});
document.addEventListener('change',e=>{const i=e.target.closest('[data-sec="pers"] [data-k]');if(!i)return;const k=i.dataset.k;
  if(k==='lang'){L=i.value;store.set('gp_lang',L);applyLang();return}
  if(k==='theme'){CFG.pers.theme=i.value;if(i.value==='auto'){root.classList.remove('gp-dark','gp-light');store.del('gp_theme')}else{setTheme(i.value);store.set('gp_theme',i.value)}paintTheme();drawTraffic();drawRevH()}
  else if(k==='acc'){CFG.pers.acc=i.value}else CFG.pers[k]=i.value;applyPers();if(k!=='site'&&k!=='name')renderSet()});
document.addEventListener('input',e=>{const i=e.target.closest('[data-sec="pers"] [data-k="site"],[data-sec="pers"] [data-k="name"]');if(i){CFG.pers[i.dataset.k]=i.value;applyPers();const pv=$('.pvtop em');if(pv&&i.dataset.k==='site')pv.textContent=i.value}});
document.addEventListener('keydown',e=>{if(!$('#dlg').hidden){if(e.key==='Escape')closeDlg();if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();saveDlg()}}});
function collectSet(){const B=$('#setB');if(!B)return;const be=B.querySelector('[data-sec="be"]');if(be){const v=readForm(be);Object.assign(CFG.be,v)}
  const qm=B.querySelector('[data-sec="qrm"]');if(qm){const v=readForm(qm);CFG.pay.qrm.ttl=v.ttl;CFG.pay.qrm.rate=v.rate}const q=B.querySelector('[data-sec="qris"]');if(q){const v=readForm(q);CFG.pay.qris.nmid=v.nmid;CFG.pay.qris.merchant=v.merchant;CFG.pay.qris.mdr=v.mdr}
  B.querySelectorAll('[data-bank]').forEach(c=>{const v=readForm(c),bk=CFG.pay.banks[+c.dataset.bank];bk.mid=v.mid;bk.key=v.key})}
async function beTest(){collectSet();const E=CFG.be;const steps=$$('#tsteps .ts');steps.forEach(s=>{s.className='ts';s.querySelector('b').textContent=''});
  const okUrl=/^https?:\/\/[^\s]+$/.test(E.api),okWs=/^wss?:\/\/[^\s]+$/.test(E.ws);const ok=[okUrl,okUrl&&E.api.startsWith('https'),okUrl&&E.token.length>=16,okUrl&&okWs];
  for(let i=0;i<steps.length;i++){steps[i].classList.add('run');await new Promise(r=>setTimeout(r,550+Math.random()*350));steps[i].classList.remove('run');steps[i].classList.add(ok[i]?'ok':'fail');
    steps[i].querySelector('b').textContent=ok[i]?(i===3?Math.round(28+Math.random()*60)+' ms':'✓'):(i===0?t('e_url'):i===3?t('e_ws'):t('b_fail'));if(!ok[i])break}
  note(ok.every(Boolean)?t('b_ok'):t('b_fail'),!ok.every(Boolean))}
applyPers();
const waDigits=s=>{let d=String(s||'').replace(/\D/g,'');if(d.startsWith('0'))d='62'+d.slice(1);return d};
const waFmt=d=>d?'+'+d.slice(0,2)+' '+d.slice(2,5)+'-'+d.slice(5,9)+(d.length>9?'-'+d.slice(9):''):'—';
function renderContact(){const C=CFG.contact,d=waDigits(C.wa);
  $$('[data-ct="wa-link"]').forEach(a=>a.href='https://wa.me/'+d+'?text='+encodeURIComponent(t('ct_msg')));
  $$('[data-ct="wa-num"]').forEach(e=>e.textContent=waFmt(d));$$('[data-ct="mail"]').forEach(e=>e.textContent=C.email);
  $$('[data-ct="mail-link"]').forEach(a=>a.href='mailto:'+C.email+'?subject='+encodeURIComponent('GetPark · '+(CFG.pers.site||'')));$$('[data-ct="hours"]').forEach(e=>e.textContent=C.hours)}
renderContact();
document.addEventListener('click',async e=>{const b=e.target.closest('[data-cpt]');if(!b)return;const v=b.dataset.cpt==='wa'?waFmt(waDigits(CFG.contact.wa)):CFG.contact.email;try{await navigator.clipboard.writeText(v);note(t('copied'))}catch(_){}});
document.addEventListener('input',e=>{const i=e.target.closest('[data-sec="contact"] [data-k]');if(!i)return;CFG.contact[i.dataset.k]=i.dataset.k==='wa'?waDigits(i.value):i.value.trim();
  const er=i.closest('.sf').querySelector('.ferr');if(er){let m='';if(i.dataset.k==='wa'&&!/^62\d{8,13}$/.test(waDigits(i.value)))m=t('e_wa');if(i.dataset.k==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()))m=t('lg_err_e');er.textContent=m}renderContact()});
