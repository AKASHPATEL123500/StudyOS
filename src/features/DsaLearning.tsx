import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Code2,Lightbulb,RotateCcw} from 'lucide-react';
import {navigate} from '../app/router';
import {useData} from '../services/state';
import {Button,Card,Empty,Pill} from '../components/UI';
import type {ExerciseProgress,TopicStatus} from '../types';
import {recordLessonStudy,setExerciseProgress,setLessonProgress,updateTopicProgress} from '../progress';
import {CppCodeBlock} from './dsa/CppCodeBlock';
import {InteractiveVisualizer} from './dsa/InteractiveVisualizer';
import {PracticeSection} from './dsa/PracticeSection';
import {hinglishGuides} from './dsa/hinglishGuides';
import {nextDsaTopic} from './dsa/journey';

const states:[TopicStatus,string][]=[['not-started','Not started'],['learning','Learning'],['practicing','Practicing'],['revision','Revision needed'],['mastered','Mastered']];
const tabs=['Learn','Visualize','Code','Practice','Revision'] as const;
type LessonTab=typeof tabs[number];

export function DsaLearning({topicId}:{topicId:string}){
 const {s,update}=useData();
 const topic=s.topics.find(item=>item.id===topicId);
 const lesson=s.lessons.find(item=>item.topicId===topicId);
 const chapter=topic&&s.chapters.find(item=>item.id===topic.chapterId);
 const subject=chapter&&s.subjects.find(item=>item.id===chapter.subjectId);
 const parent=topic?.parentId?s.topics.find(item=>item.id===topic.parentId):undefined;
 const lessonProgress=lesson&&s.lessonProgress.find(item=>item.lessonId===lesson.id);
 const [tab,setTab]=useState<LessonTab>('Learn');
 useEffect(()=>{setTab('Learn')},[topicId]);
 useEffect(()=>{
  if(!topic||!lesson||lesson.status!=='published')return;
  const now=Date.now();
  update(store=>recordLessonStudy(store,lesson.id,topic.id,now));
 },[topicId,lesson?.id,lesson?.status]);
 if(!topic||!chapter)return <Empty title="Topic not found" subtitle="It may have been archived or removed from the curriculum."/>;
 const setTopic=(patch:Partial<Pick<typeof topic,'status'|'notes'|'revisionDate'>>,message?:string)=>update(store=>updateTopicProgress(store,topic.id,patch),message);
 if(subject?.id!=='dsa')return <><div className="page-heading"><button className="back-link" onClick={()=>navigate(`/learn/${subject?.categoryId||'ssc'}`)}><ArrowLeft size={16}/> Back to curriculum</button><span className="eyebrow">{subject?.name} · {chapter.name}</span><h1>{topic.name}</h1><p>Topic tracker · expanded lessons are available in the DSA in C++ path.</p></div><Card className="lesson-progress-card"><label className="field-label">Learning status<select value={topic.status} onChange={event=>setTopic({status:event.target.value as TopicStatus},'Topic progress updated')}>{states.map(([value,name])=><option value={value} key={value}>{name}</option>)}</select></label><label className="field-label">Learning notes<textarea rows={5} value={topic.notes} onChange={event=>setTopic({notes:event.target.value})}/></label><label className="field-label">Revision date<input type="date" value={topic.revisionDate||''} onChange={event=>setTopic({revisionDate:event.target.value})}/></label></Card></>;
 if(!lesson||lesson.status!=='published')return <><div className="page-heading"><button className="back-link" onClick={()=>navigate('/learn/cs')}><ArrowLeft size={16}/> Back to curriculum</button><span className="eyebrow">DSA IN C++ · {chapter.name}</span><h1>{topic.name}</h1></div><Card className="preparing-card"><span className="preparing-icon"><Code2 size={24}/></span><h2>Lesson being prepared</h2><p>This topic is in the curriculum and remains fully trackable. A reviewed lesson will be published here when its explanations, C++ examples and exercises are ready.</p>{parent&&<p>Part of <b>{parent.name}</b></p>}<label className="field-label">Topic progress<select value={topic.status} onChange={event=>setTopic({status:event.target.value as TopicStatus},'Topic progress updated')}>{states.map(([value,name])=><option value={value} key={value}>{name}</option>)}</select></label><label className="field-label">Learning notes<textarea rows={3} value={topic.notes} onChange={event=>setTopic({notes:event.target.value})}/></label><label className="field-label">Revision date<input type="date" value={topic.revisionDate||''} onChange={event=>setTopic({revisionDate:event.target.value})}/></label>{topic.lastStudiedAt&&<small>Last studied {new Date(topic.lastStudiedAt).toLocaleString('en-IN')}</small>}<a href="#/learn/cs">Return to the DSA curriculum</a></Card></>;
 const guide=hinglishGuides[topic.name];
 const lessonState=lessonProgress?.state||'not-started';
 const completedExercises=s.exerciseProgress.filter(item=>lesson.exercises.some(exercise=>exercise.id===item.exerciseId)&&item.state==='completed').length;
 const next=nextDsaTopic(s.topics,s.chapters,s.lessons,s.lessonProgress);
 const dsaTopics=s.topics.filter(item=>!item.archived&&s.chapters.find(ch=>ch.id===item.chapterId)?.subjectId==='dsa').sort((a,b)=>{
  const ca=s.chapters.find(x=>x.id===a.chapterId),cb=s.chapters.find(x=>x.id===b.chapterId);
  return (ca?.order??0)-(cb?.order??0)||(a.order-b.order);
 });
 const nextTopic=next?.id===topic.id?dsaTopics.slice(dsaTopics.findIndex(item=>item.id===topic.id)+1).find(item=>s.lessons.some(x=>x.topicId===item.id&&x.status==='published')&&s.lessonProgress.find(x=>x.lessonId===`lesson-${item.id}`)?.state!=='completed'):next;
 const setExercise=(exerciseId:string,state:ExerciseProgress['state'])=>update(store=>setExerciseProgress(store,exerciseId,state),'Exercise progress updated');
 const markComplete=()=>update(store=>setLessonProgress(store,lesson.id,'completed'),'Lesson marked complete');
 const statusLabel=states.find(([value])=>value===topic.status)?.[1]||'Not started';
 return <div className="dsa-lesson">
  <header className="lesson-heading"><button className="back-link" onClick={()=>navigate('/learn/cs')}><ArrowLeft size={16}/> DSA curriculum</button><div className="lesson-breadcrumb">CS & Engineering <span>/</span> DSA in C++ <span>/</span> {chapter.name}</div><h1>{topic.name}</h1><p>Concept samjho, steps trace karo, phir khud implement karke dekho.</p><div className="lesson-meta"><Pill>{statusLabel}</Pill><span>{completedExercises}/{lesson.exercises.length} lesson exercises solved</span><span>{lessonState==='completed'?'Lesson complete':'Lesson in progress'}</span></div></header>
  <nav className="lesson-tabs" role="tablist" aria-label="Lesson sections">{tabs.map((item,index)=><button key={item} id={`lesson-tab-${index}`} role="tab" aria-selected={tab===item} aria-controls="lesson-tabpanel" className={tab===item?'selected':''} onClick={()=>setTab(item)}>{item}</button>)}</nav>
  <div id="lesson-tabpanel" role="tabpanel" aria-labelledby={`lesson-tab-${tabs.indexOf(tab)}`} className="lesson-tab-content">
   {tab==='Learn'&&<LearnContent topicName={topic.name} lesson={lesson} guide={guide}/>}
   {tab==='Visualize'&&<InteractiveVisualizer topicName={topic.name}/>}
   {tab==='Code'&&<CodeContent lesson={lesson}/>}
   {tab==='Practice'&&<PracticeSection topic={topic} lesson={lesson}/>}
   {tab==='Revision'&&<section className="revision-content">
    <div className="practice-intro"><span className="eyebrow">REVIEW & RETRIEVE</span><h2>Revision</h2><p>Recall the idea without peeking, then use your notes to fill any gaps.</p></div>
    <Card><h3>Three takeaways</h3><ul>{(guide?.recap||lesson.takeaways).map(item=><li key={item}>{item}</li>)}</ul><h3>Quick self-check</h3><p>{lesson.assignment}</p></Card>
    <Card className="revision-controls"><label className="field-label">Topic progress<select value={topic.status} onChange={event=>setTopic({status:event.target.value as TopicStatus},'Topic progress updated')}>{states.map(([value,name])=><option value={value} key={value}>{name}</option>)}</select></label><label className="field-label">Learning notes<textarea rows={4} value={topic.notes} onChange={event=>setTopic({notes:event.target.value})} placeholder="What clicked? What do you want to revisit?"/></label><label className="field-label">Revision date<input type="date" value={topic.revisionDate||''} onChange={event=>setTopic({revisionDate:event.target.value})}/></label>{topic.lastStudiedAt&&<p className="muted">Last studied {new Date(topic.lastStudiedAt).toLocaleString('en-IN')}</p>}<div className="problem-actions"><Button onClick={markComplete}><CheckCircle2 size={17}/>{lessonState==='completed'?'Lesson completed':'Mark lesson complete'}</Button><Button variant="ghost" onClick={()=>update(store=>setLessonProgress(store,lesson.id,'not-started'),'Lesson progress reset')}><RotateCcw size={15}/> Reset lesson progress</Button></div></Card>
    {nextTopic?<Card className="next-topic-card"><div><span className="eyebrow">NEXT RECOMMENDED CONCEPT</span><h3>{nextTopic.name}</h3><p>Current published lessons ke order aur tumhare completion record ke basis par.</p></div><Button variant="ghost" onClick={()=>navigate('/learn/topic/'+nextTopic.id)}>Continue <ArrowRight size={16}/></Button></Card>:<Card><p className="muted">No next published lesson is available yet. Other DSA topics remain in the curriculum with a clear preparation status.</p><button className="text-action" onClick={()=>navigate('/learn/cs')}>Choose another topic <ArrowRight size={15}/></button></Card>}
    <details className="lesson-resources"><summary>References and resources</summary><ul>{lesson.resources.map(resource=><li key={resource}><a href={resource} target="_blank" rel="noreferrer">{resource}</a></li>)}</ul></details>
   </section>}
  </div>
 </div>;
}

function LearnContent({topicName,lesson,guide}:{topicName:string;lesson:import('../types').DSALesson;guide:typeof hinglishGuides[string]|undefined}){
 return <div className="learn-content">
  <section className="learn-block"><span className="learn-step-number">01</span><div><span className="eyebrow">HOOK · WHY THIS CONCEPT?</span><h2>{topicName} kya hai?</h2><p>{guide?.hook||lesson.introduction}</p><p className="muted">{lesson.purpose}</p></div></section>
  <section className="learn-block"><span className="learn-step-number">02</span><div><span className="eyebrow">DAILY-LIFE MODEL</span><h2>Ek simple analogy</h2><Card className="analogy-card"><Lightbulb size={19}/><p>{guide?.analogy||lesson.analogy}</p></Card></div></section>
  <section className="learn-block"><span className="learn-step-number">03</span><div><span className="eyebrow">CORE IDEA</span><h2>Chhote steps mein samjho</h2><ol className="hinglish-points">{(guide?.core||lesson.steps).map(item=><li key={item}>{item}</li>)}</ol><p className="learn-use"><b>Real code mein use:</b> {guide?.practical||lesson.purpose}</p></div></section>
  <section className="learn-block"><span className="learn-step-number">04</span><div><span className="eyebrow">UNDER THE HOOD</span><h2>Computer andar kya karta hai?</h2><div className="lesson-steps">{lesson.steps.map((step,index)=><Card className="lesson-step" key={step}><span>{String(index+1).padStart(2,'0')}</span><p>{step}</p></Card>)}</div><details className="lesson-prerequisites"><summary>Prerequisites</summary><ul>{lesson.prerequisites.map(item=><li key={item}>{item}</li>)}</ul></details></div></section>
  <section className="learn-block"><span className="learn-step-number">05</span><div><span className="eyebrow">DEBUG SMARTER</span><h2>Common mistakes</h2><ul className="mistake-list">{(guide?.mistakes||lesson.mistakes).slice(0,4).map(item=><li key={item}>{item}</li>)}</ul></div></section>
  <Card className="learn-next"><BookOpen size={19}/><div><b>Ab visual mein dekho</b><p>Same concept ko step-by-step run karke values aur operation observe karo.</p></div></Card>
 </div>;
}

function CodeContent({lesson}:{lesson:import('../types').DSALesson}){
 return <div className="code-learning">
  <div className="practice-intro"><span className="eyebrow">C++17 · FROM SCRATCH</span><h2>{lesson.example.title}</h2><p>Yeh static example hai—browser mein compile ya execute nahi hota. Code ko khud trace karo, phir system par C++17 compiler se run kar sakte ho.</p></div>
  <CppCodeBlock code={lesson.example.code}/>
  <div className="problem-io"><div><b>Sample input</b><p>{lesson.example.input}</p></div><div><b>Expected output</b><p>{lesson.example.output}</p></div></div>
  <section className="lesson-section"><h2>Dry run</h2><Card className="dry-run"><div className="table-scroll"><table><thead><tr>{lesson.dryRun.columns.map(column=><th key={column}>{column}</th>)}</tr></thead><tbody>{lesson.dryRun.rows.map((row,index)=><tr key={index}>{row.map((cell,column)=><td key={column}>{cell}</td>)}</tr>)}</tbody></table></div></Card></section>
  <section className="lesson-section"><h2>Complexity</h2><Card className="complexity-card"><p>{lesson.complexity.explanation}</p><div className="complexity-grid"><span>Best<b>{lesson.complexity.best}</b></span><span>Average<b>{lesson.complexity.average}</b></span><span>Worst<b>{lesson.complexity.worst}</b></span><span>Space<b>{lesson.complexity.space}</b></span></div></Card></section>
  <section className="lesson-section"><h2>Edge cases to test</h2><Card><ul>{lesson.mistakes.map(item=><li key={item}>{item}</li>)}</ul></Card></section>
 </div>;
}
