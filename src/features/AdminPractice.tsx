import {useEffect,useMemo,useState} from 'react';
import {Save} from 'lucide-react';
import {Button,Card,Empty} from '../components/UI';
import {useData} from '../services/state';
import type {PracticeProblem} from '../types';
import {seedPracticeProblems,validatePracticeProblem} from './dsa/practiceProblems';

export function AdminPractice(){
 const {s,update}=useData();
 const initial=s.practiceProblems?.length?s.practiceProblems:seedPracticeProblems();
 const topics=useMemo(()=>[...new Set(initial.map(problem=>problem.topicName))].sort(),[initial]);
 const [topicName,setTopicName]=useState(topics[0]||'');
 const selected=(s.practiceProblems||initial).filter(problem=>problem.topicName===topicName);
 const [json,setJson]=useState(JSON.stringify(selected,null,2));
 const [message,setMessage]=useState('');
 useEffect(()=>{setJson(JSON.stringify(selected,null,2));setMessage('')},[topicName]);
 if(!topics.length)return <Empty title="No curated problems available"/>;
 const save=()=>{
  try{
   const parsed:unknown=JSON.parse(json);
   if(!Array.isArray(parsed)||!parsed.every(validatePracticeProblem)){setMessage('Invalid problem data. Check required fields, difficulty and string arrays.');return}
   const problems=parsed as PracticeProblem[];
   if(problems.some(problem=>problem.topicName!==topicName)){setMessage('Every problem in this editor must remain assigned to the selected topic.');return}
   if(new Set(problems.map(problem=>problem.id)).size!==problems.length){setMessage('Problem IDs must be unique.');return}
   const allOther=(s.practiceProblems||initial).filter(problem=>problem.topicName!==topicName);
   if(new Set([...allOther.map(problem=>problem.id),...problems.map(problem=>problem.id)]).size!==allOther.length+problems.length){setMessage('Problem IDs must be unique across all topics.');return}
   if(selected.some(saved=>!problems.some(problem=>problem.id===saved.id))){setMessage('Keep existing problems and set `archived: true` to hide a seeded problem; removing it would cause the migration to restore it.');return}
   update(store=>({...store,practiceProblems:[...(store.practiceProblems||initial).filter(problem=>problem.topicName!==topicName),...problems]}),'DSA practice problems updated');
   setMessage('Practice problems saved. Learner pages now show the updated order and content.');
  }catch(error){setMessage(`Could not parse problem JSON: ${String(error)}`)}
 };
 return <>
  <div className="admin-page-head"><div><span className="eyebrow">DSA PRACTICE</span><h1>Practice manager</h1><p>Edit problem prompts, difficulty, hints, solutions, test cases and order. Learner progress remains keyed to stable problem IDs.</p></div></div>
  <Card className="form-card"><label className="field-label">Curriculum topic<select value={topicName} onChange={event=>setTopicName(event.target.value)}>{topics.map(name=><option value={name} key={name}>{name}</option>)}</select></label><p className="muted">Edit the structured JSON array. Keep stable IDs; set `archived` to true to hide seeded content without losing it during migrations. Solutions remain hidden on learner pages until explicitly revealed.</p></Card>
  <Card className="form-card"><label className="field-label">Problems JSON<textarea className="code-editor" rows={28} spellCheck={false} value={json} onChange={event=>setJson(event.target.value)}/></label>{message&&<p className="admin-form-message" role="status">{message}</p>}<Button onClick={save}><Save size={16}/> Save practice problems</Button></Card>
 </>;
}
