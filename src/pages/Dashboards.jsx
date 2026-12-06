import {useContext,useEffect,useState} from 'react';import {Link} from 'react-router-dom';import api,{errMsg} from '../api.js';import {Ctx} from '../ctx.js';import {money,Stars,usePoll,PK_CITIES} from '../ui.jsx';
const STEPS=['pending','accepted','in_progress','completed'];
const Track=({s})=>s==='cancelled'?<span className="pill red">cancelled</span>:<div className="track">{STEPS.map((x,i)=><span key={x} className={i<=STEPS.indexOf(s)?'on':''}>{x.replace('_',' ')}</span>)}</div>;

// ================= CUSTOMER =================
function BookingCard({b,act}){
 const [m,setM]=useState('easypaisa'),[rt,setRt]=useState(5),[cm,setCm]=useState('');
 return(<div className="card glass pad bk"><div className="between"><h3>{b.serviceName}</h3><b>{money(b.price)}</b></div>
  <p>👤 {b.provider?.name} · 📞 {b.provider?.phone}<br/>📅 {b.date} at {b.time}<br/>📍 {b.address}, {b.city}</p><Track s={b.status}/>
  <div className="row wrap">{!b.paid&&b.status!=='cancelled'&&<><select className="inp sm" value={m} onChange={e=>setM(e.target.value)}><option value="easypaisa">Easypaisa</option><option value="jazzcash">JazzCash</option><option value="card">Card</option><option value="cash">Cash</option></select>
   <button className="btn sm" onClick={()=>act(()=>api.post(`/bookings/${b._id}/pay`,{method:m}))}>Pay (demo)</button></>}{b.paid&&<span className="pill">Paid · {b.paymentMethod}</span>}
   {['pending','accepted'].includes(b.status)&&<button className="btn ghost sm" onClick={()=>act(()=>api.patch(`/bookings/${b._id}/cancel`))}>Cancel</button>}
   <button className="btn ghost sm" onClick={()=>{const message=prompt('Describe your issue');if(message)act(()=>api.post('/complaints',{bookingId:b._id,subject:b.serviceName,message}))}}>Report issue</button></div>
  {b.status==='completed'&&!b.reviewed&&<div className="row wrap"><select className="inp sm" value={rt} onChange={e=>setRt(e.target.value)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
   <input className="inp" placeholder="Write a review" value={cm} onChange={e=>setCm(e.target.value)}/><button className="btn sm" onClick={()=>act(()=>api.post(`/bookings/${b._id}/review`,{rating:rt,comment:cm}))}>Submit</button></div>}</div>)}
export function MyBookings(){
 const {t}=useContext(Ctx);const [list,setList]=useState([]),[msg,setMsg]=useState('');
 const load=()=>api.get('/bookings/mine').then(r=>setList(r.data)).catch(()=>{});usePoll(load);
 const act=async fn=>{try{const r=await fn();setMsg(r.data.message||'Done');load()}catch(e){setMsg(errMsg(e))}};
 return(<section className="container pad-lg"><h1>{t('myBookings')}</h1>{msg&&<p className="note">{msg}</p>}<div className="grid2">{list.map(b=><BookingCard key={b._id} b={b} act={act}/>)}</div>
  {!list.length&&<p>No bookings yet. <Link to="/services">Browse services</Link></p>}</section>)}
export function Profile(){
 const {user,login,lang,setLang}=useContext(Ctx);const [f,setF]=useState({name:user.name,phone:user.phone||'',city:user.city||'Karachi',address:user.address||''});const [m,setM]=useState('');
 const sub=async e=>{e.preventDefault();try{const r=await api.put('/auth/me',{...f,language:lang});login(localStorage.getItem('token'),r.data.user);setM('Saved ✅')}catch(x){setM(errMsg(x))}};
 return(<section className="container pad-lg narrow"><form className="card glass pad form" onSubmit={sub}><h1>Profile</h1><p>{user.email} · <b>{user.role}</b></p>
  <input className="inp" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><input className="inp" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/>
  <select className="inp" value={f.city} onChange={e=>setF({...f,city:e.target.value})}>{PK_CITIES.map(c=><option key={c}>{c}</option>)}</select><input className="inp" value={f.address} onChange={e=>setF({...f,address:e.target.value})}/>
  <select className="inp" value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English</option><option value="ur">اردو</option></select><button className="btn">Save</button>{m&&<p className="note">{m}</p>}</form></section>)}

// ================= PANEL LAYOUT (provider + admin) =================
function Panel({cls,tabs,tab,setTab,children}){const {user,logout}=useContext(Ctx);
 return(<div className={'panel '+cls}><aside className="side"><div className="logo">DASTAK<small>{cls}</small></div>{tabs.map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}
  <div className="grow"/><small>{user.name}</small><button onClick={logout}>Logout</button><Link to="/">← Website</Link></aside><main className="main">{children}</main></div>)}
const Tbl=({head,rows})=><div className="scroll"><table className="tbl"><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;

// ================= PROVIDER =================
export function Provider(){
 const {user}=useContext(Ctx);const [tab,setTab]=useState('req'),[jobs,setJobs]=useState([]),[earn,setEarn]=useState(null),[msg,setMsg]=useState('');
 const load=()=>{api.get('/provider/bookings').then(r=>setJobs(r.data)).catch(()=>{});api.get('/provider/earnings').then(r=>setEarn(r.data)).catch(()=>{})};usePoll(load);
 const set=async(id,status)=>{try{await api.patch(`/provider/bookings/${id}/status`,{status});setMsg('');load()}catch(e){setMsg(errMsg(e))}};
 const by=a=>jobs.filter(j=>a.includes(j.status));
 const Job=({j})=><div className="job"><div className="between"><b>{j.serviceName}</b><span className="pill">{j.status.replace('_',' ')}</span></div>
  <p>👤 {j.customer?.name} · 📞 {j.customer?.phone}<br/>📍 {j.address}, {j.city}<br/>📅 {j.date} · {j.time} · {money(j.price)} {j.paid&&'· PAID'}{j.note&&<><br/>📝 {j.note}</>}</p>
  <div className="row">{j.status==='pending'&&<><button className="btn sm" onClick={()=>set(j._id,'accepted')}>Accept</button><button className="btn ghost sm" onClick={()=>set(j._id,'cancelled')}>Reject</button></>}
   {j.status==='accepted'&&<button className="btn sm" onClick={()=>set(j._id,'in_progress')}>Start job</button>}{j.status==='in_progress'&&<button className="btn sm" onClick={()=>set(j._id,'completed')}>Mark completed</button>}</div></div>;
 const List=({a})=>by(a).length?by(a).map(j=><Job key={j._id} j={j}/>):<p>Nothing here.</p>;
 return(<Panel cls="provider" tab={tab} setTab={setTab} tabs={[['req','New requests'],['act','Active jobs'],['done','Completed'],['earn','Earnings']]}>
  <h1>Provider Dashboard <Stars v={user.rating}/></h1>{user.status!=='approved'&&<p className="note">Your account is <b>{user.status}</b>. You can accept jobs after admin approval.</p>}{msg&&<p className="err">{msg}</p>}
  {tab==='req'&&<List a={['pending']}/>}{tab==='act'&&<List a={['accepted','in_progress']}/>}{tab==='done'&&<List a={['completed','cancelled']}/>}
  {tab==='earn'&&earn&&<><div className="stats"><div className="stat"><small>Gross</small><b>{money(earn.gross)}</b></div><div className="stat"><small>Platform fee (10%)</small><b>{money(earn.fee)}</b></div><div className="stat"><small>Net earnings</small><b>{money(earn.net)}</b></div></div>
   <Tbl head={['Job','Date','Method','Txn','Amount']} rows={earn.list.map(p=>[p.booking?.serviceName,p.booking?.date,p.method,p.txnId,money(p.amount)])}/></>}</Panel>)}

// ================= ADMIN =================
const useList=p=>{const [d,setD]=useState(null);const load=()=>api.get(p).then(r=>setD(r.data)).catch(()=>setD([]));useEffect(()=>{load()},[p]);return [d||[],load]};
const run=async(fn,reload)=>{try{await fn();reload()}catch(e){alert(errMsg(e))}};
function Overview(){const [s,setS]=useState({});useEffect(()=>{api.get('/admin/stats').then(r=>setS(r.data))},[]);
 const c=[['Customers',s.customers],['Providers',s.providers],['Pending providers',s.pendingProviders],['Bookings',s.bookings],['Open complaints',s.openComplaints],['Gross payments',money(s.gross)],['Revenue (10%)',money(s.revenue)]];
 return <div className="stats">{c.map(([k,v])=><div className="stat" key={k}><small>{k}</small><b>{v??'-'}</b></div>)}</div>}
function Users({role}){const [d,load]=useList('/admin/users?role='+role);
 return <Tbl head={['Name','Email','City','Status','Details','Action']} rows={d.map(u=>[u.name,u.email,u.city,u.blocked?'blocked':u.status,role==='provider'?`${u.serviceSlug} · CNIC ${u.cnic} · ${(u.documents||[]).join(' ')}`:u.phone,
  <>{role==='provider'&&u.status!=='approved'&&<button className="btn sm" onClick={()=>run(()=>api.patch(`/admin/providers/${u._id}/status`,{status:'approved'}),load)}>Approve</button>}
  {role==='provider'&&u.status!=='rejected'&&<button className="btn ghost sm" onClick={()=>run(()=>api.patch(`/admin/providers/${u._id}/status`,{status:'rejected'}),load)}>Reject</button>}
  <button className="btn ghost sm" onClick={()=>run(()=>api.patch(`/admin/users/${u._id}/block`,{blocked:!u.blocked}),load)}>{u.blocked?'Unblock':'Block'}</button></>])}/>}
function Svcs(){const [d,load]=useList('/admin/services');const E={name:'',nameUr:'',category:'repair',price:'',image:'',description:'',keywords:''};const [f,setF]=useState(E),[id,setId]=useState('');
 const sub=async e=>{e.preventDefault();await run(()=>id?api.put('/admin/services/'+id,f):api.post('/admin/services',f),load);setF(E);setId('')};const up=k=>e=>setF({...f,[k]:e.target.value});
 return <><form className="aform" onSubmit={sub}><input placeholder="Name" required value={f.name} onChange={up('name')}/><input placeholder="Urdu name" value={f.nameUr} onChange={up('nameUr')}/>
  <select value={f.category} onChange={up('category')}>{['repair','cleaning','installation','homecare','health','beauty','tutoring'].map(c=><option key={c}>{c}</option>)}</select><input type="number" placeholder="Price" required value={f.price} onChange={up('price')}/>
  <input placeholder="Image path /images/x.jpg" value={f.image} onChange={up('image')}/><input placeholder="Description" value={f.description} onChange={up('description')}/><input placeholder="keywords, comma" value={f.keywords} onChange={up('keywords')}/><button className="btn sm">{id?'Update':'Add'} service</button></form>
  <Tbl head={['Name','Category','Price','Action']} rows={d.map(s=>[s.name,s.category,money(s.price),<><button className="btn ghost sm" onClick={()=>{setId(s._id);setF({...s,keywords:(s.keywords||[]).join(', ')})}}>Edit</button>
   <button className="btn ghost sm" onClick={()=>confirm('Delete?')&&run(()=>api.delete('/admin/services/'+s._id),load)}>Delete</button></>])}/></>}
const Books=()=>{const [d]=useList('/admin/bookings');return <Tbl head={['Service','Customer','Provider','Date','City','Status','Paid']} rows={d.map(b=>[b.serviceName,b.customer?.name,b.provider?.name,b.date,b.city,b.status,b.paid?'yes':'no'])}/>};
const Pays=()=>{const [d]=useList('/admin/payments');return <Tbl head={['Txn','Customer','Provider','Method','Amount']} rows={d.map(p=>[p.txnId,p.customer?.name,p.provider?.name,p.method,money(p.amount)])}/>};
function Comps(){const [d,load]=useList('/admin/complaints');return <Tbl head={['From','Subject','Message','Status','Action']} rows={d.map(c=>[`${c.user?.name} (${c.user?.role})`,c.subject,c.message,c.status,
 c.status==='open'&&<button className="btn sm" onClick={()=>{const reply=prompt('Reply / resolution');if(reply!==null)run(()=>api.patch('/admin/complaints/'+c._id,{reply}),load)}}>Resolve</button>])}/>}
function Revs(){const [d,load]=useList('/admin/reviews');return <Tbl head={['Customer','Provider','Rating','Comment','Action']} rows={d.map(r=>[r.customer?.name,r.provider?.name,'★'.repeat(r.rating),r.comment,<button className="btn ghost sm" onClick={()=>run(()=>api.delete('/admin/reviews/'+r._id),load)}>Delete</button>])}/>}
export function Admin(){const [tab,setTab]=useState('ov');
 const T=[['ov','Overview'],['cus','Customers'],['pro','Providers'],['svc','Services'],['bk','Bookings'],['pay','Payments'],['cmp','Complaints'],['rev','Reviews']];
 return(<Panel cls="admin" tab={tab} setTab={setTab} tabs={T}><h1>{T.find(x=>x[0]===tab)[1]}</h1>
  {tab==='ov'&&<Overview/>}{tab==='cus'&&<Users role="customer"/>}{tab==='pro'&&<Users role="provider"/>}{tab==='svc'&&<Svcs/>}{tab==='bk'&&<Books/>}{tab==='pay'&&<Pays/>}{tab==='cmp'&&<Comps/>}{tab==='rev'&&<Revs/>}</Panel>)}
