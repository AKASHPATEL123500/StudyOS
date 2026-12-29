import {useState} from 'react';
import {ArrowUpRight,CalendarDays,Clock3,Download,MapPin,Target,Trash2,Trophy} from 'lucide-react';
import {useData} from '../services/state';
import {calculateStreaks} from '../activity';
import {dateInTimeZone} from '../activity';
import {Card,Button,Meter} from '../components/UI';
import {navigate} from '../app/router';
import {emptySharedProfile} from '../privacy';
import {triggerDownload} from '../db';
import {ActivityHeatmap} from './ActivityHeatmap';

export function Profile(){
 const {s,update}=useData();
 const [name,setName]=useState(s.settings.ownerName);
 const [dailyGoal,setDailyGoal]=useState(String(s.settings.dailyTarget));
 const [avatarColor,setAvatarColor]=useState(s.settings.avatarColor||'#34304a');
 const [message,setMessage]=useState('');
 const today=dateInTimeZone(Date.now(),s.activitySettings.timeZone);
 const streaks=calculateStreaks(s.sessions,today,s.activitySettings.timeZone);
 const totalMinutes=Math.round(streaks.totalMinutes);
 const completedTopics=s.topics.filter(topic=>topic.status==='mastered'&&!topic.archived).length;
 const lessonCompletions=s.lessonProgress.filter(item=>item.state==='completed').length;
 const solvedExercises=s.exerciseProgress.filter(item=>item.state==='completed').length;
 const location=s.sharedProfile?.shareLocation?s.sharedProfile.location:undefined;
 const initials=(name.trim()||'Learner').split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()).join('');
 const save=()=>{
  const target=Number(dailyGoal);
  if(!Number.isFinite(target)||target<0){setMessage('Enter a valid non-negative daily goal.');return}
  update(value=>({...value,settings:{...value.settings,ownerName:name.trim()||'Learner',dailyTarget:Math.round(target),avatarColor}}),'Profile preferences updated');
  setMessage('Profile preferences saved on this device.');
 };
 const exportProfile=()=>triggerDownload(`focuspilot-local-profile-${today}.json`,JSON.stringify({
  profile:{displayName:s.settings.ownerName,dailyGoalMinutes:s.settings.dailyTarget,sharedProfile:s.sharedProfile??emptySharedProfile()},
  studySummary:{totalFocusedMinutes:totalMinutes,currentStreak:streaks.current,longestStreak:streaks.longest,activeDays:streaks.activeDays,completedTopics,completedLessons:lessonCompletions,solvedExercises},
 },null,2));
 const clearProfile=()=>{
  if(!window.confirm('Clear the local profile name, sharing consent and saved location? Study history, curriculum and progress will remain unchanged.'))return;
  update(value=>({...value,settings:{...value.settings,ownerName:'Learner',avatarColor:undefined},sharedProfile:emptySharedProfile()}),'Local profile data cleared');
  setName('Learner');setAvatarColor('#34304a');setMessage('Local profile details and saved location cleared. Study data was preserved.');
 };
 return <>
  <div className="page-heading"><span className="eyebrow">LOCAL DEVICE PROFILE</span><h1>Your profile</h1><p>This profile belongs to this browser only; there is no sign-in or synced account.</p></div>
  <Card className="profile-identity"><span className="profile-avatar" style={{background:s.settings.avatarColor||'#34304a'}} aria-hidden="true">{initials||'L'}</span><div><h2>{s.settings.ownerName||'Learner'}</h2><p>Local-device learner · avatar initials update from your display name</p></div></Card>
  <div className="profile-stats"><Card><span>Focused time</span><b>{Math.floor(totalMinutes/60)}h {String(totalMinutes%60).padStart(2,'0')}m</b></Card><Card><span>Current streak</span><b>{streaks.current} days</b></Card><Card><span>Longest streak</span><b>{streaks.longest} days</b></Card><Card><span>Active study days</span><b>{streaks.activeDays}</b></Card></div>
  <Card className="form-card"><h2>Learning milestones</h2><div className="profile-milestone"><Trophy size={18}/><span><b>{completedTopics} topics mastered</b><small>Only explicit topic status counts as mastered.</small></span></div><div className="profile-milestone"><CalendarDays size={18}/><span><b>{lessonCompletions} lessons completed</b><small>Tracked separately from opening a lesson.</small></span></div><div className="profile-milestone"><Target size={18}/><span><b>{solvedExercises} exercises solved</b><small>Based on exercises explicitly marked solved.</small></span></div></Card>
  <Card className="form-card"><h2>Profile & study preferences</h2><label className="field-label">Display name<input maxLength={100} value={name} onChange={event=>setName(event.target.value)}/></label><label className="field-label">Avatar color<select value={avatarColor} onChange={event=>setAvatarColor(event.target.value)}><option value="#34304a">Indigo</option><option value="#244453">Blue</option><option value="#28503d">Green</option><option value="#56343d">Rose</option></select></label><label className="field-label">Daily study goal (minutes)<input type="number" min="0" step="15" value={dailyGoal} onChange={event=>setDailyGoal(event.target.value)}/></label><Button onClick={save}>Save profile</Button>{message&&<p className="admin-form-message" role="status">{message}</p>}</Card>
  <Card className="form-card"><div className="space-between"><h2>Location sharing</h2><MapPin size={18}/></div>{location&&s.sharedProfile?.shareLocation?<><p className="muted">One-time location voluntarily shared from this browser. No city or region is inferred without a geocoding source.</p><p className="profile-location"><b>Coordinates</b> {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</p><p className="muted">Last shared {new Date(location.sharedAt).toLocaleString()} · reported accuracy about {Math.round(location.accuracy)} m</p></>:<p className="muted">Location is not currently shared. The app continues to work without location permission.</p>}<Button variant="ghost" onClick={()=>navigate('/privacy')}>{s.sharedProfile?.shareLocation?'Manage or delete saved location':'Open privacy & location settings'} <ArrowUpRight size={15}/></Button></Card>
  <Card className="form-card"><h2>Data & privacy</h2><p className="muted">Export a small JSON summary of profile settings and study milestones. Your full history and curriculum backup remain available in Admin → Data & backup.</p><Button variant="ghost" onClick={exportProfile}><Download size={16}/> Export profile summary</Button><Button variant="danger" onClick={clearProfile}><Trash2 size={16}/> Clear local profile data</Button><p className="muted">There is no server account to delete. Clearing profile data preserves study sessions, curriculum, and progress records.</p></Card>
  <Card className="form-card"><div className="space-between"><h2>Learning paths</h2><Clock3 size={18}/></div>{s.categories.filter(category=>!category.archived).map(category=>{const subjectIds=new Set(s.subjects.filter(subject=>subject.categoryId===category.id&&!subject.archived).map(subject=>subject.id));const chapterIds=new Set(s.chapters.filter(chapter=>subjectIds.has(chapter.subjectId)&&!chapter.archived).map(chapter=>chapter.id));const topics=s.topics.filter(topic=>chapterIds.has(topic.chapterId)&&!topic.archived);const mastered=topics.filter(topic=>topic.status==='mastered').length;return <div className="profile-track" key={category.id}><div><b>{category.name}</b><small>{mastered} / {topics.length} topics mastered</small></div><Meter value={topics.length?mastered/topics.length*100:0} color={category.color}/></div>})}</Card>
  <section className="profile-activity"><h2>Study activity history</h2><ActivityHeatmap compact/></section>
 </>;
}
