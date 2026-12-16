import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,addDoc,setDoc,updateDoc,deleteDoc,query,orderBy,limit,serverTimestamp,getCountFromServer} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const cfg=(window.MPREC||{}).firebase||{},S=document.body.dataset.p,$=s=>document.querySelector(s),app=$('#app');
const h=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.documentElement.dataset.t=localStorage.getItem('t')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const R={sysadmin:'System Administrator',commissioner:'Election Commissioner',returning:'Returning Officer',voter_officer:'Voter Registration Officer',candidate_officer:'Candidate Officer',complaints_officer:'Complaints Officer',observer:'Observer / Auditor'};
const ST={
voters:{t:'Voters',c:'voters',w:['voter_officer'],f:[['name','Full name'],['regNo','Registration number'],['class','Class'],['year','Year of study'],['phone','Phone'],['status','Status','s',['Pending','Verified','Rejected']]],cols:['name','regNo','class','status']},
candidates:{t:'Candidates',c:'candidates',w:['candidate_officer'],f:[['name','Full name'],['candidateId','Candidate ID'],['position','Position contested'],['class','Class'],['year','Year of study'],['bio','Biography','a'],['manifesto','Manifesto','a'],['status','Application status','s',['Submitted','Under Review','Approved','Rejected']]],cols:['name','candidateId','position','status']},
positions:{t:'Positions',c:'positions',w:[],f:[['name','Position name'],['seats','Seats','n']],cols:['name','seats']},
elections:{t:'Elections',c:'elections',w:[],f:[['name','Election name'],['status','Stage','s',['Draft','Registration','Nomination','Campaign','Voting','Counting','Closed']],['regStart','Registration opens','d'],['regEnd','Registration closes','d'],['nomEnd','Nominations close','d'],['campStart','Campaign starts','d'],['campEnd','Campaign ends','d'],['electionDay','Election day','d'],['appealsEnd','Appeals close','d']],cols:['name','status','electionDay']},
results:{t:'Results',c:'results',w:['returning'],f:[['election','Election'],['position','Position'],['candidate','Candidate'],['votes','Votes','n'],['status','Status','s',['Provisional','Under Verification','Official']]],cols:['position','candidate','votes','status']},
complaints:{t:'Complaints',c:'complaints',w:['complaints_officer'],f:[['ref','Reference number'],['name','Complainant'],['regNo','Registration number'],['subject','Subject'],['details','Details','a'],['status','Status','s',['Received','In Review','Resolved','Rejected']],['decision','Decision','a']],cols:['ref','subject','name','status']},
announcements:{t:'Announcements',c:'announcements',w:[],f:[['title','Title'],['type','Type','s',['Notice','Nomination','Guideline','Schedule change','Results']],['body','Message','a'],['state','State','s',['Draft','Published']]],cols:['title','type','state']},
audit:{t:'Audit logs',c:'auditLogs',ro:1,f:[],cols:['createdAt','email','action','col','docId']},
users:{t:'Roles & users',c:'admins',only:1,id:'uid',f:[['uid','Auth UID (Firebase Authentication)'],['name','Name'],['email','Email'],['role','Role','s',Object.keys(R)],['active','Active','s',['true','false']]],cols:['name','email','role','active']},
settings:{t:'Settings',c:'settings',single:'main',w:[],f:[['electionName','Election name'],['electionDate','Election date and time','dt'],['contactEmail','Contact email']]}};
const NAV=[['dashboard','Overview'],['voters','Voters'],['candidates','Candidates'],['positions','Positions'],['elections','Elections'],['results','Results'],['complaints','Complaints'],['announcements','Announcements'],['reports','Reports'],['audit','Audit logs'],['users','Roles & users'],['settings','Settings']];
if(!cfg.projectId){app.innerHTML='<div class=w><p class=nt>Add your Firebase web config in config/firebase-config.js first.</p></div>'}
else{
const auth=getAuth(initializeApp(cfg)),db=getFirestore(auth.app);let me;
const can=k=>{const c=ST[k];return !c.ro&&(c.only?me.role==='sysadmin':['sysadmin','commissioner'].includes(me.role)||(c.w||[]).includes(me.role))};
const fmt=v=>v&&v.toDate?v.toDate().toLocaleString():h(v);
const bd=v=>`<span class="bd${/^(Approved|Verified|Official|Resolved|Published|true)$/.test(v)?' ok':/^(Rejected|false)$/.test(v)?' no':''}">${h(v)}</span>`;
const LB={createdAt:'When',email:'Admin',action:'Action',col:'Collection',docId:'Document'};
const lab=(c,k)=>(c.f.find(x=>x[0]===k)||[])[1]||LB[k]||k;
const log=(action,col,docId)=>addDoc(collection(db,'auditLogs'),{uid:me.uid,email:me.email,role:me.role,action,col,docId,createdAt:serverTimestamp()});
const draw=(t,i)=>{app.innerHTML=`<header><div class=w><a class=lg href=dashboard.html><b>MPREC</b><small>Admin Control Center</small></a><nav><span style="font-size:.8rem">${h(me.name||me.email)} · ${R[me.role]||h(me.role)}</span><button id=so>Sign out</button></nav></div></header><div class=ad><aside>${NAV.map(([s,l])=>`<a href=${s}.html${s===S?' aria-current=page':''}>${l}</a>`).join('')}</aside><main><h1>${t}</h1>${i}</main></div>`;$('#so').onclick=()=>signOut(auth)};
const fields=(c,row={},ro)=>c.f.map(([k,l,t,o])=>{const v=row[k]??'',a=`name=${k}${ro?' disabled':''}`;return `<label>${l}${t==='a'?`<textarea ${a}>${h(v)}</textarea>`:t==='s'?`<select ${a}>${o.map(x=>`<option${String(v)===String(x)?' selected':''}>${h(x)}</option>`).join('')}</select>`:`<input ${a} type=${{d:'date',n:'number',dt:'datetime-local'}[t]||'text'} value="${h(v)}">`}</label>`}).join('');
const collect=(c,r)=>Object.fromEntries(c.f.map(([k,,t])=>{const v=r.querySelector(`[name=${k}]`).value;return [k,t==='n'?Number(v):k==='active'?v==='true':v]}));
const rowsOf=async(col,n=300)=>(await getDocs(query(collection(db,col),orderBy('createdAt','desc'),limit(n)))).docs.map(d=>({id:d.id,...d.data()}));
async function csv(col){const rows=(await getDocs(collection(db,col))).docs.map(d=>({id:d.id,...d.data()})),ks=[...new Set(rows.flatMap(Object.keys))],e=v=>'"'+String(v&&v.toDate?v.toDate().toISOString():v??'').replace(/"/g,'""')+'"';
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[ks.join(','),...rows.map(r=>ks.map(k=>e(r[k])).join(','))].join('\n')],{type:'text/csv'}));a.download=col+'.csv';a.click();log('export',col,'-')}
function dlg(k,row){const c=ST[k],d=document.createElement('dialog');d.innerHTML=`<form class=f>${fields(c,row)}<p><button class=btn>Save</button> <button type=button class="btn o2" id=cx>Cancel</button></p></form>`;document.body.append(d);d.showModal();
if(row&&c.id)d.querySelector(`[name=${c.id}]`).disabled=true;$('#cx').onclick=()=>d.remove();
d.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=collect(c,e.target);try{let id;
if(row){id=row.id;await updateDoc(doc(db,c.c,id),{...v,updatedAt:serverTimestamp()})}
else if(c.id){id=v[c.id];await setDoc(doc(db,c.c,id),{...v,createdAt:serverTimestamp()})}
else id=(await addDoc(collection(db,c.c),{...v,createdAt:serverTimestamp()})).id;
await log(row?'update':'create',c.c,id);location.reload()}catch(x){alert('Not saved: '+x.message)}}}
async function table(k){const c=ST[k],w=can(k);let rows;try{rows=await rowsOf(c.c)}catch(x){return draw(c.t,`<p class=nt>Could not load: ${h(x.message)}</p>`)}
draw(c.t,`<p class=bar><input id=q placeholder="Search" aria-label=Search>${w?'<button class=btn id=add>Add</button>':''}<button class="btn o2" id=ex>Export CSV</button></p><div style="overflow-x:auto"><table><thead><tr>${c.cols.map(x=>`<th>${lab(c,x)}</th>`).join('')}<th></th></tr></thead><tbody id=tb></tbody></table></div>`);
const paint=()=>{const q=$('#q').value.toLowerCase();$('#tb').innerHTML=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(q)).map(r=>`<tr>${c.cols.map(x=>`<td>${c.f.find(f=>f[0]===x&&f[2]==='s')?bd(r[x]):fmt(r[x])}</td>`).join('')}<td>${w&&r.id!==me.uid?`<button class="btn sm o2" data-e=${r.id}>Edit</button> <button class="btn sm o2" data-d=${r.id}>Delete</button>`:''}</td></tr>`).join('')||`<tr><td colspan=9>Nothing here yet.</td></tr>`};
paint();$('#q').oninput=paint;$('#ex').onclick=()=>csv(c.c);if(w)$('#add').onclick=()=>dlg(k);
$('#tb').onclick=async e=>{const id=e.target.dataset.e||e.target.dataset.d;if(!id)return;if(e.target.dataset.e)dlg(k,rows.find(r=>r.id===id));else if(confirm('Delete this record? This is logged.')){await deleteDoc(doc(db,c.c,id));await log('delete',c.c,id);location.reload()}}}
async function single(k){const c=ST[k],ref=doc(db,c.c,c.single),w=can(k),s=await getDoc(ref);draw(c.t,`<form class=f id=sf>${fields(c,s.exists()?s.data():{},!w)}${w?'<button class=btn>Save</button>':''}<p id=msg></p></form>`);
$('#sf').onsubmit=async e=>{e.preventDefault();await setDoc(ref,{...collect(c,e.target),updatedAt:serverTimestamp()},{merge:true});await log('update',c.c,c.single);$('#msg').textContent='Saved.'}}
async function dash(){const n=async c=>{try{return (await getCountFromServer(collection(db,c))).data().count}catch{return '-'}};
const cards=[['Voters','voters'],['Candidates','candidates'],['Complaints','complaints'],['Announcements','announcements']];const vals=await Promise.all(cards.map(x=>n(x[1])));let lg=[];try{lg=await rowsOf('auditLogs',10)}catch{}
draw('Overview',`<ul class=g>${cards.map((x,i)=>`<li class=c><div class=st>${vals[i]}</div>${x[0]}</li>`).join('')}</ul><p class=nt>Online voting is not enabled. It needs an independent security review and institutional approval first.</p><h2>Recent activity</h2><table><tr><th>When</th><th>Admin</th><th>Action</th><th>Record</th></tr>${lg.map(r=>`<tr><td>${fmt(r.createdAt)}</td><td>${h(r.email)}</td><td>${h(r.action)}</td><td>${h(r.col)}/${h(r.docId)}</td></tr>`).join('')||'<tr><td colspan=4>No activity yet.</td></tr>'}</table>`)}
function reports(){const L=[['Voter registration report','voters'],['Candidate nomination report','candidates'],['Results report','results'],['Complaints report','complaints'],['Election officer activity report','auditLogs']];
draw('Reports',`<p>CSV files open directly in Excel. For PDF, use Print and choose Save as PDF.</p><ul class=g>${L.map(x=>`<li class=c>${x[0]}<br><button class="btn sm" data-c=${x[1]}>Download CSV</button></li>`).join('')}</ul><p><button class="btn o2" onclick=print()>Print / Save as PDF</button></p>`);
document.querySelector('ul.g').onclick=e=>e.target.dataset.c&&csv(e.target.dataset.c)}
function loginUI(){const e=new URLSearchParams(location.search).get('e');app.innerHTML=`<section><div class=w><h1>MPREC Admin</h1>${e?'<p class=nt>This account is not an active admin.</p>':''}<form class=f id=lf><label>Email<input type=email name=em required></label><label>Password<input type=password name=pw required></label><button class=btn>Sign in</button><p id=er></p></form></div></section>`;
$('#lf').onsubmit=async x=>{x.preventDefault();try{await signInWithEmailAndPassword(auth,x.target.em.value,x.target.pw.value)}catch{$('#er').textContent='Wrong email or password.'}}}
onAuthStateChanged(auth,async u=>{
if(!u){S==='login'?loginUI():location.href='login.html';return}
const s=await getDoc(doc(db,'admins',u.uid));
if(!s.exists()||s.data().active!==true){await signOut(auth);location.href='login.html?e=1';return}
me={uid:u.uid,email:u.email,...s.data()};
if(S==='login'){location.href='dashboard.html';return}
if(S==='dashboard')dash();else if(S==='reports')reports();else{const c=ST[S];if(c.only&&me.role!=='sysadmin')draw(c.t,'<p class=nt>Only the System Administrator can open this page.</p>');else c.single?single(S):table(S)}})}
