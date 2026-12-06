import {useContext,useEffect,useState} from 'react';import {useSearchParams,useParams,useNavigate,Link} from 'react-router-dom';import api,{errMsg} from '../api.js';import {Ctx} from '../ctx.js';import {ServiceCard,Stars,money,PK_CITIES,CAT_ICON} from '../ui.jsx';
export function Services(){
 const {t,lang}=useContext(Ctx);const [sp,setSp]=useSearchParams();const cat=sp.get('cat')||'',q=sp.get('q')||'';const [cats,setCats]=useState([]),[list,setList]=useState([]),[err,setErr]=useState('');
 const set=(k,v)=>{const n=new URLSearchParams(sp);v?n.set(k,v):n.delete(k);setSp(n)};
 useEffect(()=>{api.get('/categories').then(r=>setCats(r.data))},[]);
 useEffect(()=>{api.get('/services',{params:{category:cat,q}}).then(r=>{setList(r.data);setErr('')}).catch(e=>setErr(errMsg(e)))},[cat,q]);
 return(<section className="container pad-lg"><h1>{t('services')}</h1>
  <input className="inp" value={q} onChange={e=>set('q',e.target.value)} placeholder={t('searchPh')}/>
  <div className="tabs"><button className={!cat?'on':''} onClick={()=>set('cat','')}>{t('all')}</button>{cats.map(c=><button key={c.key} className={cat===c.key?'on':''} onClick={()=>set('cat',c.key)}>{CAT_ICON[c.key]} {lang==='ur'?c.nameUr:c.name}</button>)}</div>
  {err&&<p className="err">Services load nahi huin: {err}. Frontend .env mein VITE_API_URL (…/api) aur backend CORS/CLIENT_URL check karein.</p>}<div className="grid4">{list.map((s,i)=><ServiceCard key={s._id} s={s} i={i}/>)}</div>{!list.length&&!err&&<p>No services found.</p>}</section>)}
const TIMES=['09:00','10:00','11:00','12:00','14:00','16:00','18:00','20:00'];
export function ServiceDetails(){
 const {slug}=useParams();const {t,lang,user}=useContext(Ctx);const nav=useNavigate();const [s,setS]=useState(null),[provs,setProvs]=useState([]),[msg,setMsg]=useState('');
 const [f,setF]=useState({providerId:'',date:'',time:'10:00',address:user?.address||'',city:user?.city||'Karachi',note:''});const up=k=>e=>setF({...f,[k]:e.target.value});
 useEffect(()=>{api.get('/services/'+slug).then(r=>setS(r.data)).catch(()=>setS(false));api.get('/providers',{params:{service:slug}}).then(r=>setProvs(r.data))},[slug]);
 const submit=async e=>{e.preventDefault();setMsg('');if(!user)return nav('/login');if(user.role!=='customer')return setMsg('Only customers can book services.');
  if(!f.providerId)return setMsg('Please select a provider');
  try{await api.post('/bookings',{...f,serviceSlug:slug});nav('/my-bookings')}catch(err){setMsg(errMsg(err))}};
 if(s===false)return <p className="container pad-lg">Service not found. <Link to="/services">Back</Link></p>;if(!s)return <p className="container pad-lg">Loading…</p>;
 return(<section className="container pad-lg two"><div><div className="card glass">{s.image?<img className="big" src={s.image} alt={s.name}/>:<div className="ph big">{CAT_ICON[s.category]}</div>}
  <div className="pad"><h1>{lang==='ur'?s.nameUr:s.name}</h1><p>{s.description}</p><b>{t('from')} {money(s.price)}</b></div></div>
  <h3>1. Select provider</h3><div className="plist">{provs.map(p=><label key={p._id} className={'card glass prow '+(f.providerId===p._id?'sel':'')}><input type="radio" name="p" onChange={()=>setF({...f,providerId:p._id})}/>
   <div className="avatar">{p.name[0]}</div><div><b>{p.name}</b><br/><small>{p.city} · {p.experience} yrs</small></div><Stars v={p.rating}/></label>)}{!provs.length&&<p>No providers yet for this service.</p>}</div></div>
  <form className="card glass pad form" onSubmit={submit}><h3>2. Booking details</h3>
   <label>Date<input className="inp" type="date" required min={new Date().toISOString().slice(0,10)} value={f.date} onChange={up('date')}/></label>
   <label>Time<select className="inp" value={f.time} onChange={up('time')}>{TIMES.map(x=><option key={x}>{x}</option>)}</select></label>
   <label>City<select className="inp" value={f.city} onChange={up('city')}>{PK_CITIES.map(c=><option key={c}>{c}</option>)}</select></label>
   <label>Address<input className="inp" required value={f.address} onChange={up('address')} placeholder="House #, street, area"/></label>
   <label>Note (optional)<textarea className="inp" value={f.note} onChange={up('note')}/></label>
   {msg&&<p className="err">{msg}</p>}<button className="btn">Confirm Booking · {money(s.price)}</button><small>Payment is a demo – no real money is charged.</small></form></section>)}
