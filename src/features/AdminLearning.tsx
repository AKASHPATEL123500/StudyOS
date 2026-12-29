import {useEffect,useMemo,useState} from 'react';
import {Save} from 'lucide-react';
import {useData} from '../services/state';
import {Button,Card,Empty} from '../components/UI';
import {validateLesson} from '../curriculum';
import type {DSALesson} from '../types';

const lines=(value:string)=>value.split('\n').map(item=>item.trim()).filter(Boolean);
const readyToPublish=(lesson:DSALesson)=>lesson.introduction.trim().length>30&&lesson.purpose.trim().length>20&&lesson.analogy.trim().length>20&&lesson.steps.length>=3&&lesson.example.code.trim().length>20&&lesson.dryRun.columns.length>0&&lesson.dryRun.rows.length>0&&lesson.exercises.length>0&&lesson.takeaways.length>=3&&lesson.assignment.trim().length>15;
const emptyLesson=(topicId:string):DSALesson=>({id:`lesson-${topicId}`,topicId,status:'preparing',introduction:'',purpose:'',prerequisites:[],analogy:'',steps:[],diagram:[],example:{title:'',language:'cpp',code:'',input:'',output:''},dryRun:{columns:[],rows:[]},complexity:{best:'',average:'',worst:'',space:'',explanation:''},mistakes:[],exercises:[],takeaways:[],assignment:'',resources:[]});

export function AdminLessons(){
 const {s,update}=useData();
 const lessonTopics=useMemo(()=>s.topics.filter(topic=>s.chapters.find(chapter=>chapter.id===topic.chapterId)?.subjectId==='dsa').sort((a,b)=>a.name.localeCompare(b.name)),[s.topics,s.chapters]);
 const [topicId,setTopicId]=useState(lessonTopics[0]?.id||'');
 const lesson=s.lessons.find(item=>item.topicId===topicId);
 const fallback=emptyLesson(topicId);
 const [draft,setDraft]=useState<DSALesson|null>(null);
 const [exerciseJson,setExerciseJson]=useState('');
 const [dryRunJson,setDryRunJson]=useState('');
 const [message,setMessage]=useState('');
 useEffect(()=>{const current=lesson||fallback;setDraft(structuredClone(current));setExerciseJson(JSON.stringify(current.exercises,null,2));setDryRunJson(JSON.stringify(current.dryRun,null,2));setMessage('')},[topicId,lesson?.id]);
 if(!lessonTopics.length)return <Empty title="No DSA topics available"/>;
 const selected=draft||lesson||fallback;
 const patch=(data:Partial<DSALesson>)=>setDraft(current=>current?{...current,...data}:current);
 const save=()=>{
  try{
   const exercises=JSON.parse(exerciseJson);
   const dryRun=JSON.parse(dryRunJson);
   const next={...selected,exercises,dryRun};
   if(!validateLesson(next)){setMessage('Lesson data is invalid. Check exercise fields and the dry-run JSON.');return;}
   if(next.status==='published'&&!readyToPublish(next)){setMessage('This lesson needs a complete explanation, at least three steps, a code example, dry run, exercise, three takeaways and assignment before publishing.');return;}
   update(store=>({...store,lessons:store.lessons.some(item=>item.id===next.id)?store.lessons.map(item=>item.id===next.id?next:item):[...store.lessons,next]}),'DSA lesson saved');
   setDraft(next);setExerciseJson(JSON.stringify(next.exercises,null,2));setDryRunJson(JSON.stringify(next.dryRun,null,2));setMessage('Lesson saved.');
  }catch(error){setMessage(`Could not parse lesson JSON: ${String(error)}`);}
 };
 return <>
  <div className="admin-page-head"><div><span className="eyebrow">LEARNING CONTENT</span><h1>DSA lesson editor</h1><p>Edit structured lessons and practice. Preparing lessons stay clearly marked until reviewed.</p></div></div>
  <Card className="form-card"><label className="field-label">Topic<select value={topicId} onChange={event=>setTopicId(event.target.value)}>{lessonTopics.map(topic=><option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label><div className="lesson-editor-status"><span>Status: <b>{selected.status==='published'?'Published':'Lesson being prepared'}</b></span><Button variant="ghost" onClick={()=>patch({status:selected.status==='published'?'preparing':'published'})}>{selected.status==='published'?'Unpublish':'Prepare to publish'}</Button></div></Card>
  <Card className="lesson-editor">
   <label className="field-label">Introduction<textarea rows={4} value={selected.introduction} onChange={event=>patch({introduction:event.target.value})}/></label>
   <label className="field-label">Why it exists<textarea rows={3} value={selected.purpose} onChange={event=>patch({purpose:event.target.value})}/></label>
   <label className="field-label">Prerequisites · one per line<textarea rows={3} value={selected.prerequisites.join('\n')} onChange={event=>patch({prerequisites:lines(event.target.value)})}/></label>
   <label className="field-label">Daily-life analogy<textarea rows={3} value={selected.analogy} onChange={event=>patch({analogy:event.target.value})}/></label>
   <label className="field-label">Algorithm steps · one per line<textarea rows={5} value={selected.steps.join('\n')} onChange={event=>patch({steps:lines(event.target.value)})}/></label>
   <label className="field-label">Diagram lines · one per line<textarea rows={5} value={selected.diagram.join('\n')} onChange={event=>patch({diagram:lines(event.target.value)})}/></label>
   <label className="field-label">C++17 code example<textarea className="code-editor" rows={12} value={selected.example.code} onChange={event=>patch({example:{...selected.example,code:event.target.value}})}/></label>
   <label className="field-label">Example title<input value={selected.example.title} onChange={event=>patch({example:{...selected.example,title:event.target.value}})}/></label>
   <div className="editor-pair"><label className="field-label">Sample input<textarea rows={2} value={selected.example.input} onChange={event=>patch({example:{...selected.example,input:event.target.value}})}/></label><label className="field-label">Expected output<textarea rows={2} value={selected.example.output} onChange={event=>patch({example:{...selected.example,output:event.target.value}})}/></label></div>
   <label className="field-label">Dry-run table JSON<textarea className="code-editor" rows={8} value={dryRunJson} onChange={event=>setDryRunJson(event.target.value)}/></label>
   <div className="editor-pair">{(['best','average','worst','space'] as const).map(key=><label className="field-label" key={key}>{key} complexity<input value={selected.complexity[key]} onChange={event=>patch({complexity:{...selected.complexity,[key]:event.target.value}})}/></label>)}</div>
   <label className="field-label">Complexity explanation<textarea rows={3} value={selected.complexity.explanation} onChange={event=>patch({complexity:{...selected.complexity,explanation:event.target.value}})}/></label>
   <label className="field-label">Common mistakes · one per line<textarea rows={4} value={selected.mistakes.join('\n')} onChange={event=>patch({mistakes:lines(event.target.value)})}/></label>
   <label className="field-label">Practice problems, hints, solutions and test cases · JSON<textarea className="code-editor" rows={15} value={exerciseJson} onChange={event=>setExerciseJson(event.target.value)}/></label>
   <label className="field-label">Three takeaways · one per line<textarea rows={3} value={selected.takeaways.join('\n')} onChange={event=>patch({takeaways:lines(event.target.value)})}/></label>
   <label className="field-label">Practical assignment<textarea rows={3} value={selected.assignment} onChange={event=>patch({assignment:event.target.value})}/></label>
   <label className="field-label">Resource URLs · one per line<textarea rows={3} value={selected.resources.join('\n')} onChange={event=>patch({resources:lines(event.target.value)})}/></label>
   {message&&<p className="admin-form-message" role="status">{message}</p>}
   <Button onClick={save}><Save size={16}/> Save lesson</Button>
  </Card>
 </>;
}
