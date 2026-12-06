import {useContext,useEffect} from 'react';import {Link} from 'react-router-dom';import {Ctx} from './ctx.js';
export const CAT_ICON={repair:'🛠️',cleaning:'🧹',installation:'📺',homecare:'🏡',health:'🩺',beauty:'💄',tutoring:'📚'};
export const PK_CITIES=['Karachi','Lahore','Islamabad','Rawalpindi','Peshawar','Quetta','Multan','Faisalabad','Hyderabad','Sialkot','Gujranwala','Abbottabad','Gilgit','Muzaffarabad','Sukkur','Bahawalpur'];
export const money=n=>'Rs. '+Number(n||0).toLocaleString('en-PK');
export const Stars=({v=0})=><span className="stars">{'★'.repeat(Math.round(v))}{'☆'.repeat(5-Math.round(v))} <small>{v?Number(v).toFixed(1):'New'}</small></span>;
export const usePoll=(fn,ms=8000)=>{useEffect(()=>{fn();const i=setInterval(fn,ms);return()=>clearInterval(i)},[])}; // polling = Vercel friendly (no websockets)
export function ServiceCard({s,i=0}){const {t,lang}=useContext(Ctx);
 return(<div className="card glass scard" style={{'--i':i}}><div className="media">{s.image?<img src={s.image} alt={s.name} loading="lazy"/>:<div className="ph">{CAT_ICON[s.category]}</div>}<span className="tag">{CAT_ICON[s.category]} {s.category}</span></div>
  <div className="pad"><h3>{lang==='ur'?s.nameUr:s.name}</h3><p>{s.description}</p>
  <div className="between"><b className="price">{t('from')} {money(s.price)}</b><Link className="btn sm" to={'/services/'+s.slug}>{t('bookNow')}</Link></div></div></div>)}
