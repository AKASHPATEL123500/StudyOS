import {useState} from 'react';
import {ArrowLeft,BookOpen,ChevronRight,Search} from 'lucide-react';
import {useData} from '../services/state';
import {navigate} from '../app/router';
import {Card,Empty,Meter,Pill} from '../components/UI';
import type {TopicStatus} from '../types';
import {nextDsaTopic} from './dsa/journey';

const statuses:[TopicStatus,string][]=[['not-started','Not started'],['learning','Learning'],['practicing','Practicing'],['revision','Needs revision'],['mastered','Mastered']];

export function Learning({categoryId}:{categoryId?:string}){
 const {s,update}=useData();
 const [subject,setSubject]=useState('');
 const [chapter,setChapter]=useState('');
 const [q,setQ]=useState('');
 const cat=s.categories.find(x=>x.id===categoryId);
 const allCats=s.categories.filter(x=>!x.archived);
 if(!categoryId)return <><div className="page-heading"><span className="eyebrow">YOUR CURRICULUM</span><h1>Learning paths</h1><p>Build skills one chapter at a time.</p></div><div className="category-cards">{allCats.map(c=><button key={c.id} className="category-card" onClick={()=>navigate('/learn/'+c.id)}><span className="category-orb" style={{background:c.color}}/><h2>{c.name}</h2><small>{s.subjects.filter(x=>x.categoryId===c.id&&!x.archived).length} subjects · {Math.round(c.target/60*10)/10}h daily target</small><span className="category-arrow"><ChevronRight size={19}/></span></button>)}</div></>;
 const selectedSubject=s.subjects.find(x=>x.id===subject);
 const selectedChapter=s.chapters.find(x=>x.id===chapter);
 const subjectList=s.subjects.filter(x=>x.categoryId===categoryId&&!x.archived);
 const chapterList=s.chapters.filter(x=>x.subjectId===subject&&!x.archived).sort((a,b)=>a.order-b.order);
 const topics=s.topics.filter(x=>x.chapterId===chapter&&!x.archived&&x.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name));
 return <>
  <div className="page-heading"><button className="back-link" onClick={()=>{if(chapter)setChapter('');else if(subject)setSubject('');else navigate('/learn')}}><ArrowLeft size={16}/> {selectedChapter?'All chapters':selectedSubject?'All subjects':'All categories'}</button><span className="eyebrow" style={{color:cat?.color}}>{cat?.name}</span><h1>{selectedChapter?.name||selectedSubject?.name||'Subjects'}</h1><p>{chapter?'Track understanding, write notes, and revisit difficult topics.':subject?'Choose a chapter to explore.':'Choose a subject to start learning.'}</p></div>
  {!subject?<div className="learning-list">{subjectList.map(item=>{const chapters=s.chapters.filter(c=>c.subjectId===item.id&&!c.archived);return <button className="learning-row" key={item.id} onClick={()=>setSubject(item.id)}><span className="learn-icon"><BookOpen size={19}/></span><span><b>{item.name}</b><small>{chapters.length} chapters · {s.topics.filter(t=>chapters.some(c=>c.id===t.chapterId)&&!t.archived).length} trackable concepts</small></span><ChevronRight size={18}/></button>})}</div>
  :!chapter?<>{subject==='dsa'&&(()=>{const next=nextDsaTopic(s.topics,s.chapters,s.lessons,s.lessonProgress);return next?<Card className="journey-card"><span className="eyebrow">RECOMMENDED NEXT</span><h2>{next.name}</h2><p>Continue with the next available published lesson. You can still open any curriculum topic manually.</p><button className="open-lesson" onClick={()=>navigate(`/learn/topic/${next.id}`)}>Continue learning <ChevronRight size={16}/></button></Card>:null})()}<div className="learning-list">{chapterList.map(item=>{const topicList=s.topics.filter(t=>t.chapterId===item.id&&!t.archived);return <button className="learning-row" key={item.id} onClick={()=>setChapter(item.id)}><span className="number-icon">{String(item.order+1).padStart(2,'0')}</span><span><b>{item.name}</b><small>{topicList.filter(t=>!t.parentId).length} concepts · {topicList.length} topics and subtopics</small><Meter value={topicList.length?topicList.filter(t=>t.status==='mastered').length/topicList.length*100:0}/></span><ChevronRight size={18}/></button>})}</div></>
  :<>{subject==='math'||subject==='reason'||subject==='english'||subject==='gk'||subject==='computer'?<p className="curriculum-note">Syllabus checklist only. Scope is indicative, not a claim that this expanded preparation list is the official exhaustive syllabus.</p>:null}<div className="search-wrap"><Search size={18}/><input placeholder="Search topics" value={q} onChange={e=>setQ(e.target.value)}/></div>{topics.length?<div className="topic-list">{topics.map(topic=>{const parent=topic.parentId?s.topics.find(item=>item.id===topic.parentId):undefined;return <Card key={topic.id} className={`topic-card${parent?' nested-topic':''}`}><div className="topic-head"><div><h3>{topic.name}</h3>{parent&&<p>Part of {parent.name}</p>}{topic.description&&<p>{topic.description}</p>}</div><div className="topic-tags">{topic.scope==='additional'&&<Pill>Additional</Pill>}{topic.scope==='official'&&<Pill>Core syllabus</Pill>}<Pill>{statuses.find(x=>x[0]===topic.status)?.[1]}</Pill></div></div><label className="field-label">Learning status<select value={topic.status} onChange={e=>update(v=>({...v,topics:v.topics.map(x=>x.id===topic.id?{...x,status:e.target.value as TopicStatus}:x)}),'Topic status updated')}>{statuses.map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label><label className="field-label">Study notes<textarea value={topic.notes} onChange={e=>update(v=>({...v,topics:v.topics.map(x=>x.id===topic.id?{...x,notes:e.target.value}:x)}))} placeholder="Key concepts, doubts, examples..." rows={2}/></label>{subject==='dsa'&&<button className="open-lesson" onClick={()=>navigate(`/learn/topic/${topic.id}`)}>Open learning page <ChevronRight size={16}/></button>}</Card>})}</div>:<Empty title="No topics match" subtitle="Try another search or add the content in Admin."/>}</>}
 </>;
}
