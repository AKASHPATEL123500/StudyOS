import {useState} from 'react';
import {CheckCircle2,RotateCcw} from 'lucide-react';
import {Button,Card,Pill} from '../../components/UI';
import {useData} from '../../services/state';
import {localDate} from '../../utils';
import type {DSALesson,ExerciseProgress,PracticeProblem,Topic} from '../../types';
import {CppCodeBlock} from './CppCodeBlock';
import {practiceForTopic} from './practiceProblems';

type RevealKey='hint1'|'hint2'|'approach'|'solution'|'dryRun'|'complexity';
const toggleKey=(id:string,key:RevealKey)=>`${id}:${key}`;

export function PracticeSection({topic,lesson}:{topic:Topic;lesson:DSALesson}){
 const {s,update}=useData();
 const [revealed,setRevealed]=useState<Record<string,boolean>>({});
 const problems=(s.practiceProblems||practiceForTopic(topic.name).map(item=>({...item,topicName:topic.name}))).filter(item=>item.topicName===topic.name&&!item.archived);
 const exerciseState=(id:string)=>s.exerciseProgress.find(item=>item.exerciseId===id)?.state||'not-started';
 const setExercise=(id:string,state:ExerciseProgress['state'])=>update(store=>{
  const progress={exerciseId:id,state,completedAt:state==='completed'?Date.now():undefined};
  return {...store,exerciseProgress:store.exerciseProgress.some(item=>item.exerciseId===id)?store.exerciseProgress.map(item=>item.exerciseId===id?progress:item):[...store.exerciseProgress,progress]};
 },'Practice progress updated');
 const revise=()=>update(store=>({...store,topics:store.topics.map(item=>item.id===topic.id?{...item,status:'revision',revisionDate:localDate()}:item)}),'Topic added to revision');
 const toggle=(id:string,key:RevealKey)=>setRevealed(value=>({...value,[toggleKey(id,key)]:!value[toggleKey(id,key)]}));
 const expanded=(id:string,key:RevealKey)=>!!revealed[toggleKey(id,key)];

 return <div className="practice-section">
  <div className="practice-intro"><span className="eyebrow">APPLY THE CONCEPT</span><h2>Practice this topic</h2><p>Try each problem first. Hints, approach and solution are separate—opening a solution never marks a problem solved.</p></div>
  {problems.length>0&&<section className="practice-group"><h3>Recommended for {topic.name}</h3>{problems.map(problem=><ProblemCard key={problem.id} problem={problem} expanded={expanded} toggle={toggle} state={exerciseState(problem.id)} setState={setExercise} onRevise={revise}/>)}</section>}
  <section className="practice-group"><h3>Lesson exercises</h3>{lesson.exercises.map(exercise=><Card className="practice-card" key={exercise.id}>
   <div className="practice-title"><div><Pill>{exercise.difficulty}</Pill><h4>{exercise.title}</h4></div>{exerciseState(exercise.id)==='completed'&&<CheckCircle2 size={18} aria-label="Solved"/>}</div>
   <p>{exercise.prompt}</p><details className="problem-reveal"><summary>Hint</summary><p>{exercise.hint}</p></details>
   <div className="problem-actions"><Button variant="ghost" onClick={()=>setExercise(exercise.id,'in-progress')}>Mark attempted</Button><Button onClick={()=>setExercise(exercise.id,'completed')}>Mark solved</Button><Button variant="ghost" onClick={revise}><RotateCcw size={15}/> Mark for revision</Button></div>
   <details className="problem-reveal"><summary>Show approach and solution</summary><p>{exercise.approach}</p><CppCodeBlock code={exercise.solution}/><p>{exercise.complexity}</p><ul>{exercise.tests.map(test=><li key={test}>{test}</li>)}</ul></details>
  </Card>)}</section>
 </div>;
}

function ProblemCard({problem,expanded,toggle,state,setState,onRevise}:{problem:PracticeProblem;expanded:(id:string,key:RevealKey)=>boolean;toggle:(id:string,key:RevealKey)=>void;state:ExerciseProgress['state'];setState:(id:string,state:ExerciseProgress['state'])=>void;onRevise:()=>void}){
 const revealButton=(key:RevealKey,title:string)=> <button className="reveal-button" aria-expanded={expanded(problem.id,key)} onClick={()=>toggle(problem.id,key)}>{expanded(problem.id,key)?`Hide ${title}`:title}</button>;
 return <Card className="practice-card">
  <div className="practice-title"><div><Pill>{problem.difficulty}</Pill><h4>{problem.title}</h4></div>{state==='completed'&&<CheckCircle2 size={18} aria-label="Solved"/>}</div>
  {problem.prerequisites.length>0&&<p className="problem-prerequisites">Prerequisites: {problem.prerequisites.join(' · ')}</p>}
  <p>{problem.statement}</p>
  <div className="problem-io"><div><b>Input</b><p>{problem.input}</p></div><div><b>Output</b><p>{problem.output}</p></div></div>
  <details className="problem-reveal"><summary>Example and constraints</summary><p>{problem.example}</p><p>{problem.constraints}</p></details>
  <div className="problem-reveals">
   {revealButton('hint1','Read Hint 1')}{expanded(problem.id,'hint1')&&<p className="reveal-content">{problem.hint1}</p>}
   {revealButton('hint2','Read Hint 2')}{expanded(problem.id,'hint2')&&<p className="reveal-content">{problem.hint2}</p>}
   {revealButton('approach','Show approach')}{expanded(problem.id,'approach')&&<p className="reveal-content">{problem.approach}</p>}
   {revealButton('solution','Reveal C++ solution')}{expanded(problem.id,'solution')&&<div className="reveal-content"><p>Solution reveal does not mark the problem solved. Mark it yourself after you can implement and explain it.</p><CppCodeBlock code={problem.solution}/></div>}
   {revealButton('dryRun','View dry run')}{expanded(problem.id,'dryRun')&&<ol className="reveal-content">{problem.dryRun.map(line=><li key={line}>{line}</li>)}</ol>}
   {revealButton('complexity','View complexity')}{expanded(problem.id,'complexity')&&<p className="reveal-content">{problem.complexity}</p>}
  </div>
  <div className="problem-actions"><Button variant="ghost" aria-pressed={state==='in-progress'} onClick={()=>setState(problem.id,'in-progress')}>Mark attempted</Button><Button aria-pressed={state==='completed'} onClick={()=>setState(problem.id,'completed')}>Mark solved</Button><Button variant="ghost" onClick={onRevise}><RotateCcw size={15}/> Mark for revision</Button></div>
 </Card>;
}
