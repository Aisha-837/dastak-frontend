import {useContext,useRef,useState,useEffect} from 'react';import {Link} from 'react-router-dom';import api from '../api.js';import {Ctx} from '../ctx.js';import {money} from '../ui.jsx';
export function Chat(){
 const {lang}=useContext(Ctx);const [m,setM]=useState([{from:'bot',reply:lang==='ur'?'السلام علیکم! میں داستک اسسٹنٹ ہوں۔ بتائیں کیا چاہیے؟':'Assalam o Alaikum! I am the DASTAK assistant. How can I help? (Urdu/English)'}]);const [v,setV]=useState('');const end=useRef();
 useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth'})},[m]);
 const send=async e=>{e.preventDefault();if(!v.trim())return;const text=v;setV('');setM(x=>[...x,{from:'me',reply:text}]);
  try{const r=await api.post('/ai/chat',{message:text,lang});setM(x=>[...x,{from:'bot',...r.data}])}catch{setM(x=>[...x,{from:'bot',reply:'Sorry, server error.'}])}};
 return(<div className="chat glass"><div className="msgs">{m.map((x,i)=><div key={i} className={'msg '+x.from}><p style={{whiteSpace:'pre-line'}}>{x.reply}</p>
  {x.suggestions?.map(s=><Link key={s.slug} className="chip" to={'/services/'+s.slug}>{s.name} · {money(s.price)}</Link>)}{x.link&&<Link className="chip" to={x.link.to}>{x.link.label} →</Link>}</div>)}<div ref={end}/></div>
  <form onSubmit={send} className="row"><input className="inp" value={v} onChange={e=>setV(e.target.value)} placeholder={lang==='ur'?'یہاں لکھیں…':'e.g. Mujhe AC repair karwana hai'}/><button className="btn">➤</button></form></div>)}
export function Float(){const [o,setO]=useState(false);return(<>{o&&<div className="chat-pop"><Chat/></div>}<button className="fab" onClick={()=>setO(!o)} aria-label="AI assistant">{o?'✕':'🤖'}</button></>)}
