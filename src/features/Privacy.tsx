import {useEffect,useRef,useState} from 'react';
import {Button,Card} from '../components/UI';
import {emptySharedProfile} from '../privacy';
import {useData} from '../services/state';

export function PrivacySettings(){
 const {s,update}=useData();
 const profile=s.sharedProfile??emptySharedProfile();
 const [displayName,setDisplayName]=useState(profile.displayName);
 const [email,setEmail]=useState(profile.email);
 const [message,setMessage]=useState('');
 const [requesting,setRequesting]=useState(false);
 const locationRequest=useRef(0);
 const [permission,setPermission]=useState<'checking'|'granted'|'prompt'|'denied'|'unsupported'>('checking');
 useEffect(()=>{
  let permissionStatus:PermissionStatus|undefined;
  let onChange:(()=>void)|undefined;
  let active=true;
  if(!navigator.permissions?.query){setPermission('unsupported');return}
  navigator.permissions.query({name:'geolocation'}).then(status=>{
   if(!active)return;
   permissionStatus=status;
   const sync=()=>setPermission(status.state);
   onChange=sync;
   sync();
   status.addEventListener('change',onChange);
  }).catch(()=>{if(active)setPermission('unsupported')});
  return()=>{active=false;if(permissionStatus&&onChange)permissionStatus.removeEventListener('change',onChange)};
 },[]);

 const saveProfile=()=>{
  update(value=>({...value,sharedProfile:{...(value.sharedProfile??emptySharedProfile()),displayName:displayName.trim(),email:email.trim()}}),'Shared profile updated');
  setMessage('Profile details saved on this device.');
 };
 const requestLocation=()=>{
  if(!profile.shareLocation){setMessage('Enable location sharing consent before requesting your location.');return}
  if(!navigator.geolocation){setMessage('Location sharing is not available in this browser.');return}
  const requestId=++locationRequest.current;
  setRequesting(true);setMessage('');
  navigator.geolocation.getCurrentPosition(
   position=>{
    if(requestId!==locationRequest.current)return;
    update(value=>{
     const current=value.sharedProfile??emptySharedProfile();
     if(!current.shareLocation)return value;
     return {...value,sharedProfile:{...current,location:{latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy:position.coords.accuracy,sharedAt:Date.now()}}};
    },'User shared a one-time location');
    setRequesting(false);setMessage('Your current location was shared with this device’s Admin panel.');
   },
   error=>{
    if(requestId!==locationRequest.current)return;
    setRequesting(false);
    setMessage(error.code===error.PERMISSION_DENIED?'Location permission was denied. No location was saved.':'Could not get your location. No location was saved.');
   },
   {enableHighAccuracy:false,maximumAge:0,timeout:15000},
  );
 };

 return <>
  <div className="page-heading"><span className="eyebrow">YOUR DATA, YOUR CHOICE</span><h1>Privacy & sharing</h1><p>Nothing is shared unless you enable it here.</p></div>
  <Card className="form-card">
   <h2>Share profile details</h2>
   <p className="muted">When enabled, your display name and email below are visible in this browser’s Admin panel. These details stay in this browser and are not sent to a server.</p>
   <label className="consent-row"><input type="checkbox" checked={profile.shareProfile} onChange={event=>{const enabled=event.target.checked;update(value=>{const current=value.sharedProfile??emptySharedProfile();return {...value,sharedProfile:{...current,shareProfile:enabled,...(!enabled?{displayName:'',email:''}:{})}}},'Profile sharing consent updated');if(!enabled){setDisplayName('');setEmail('')}setMessage(enabled?'Profile sharing enabled. Add only details you want to share.':'Profile sharing disabled and profile details cleared.')}}/><span><b>I consent to sharing these profile details with the local Admin panel.</b><small>You can withdraw consent here at any time.</small></span></label>
   <label className="field-label">Display name<input autoComplete="name" maxLength={100} disabled={!profile.shareProfile} value={displayName} onChange={event=>setDisplayName(event.target.value)}/></label>
   <label className="field-label">Email address<input type="email" autoComplete="email" maxLength={254} disabled={!profile.shareProfile} value={email} onChange={event=>setEmail(event.target.value)}/></label>
   <Button onClick={saveProfile} disabled={!profile.shareProfile}>Save shared details</Button>
  </Card>
  <Card className="form-card">
   <h2>Optional one-time location sharing</h2>
   <p className="muted">Location is off by default. If enabled, it is saved only after you press the button and approve your browser’s location prompt. This is a one-time request—there is no background or live tracking and no IP address collection.</p>
   <p className="privacy-location-summary">Browser permission: {permission==='checking'?'Checking…':permission==='unsupported'?'Status unavailable':permission}</p>
   <label className="consent-row"><input type="checkbox" checked={profile.shareLocation} onChange={event=>{const enabled=event.target.checked;if(!enabled){locationRequest.current+=1;setRequesting(false)}update(value=>{const current=value.sharedProfile??emptySharedProfile();return {...value,sharedProfile:{...current,shareLocation:enabled,...(!enabled?{location:undefined}:{})}}},'Location sharing consent updated');setMessage(enabled?'Location sharing consent enabled. Press the button below only when you want to share a location.':'Location sharing disabled and saved coordinates cleared.')}}/><span><b>I consent to sharing a location I explicitly choose to submit.</b><small>Turning this off deletes the saved coordinates.</small></span></label>
   <Button variant="ghost" onClick={requestLocation} disabled={!profile.shareLocation||requesting}>{requesting?'Requesting location…':'Share my current location'}</Button>
   {profile.location&&profile.shareLocation&&<p className="privacy-location-summary">Location last shared {new Date(profile.location.sharedAt).toLocaleString()} (accuracy about {Math.round(profile.location.accuracy)} m).</p>}
   {message&&<p className="admin-form-message" role="status" aria-live="polite">{message}</p>}
  </Card>
  <p className="safety-note">This is a single-device, local-first app with no user accounts or server sync. Admin is not access-controlled, so anyone using this browser can view consented details. Avoid sharing sensitive information. Location sharing requires a secure context (HTTPS) and browser permission.</p>
 </>;
}
