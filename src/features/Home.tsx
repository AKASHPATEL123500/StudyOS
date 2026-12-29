import {ArrowUpRight,BookOpen,CalendarClock,CheckCircle2,Clock3,Flame,Play,Timer,Utensils} from 'lucide-react';
import {useData} from '../services/state';
import {navigate} from '../app/router';
import {Card,Section,Empty,Meter,Stat,fmt} from '../components/UI';
import {activeBlocks,categoryMinutes,localDate,studyMinutes,weekData} from '../utils';
import {dateInTimeZone} from '../activity';
import {ActivityHeatmap} from './ActivityHeatmap';
import {nextDsaTopic} from './dsa/journey';

export function Home(){
 const {s}=useData();
 const localToday=localDate();
 const today=dateInTimeZone(Date.now(),s.activitySettings.timeZone);
 const actual=studyMinutes(s,today);
 const target=s.categories.filter(x=>!x.archived).reduce((n,c)=>n+c.target,0);
 const tasks=s.tasks.filter(x=>x.date===localToday&&!x.archived);
 const planned=tasks.reduce((total,task)=>total+task.minutes,0);
 const done=tasks.filter(x=>x.done).length;
 const blocks=activeBlocks(s,localToday);
 const weeks=weekData(s,today);
 const timeNow=new Date();
 const minute=timeNow.getHours()*60+timeNow.getMinutes();
 const current=blocks.find(b=>{const a=Number(b.start.slice(0,2))*60+Number(b.start.slice(3)),z=Number(b.end.slice(0,2))*60+Number(b.end.slice(3));return z>a?minute>=a&&minute<z:minute>=a||minute<z});
 const upcoming=blocks.find(b=>Number(b.start.slice(0,2))*60+Number(b.start.slice(3))>minute);
 const categories=s.categories.filter(x=>!x.archived).sort((a,b)=>a.order-b.order);
 const topicChapter=new Map(s.chapters.map(chapter=>[chapter.id,chapter]));
 const rememberedTopic=s.topics.find(topic=>topic.id===s.learningLastTopicId&&s.lessons.some(lesson=>lesson.topicId===topic.id&&lesson.status==='published'));
 const inProgressDsa=s.topics.find(topic=>topicChapter.get(topic.chapterId)?.subjectId==='dsa'&&['learning','practicing','revision'].includes(topic.status)&&s.lessons.some(lesson=>lesson.topicId===topic.id&&lesson.status==='published'));
 const dsaTopic=rememberedTopic||inProgressDsa||nextDsaTopic(s.topics,s.chapters,s.lessons,s.lessonProgress);
 const revisions=s.topics.filter(topic=>topic.revisionDate&&topic.revisionDate>=localToday&&!topic.archived).sort((a,b)=>(a.revisionDate||'').localeCompare(b.revisionDate||'')).slice(0,3);
 const sessions=s.sessions.filter(session=>Number.isFinite(session.seconds)&&session.seconds>0).sort((a,b)=>b.createdAt-a.createdAt).slice(0,5);
 return <>
  <div className="welcome"><span className="eyebrow">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span><h1>Make today count<span className="accent-dot">.</span></h1><p>Small, focused progress beats perfect plans.</p></div>
  <Card className="hero"><div className="hero-top"><span className="hero-label"><Flame size={17}/> TODAY'S FOCUS</span><span className="target-tag">{fmt(target)} goal</span></div><div className="hero-metric"><strong>{fmt(actual)}</strong><span>focused time</span></div><Meter value={target?actual/target*100:0}/><div className="hero-foot"><span>{fmt(Math.max(0,target-actual))} left to goal</span><span>{target?Math.round(actual/target*100):0}%</span></div><button className="hero-action" onClick={()=>navigate('/timer')}><Play size={18} fill="currentColor"/> Start focus session <ArrowUpRight size={17}/></button></Card>
  <div className="stats-grid"><Stat label="Today's planned hours" value={fmt(planned)} sub={`${done}/${tasks.length} tasks complete`}/><Stat label="Actual focused hours" value={fmt(actual)} sub="Recorded timer sessions"/></div>
  <Section title="Your learning tracks" action={<button className="text-action" onClick={()=>navigate('/learn')}>See all <ArrowUpRight size={15}/></button>}><div className="track-list">{categories.map(category=>{const subjects=s.subjects.filter(x=>x.categoryId===category.id&&!x.archived);const chapterIds=new Set(s.chapters.filter(ch=>subjects.some(sb=>sb.id===ch.subjectId)&&!ch.archived).map(x=>x.id));const topics=s.topics.filter(x=>chapterIds.has(x.chapterId)&&!x.archived);const completed=topics.filter(x=>x.status==='mastered').length;return <button className="track" key={category.id} onClick={()=>navigate('/learn/'+category.id)}><span className="track-indicator" style={{background:category.color}}/><span className="track-text"><strong>{category.name} progress</strong><small>{subjects.length} subjects · {fmt(categoryMinutes(s,category.id,today))} focused today</small><Meter color={category.color} value={topics.length?completed/topics.length*100:0}/></span><span className="track-percent">{topics.length?Math.round(completed/topics.length*100):0}%</span></button>})}</div></Section>
  <Section title="Continue learning">{dsaTopic?<Card className="continue-card"><span className="learn-icon"><BookOpen size={20}/></span><div><b>{dsaTopic.name}</b><small>DSA in C++ · {topicChapter.get(dsaTopic.chapterId)?.name}</small></div><button className="text-action" onClick={()=>navigate('/learn/topic/'+dsaTopic.id)}>Continue <ArrowUpRight size={15}/></button></Card>:<Empty title="Choose a topic to begin" subtitle="Your learning progress will be available here."/ >}</Section>
  <Section title="Study activity" action={<button className="text-action" onClick={()=>navigate('/activity')}>Full history <ArrowUpRight size={15}/></button>}><ActivityHeatmap compact/></Section>
  <Section title="Right now"><Card className="moment"><span className="moment-icon">{current?.type==='routine'?<Utensils size={19}/>:<Clock3 size={19}/>}</span><div><small>CURRENT ACTIVITY</small><strong>{current?.title||'Free time / no scheduled block'}</strong><span>{current?`${current.start} – ${current.end}`:'Your schedule is clear'}</span></div></Card>{upcoming&&<div className="next-session"><CalendarClock size={15}/><span>Up next: <b>{upcoming.title}</b> at {upcoming.start}</span></div>}</Section>
  <Section title="Today's tasks" action={<button className="text-action" onClick={()=>navigate('/planner')}>Planner <ArrowUpRight size={15}/></button>}>{tasks.length?<div className="mini-tasks">{tasks.slice(0,5).map(task=><TaskMini key={task.id} id={task.id}/>)}</div>:<Empty title="Your slate is clear" subtitle="Tasks can be added from the Planner or Admin."/>}</Section>
  <Section title="Upcoming revisions">{revisions.length?<div className="learning-list">{revisions.map(topic=><button className="learning-row" key={topic.id} onClick={()=>navigate(`/learn/topic/${topic.id}`)}><span className="number-icon"><CalendarClock size={17}/></span><span><b>{topic.name}</b><small>Review on {topic.revisionDate}</small></span><ArrowUpRight size={17}/></button>)}</div>:<Empty title="No revisions scheduled" subtitle="Set a revision date on a topic to see it here."/ >}</Section>
  <Section title="Weekly progress"><Card className="week-chart">{weeks.map(week=><div className="week-day" key={week.date}><div className="week-bar-wrap"><i style={{height:`${Math.max(3,Math.min(100,week.minutes/(Math.max(...weeks.map(x=>x.minutes),60))*100))}%`}}/></div><span>{week.day}</span></div>)}</Card></Section>
  <Section title="Recent study sessions">{sessions.length?<Card className="activity-list">{sessions.map(session=><div className="activity-item" key={session.id}><span className="activity-dot"/><div><b>{s.subjects.find(item=>item.id===session.subjectId)?.name||'Study session'} · {Math.round(session.seconds/60)} min</b><small>{session.date}{session.notes?' · '+session.notes:''}</small></div></div>)}</Card>:<Empty title="No study sessions yet" subtitle="Only recorded focused sessions appear here; app opens and personal routines are not study activity."/ >}</Section>
 </>;
}

function TaskMini({id}:{id:string}){
 const {s,update}=useData();
 const task=s.tasks.find(item=>item.id===id);
 if(!task)return null;
 return <label className="mini-task"><input type="checkbox" checked={task.done} onChange={event=>update(value=>({...value,tasks:value.tasks.map(item=>item.id===id?{...item,done:event.target.checked}:item)}),event.target.checked?'Task completed':'Task reopened')}/><span className={task.done?'done':''}>{task.title}</span><small>{task.minutes}m</small></label>;
}
