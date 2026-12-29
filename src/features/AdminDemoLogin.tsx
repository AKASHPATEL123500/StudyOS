import {useEffect,useState} from 'react';
import {ArrowLeft,Eye,EyeOff,ShieldAlert} from 'lucide-react';
import {navigate} from '../app/router';

export function AdminDemoLogin(){
 const [code,setCode]=useState('');
 const [show,setShow]=useState(false);
 const [message,setMessage]=useState('');
 const [continuePending,setContinuePending]=useState(false);
 useEffect(()=>{
  if(!continuePending)return;
  const timer=window.setTimeout(()=>navigate('/admin'),650);
  return()=>window.clearTimeout(timer);
 },[continuePending]);
 const enter=(event:React.FormEvent)=>{
  event.preventDefault();
  if(!code.trim()){setMessage('Enter any demo text to continue, or return to the learning app.');return}
  setMessage('Demo only: this text was not validated or saved. The static app has no secure authentication.');
  setContinuePending(true);
 };
 return <main className="demo-login-page"><section className="demo-login-card"><div className="brand-mark">F</div><span className="eyebrow">FOCUSPILOT LOCAL DEMO</span><h1>Admin control center</h1><p>Enter any demo text to continue to this browser’s local Admin workspace.</p><div className="demo-warning"><ShieldAlert size={18}/><span>Demo navigation only. This is not authentication and does not protect data or routes.</span></div><form onSubmit={enter}><label className="field-label">Demo access code<input autoComplete="off" value={code} onChange={event=>setCode(event.target.value)} type={show?'text':'password'} aria-describedby="demo-access-note"/></label><button type="button" className="demo-show" onClick={()=>setShow(value=>!value)}>{show?<EyeOff size={16}/>:<Eye size={16}/>} {show?'Hide':'Show'} entry</button><small id="demo-access-note">No secret code is embedded or checked; any non-empty entry only demonstrates navigation.</small><button className="btn primary demo-submit" type="submit">Continue to local demo</button></form>{message&&<p className="admin-form-message" role="status">{message}</p>}<button className="back-link" onClick={()=>navigate('/')}><ArrowLeft size={16}/> Return to learning app</button></section></main>;
}
