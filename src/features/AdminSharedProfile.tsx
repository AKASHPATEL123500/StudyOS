import {Card} from '../components/UI';
import {useData} from '../services/state';

export function AdminSharedProfile(){
 const {s}=useData();
 const profile=s.sharedProfile;
 const location=profile?.shareLocation?profile.location:undefined;
 return <>
  <div className="admin-page-head"><div><span className="eyebrow">USER-CONTROLLED SHARING</span><h1>Shared profile</h1><p>Only details explicitly shared from this browser are shown.</p></div></div>
  <Card className="form-card">
   {!profile?.shareProfile?<div><h2>No profile details shared</h2><p className="muted">The user has not enabled profile sharing. They can manage consent from More → Privacy & sharing.</p></div>:<div className="shared-profile-details"><h2>Profile details</h2><dl><dt>Display name</dt><dd>{profile.displayName||'Not provided'}</dd><dt>Email</dt><dd>{profile.email||'Not provided'}</dd></dl></div>}
  </Card>
  <Card className="form-card">
   <h2>Location</h2>
   {!profile?.shareLocation?<p className="muted">Location sharing is off. No location can be viewed.</p>:!location?<p className="muted">Location sharing consent is enabled, but the user has not submitted a location.</p>:<div className="shared-profile-details"><p>One-time location shared {new Date(location.sharedAt).toLocaleString()}.</p><dl><dt>Latitude</dt><dd>{location.latitude.toFixed(6)}</dd><dt>Longitude</dt><dd>{location.longitude.toFixed(6)}</dd><dt>Reported accuracy</dt><dd>About {Math.round(location.accuracy)} m</dd></dl></div>}
  </Card>
  <p className="safety-note">This app stores data only in this browser; it has no accounts, remote user directory, or server synchronization. Admin has no authentication, so shared data is visible to people using this device. No IP, device fingerprint, or background location data is collected.</p>
 </>;
}
