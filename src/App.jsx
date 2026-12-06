import {useEffect,useState,useContext} from 'react';import {Routes,Route,Link,NavLink,Outlet,Navigate,useNavigate} from 'react-router-dom';
import api from './api.js';import {Ctx} from './ctx.js';import {dict} from './i18n.js';
import Home from './pages/Home.jsx';import {Services,ServiceDetails} from './pages/Services.jsx';import {Login,Register} from './pages/Auth.jsx';
import {MyBookings,Profile,Provider,Admin} from './pages/Dashboards.jsx';import {Chat,Float} from './pages/Assistant.jsx';

function Navbar(){const {t,user,logout,lang,setLang}=useContext(Ctx);
 const dash=user?.role==='admin'?'/admin':user?.role==='provider'?'/provider':'/my-bookings';
 return(<header className="nav glass"><div className="container between">
  <Link to="/" className="logo">🚪 DASTAK</Link>
  <nav className="links"><NavLink to="/">{t('home')}</NavLink><NavLink to="/services">{t('services')}</NavLink><NavLink to="/about">{t('about')}</NavLink>
   {user&&<NavLink to={dash}>{user.role==='customer'?t('myBookings'):t('dashboard')}</NavLink>}{user&&<NavLink to="/profile">{t('profile')}</NavLink>}</nav>
  <div className="row"><button className="btn ghost sm" onClick={()=>setLang(lang==='en'?'ur':'en')}>{lang==='en'?'اردو':'EN'}</button>
   {user?<button className="btn sm" onClick={logout}>{t('logout')}</button>:<Link className="btn sm" to="/login">{t('login')}</Link>}</div></div></header>)}
const Footer=()=>{const {t}=useContext(Ctx);return(<footer className="foot"><div className="container grid3"><div><h3>🚪 DASTAK</h3><p>Aapki har zaroorat ka darwaza.</p></div>
 <div><h4>{t('contact')}</h4><p>📞 0300-1234567<br/>✉️ support@dastak.pk<br/>📍 Islamabad, Pakistan</p></div><div><h4>{t('services')}</h4><p>Repair · Cleaning · Installation<br/>Home Care · Health · Tutoring</p></div></div></footer>)};
const Site=()=><div className="site"><Navbar/><Outlet/><Footer/><Float/></div>;
const About=()=><section className="container pad-lg"><h1>About DASTAK</h1><p className="lead">DASTAK is a Pakistani services super app: book verified home, health and tutoring professionals in 16+ cities, pay (demo) and track your booking live.</p></section>;
const AssistantPage=()=><section className="container pad-lg"><Chat/></section>;
function Guard({role,children}){const {user}=useContext(Ctx);if(!user)return <Navigate to="/login" replace/>;if(role&&user.role!==role)return <Navigate to="/" replace/>;return children}

export default function App(){
 const nav=useNavigate();const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('user')||'null'));const [lang,setL]=useState(localStorage.getItem('lang')||'en');
 const t=k=>dict[lang][k]??dict.en[k]??k;
 const login=(token,u)=>{localStorage.setItem('token',token);localStorage.setItem('user',JSON.stringify(u));setUser(u)};
 const logout=()=>{localStorage.removeItem('token');localStorage.removeItem('user');setUser(null);nav('/')};
 const setLang=l=>{localStorage.setItem('lang',l);setL(l)};
 useEffect(()=>{document.documentElement.dir=lang==='ur'?'rtl':'ltr'},[lang]);
 useEffect(()=>{if(localStorage.getItem('token'))api.get('/auth/me').then(r=>login(localStorage.getItem('token'),r.data.user)).catch(()=>{localStorage.removeItem('token');localStorage.removeItem('user');setUser(null)})},[]);
 return(<Ctx.Provider value={{user,login,logout,lang,setLang,t}}><Routes>
  <Route element={<Site/>}><Route path="/" element={<Home/>}/><Route path="/services" element={<Services/>}/><Route path="/services/:slug" element={<ServiceDetails/>}/>
   <Route path="/about" element={<About/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/assistant" element={<AssistantPage/>}/>
   <Route path="/my-bookings" element={<Guard role="customer"><MyBookings/></Guard>}/><Route path="/profile" element={<Guard><Profile/></Guard>}/></Route>
  <Route path="/provider" element={<Guard role="provider"><Provider/></Guard>}/><Route path="/admin" element={<Guard role="admin"><Admin/></Guard>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/></Routes></Ctx.Provider>)}
