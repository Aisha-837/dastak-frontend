import {useContext,useEffect,useState} from 'react';import {useNavigate,Link} from 'react-router-dom';import api,{errMsg} from '../api.js';import {Ctx} from '../ctx.js';import {PK_CITIES} from '../ui.jsx';
const go=(u,nav)=>nav(u.role==='admin'?'/admin':u.role==='provider'?'/provider':'/my-bookings');
export function Login(){
 const {login,t}=useContext(Ctx);const nav=useNavigate();const [f,setF]=useState({email:'',password:''});const [err,setErr]=useState('');
 const sub=async e=>{e.preventDefault();try{const r=await api.post('/auth/login',f);login(r.data.token,r.data.user);go(r.data.user,nav)}catch(x){setErr(errMsg(x))}};
 return(<section className="container pad-lg narrow"><form className="card glass pad form" onSubmit={sub}><h1>{t('login')}</h1>
  <input className="inp" type="email" placeholder="Email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
  <input className="inp" type="password" placeholder="Password" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
  {err&&<p className="err">{err}</p>}<button className="btn">{t('login')}</button><small>New here? <Link to="/register">{t('register')}</Link></small></form></section>)}
export function Register(){
 const {login,t}=useContext(Ctx);const nav=useNavigate();const [role,setRole]=useState('customer'),[svcs,setSvcs]=useState([]),[err,setErr]=useState('');
 const [f,setF]=useState({name:'',email:'',phone:'',password:'',city:'Karachi',address:'',serviceSlug:'',experience:'',cnic:'',documents:'',inviteCode:''});const up=k=>e=>setF({...f,[k]:e.target.value});
 useEffect(()=>{api.get('/services').then(r=>{setSvcs(r.data);setF(x=>({...x,serviceSlug:r.data[0]?.slug||''}))})},[]);
 const sub=async e=>{e.preventDefault();try{const r=await api.post('/auth/register',{...f,role});login(r.data.token,r.data.user);go(r.data.user,nav)}catch(x){setErr(errMsg(x))}};
 return(<section className="container pad-lg narrow"><form className="card glass pad form" onSubmit={sub}><h1>{t('register')}</h1>
  <div className="tabs">{['customer','provider','admin'].map(r=><button type="button" key={r} className={role===r?'on':''} onClick={()=>setRole(r)}>{r}</button>)}</div>
  <input className="inp" placeholder="Full name" required value={f.name} onChange={up('name')}/><input className="inp" type="email" placeholder="Email" required value={f.email} onChange={up('email')}/>
  <input className="inp" placeholder="Mobile 0300-1234567" required value={f.phone} onChange={up('phone')}/><input className="inp" type="password" placeholder="Password (min 6)" required value={f.password} onChange={up('password')}/>
  <select className="inp" value={f.city} onChange={up('city')}>{PK_CITIES.map(c=><option key={c}>{c}</option>)}</select><input className="inp" placeholder="Address" value={f.address} onChange={up('address')}/>
  {role==='provider'&&<><select className="inp" value={f.serviceSlug} onChange={up('serviceSlug')}>{svcs.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select>
   <input className="inp" type="number" min="0" placeholder="Experience (years)" required value={f.experience} onChange={up('experience')}/><input className="inp" placeholder="CNIC 35202-1234567-1" required value={f.cnic} onChange={up('cnic')}/>
   <input className="inp" placeholder="Supporting document links (comma separated)" value={f.documents} onChange={up('documents')}/><small>Admin approval is required before you receive jobs.</small></>}
  {role==='admin'&&<input className="inp" placeholder="Admin invite code" required value={f.inviteCode} onChange={up('inviteCode')}/>}
  {err&&<p className="err">{err}</p>}<button className="btn">{t('register')}</button><small>Already have an account? <Link to="/login">{t('login')}</Link></small></form></section>)}
