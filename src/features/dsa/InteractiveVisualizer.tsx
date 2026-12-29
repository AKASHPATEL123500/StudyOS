import {useEffect,useMemo,useState} from 'react';
import {Pause,Play,RotateCcw,StepBack,StepForward} from 'lucide-react';
import {Card} from '../../components/UI';
import {visualizerForTopic,type VisualizerDefinition,type VisualizerKind,type VisualizerStep} from './visualizer';

const cellX=(index:number,count:number)=>45+index*(630/Math.max(count,1));

function ArrayDiagram({definition,current}: {definition:VisualizerDefinition;current:VisualizerStep}){
 const {kind}=definition;
 const width=630/Math.max(current.values.length,1);
 return <svg viewBox="0 0 720 185" role="img" aria-label={`${definition.title}: ${current.operation}`} className="visualizer-svg">
  <defs><marker id={`arrow-${kind}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#a5b4fc"/></marker></defs>
  {current.values.map((value,index)=>{
   const x=45+index*width,active=current.active.includes(index);
   return <g key={`${index}-${value}`}>
    <rect x={x+2} y="55" width={width-4} height="48" rx="5" className={active?'viz-cell active':'viz-cell'}/>
    <text x={x+width/2} y="84" textAnchor="middle" className="viz-value">{value}</text>
    {kind==='prefix-sum'&&<text x={x+width/2} y="126" textAnchor="middle" className="viz-note">{current.labels[index]||''}</text>}
    {kind!=='prefix-sum'&&current.labels[index]&&<text x={x+width/2} y="128" textAnchor="middle" className="viz-pointer-label">{current.labels[index]}</text>}
    <text x={x+width/2} y="35" textAnchor="middle" className="viz-index">index {index}</text>
   </g>;
  })}
  {kind==='two-pointers'&&current.active.length===2&&<path d={`M${cellX(current.active[0],current.values.length)} 150 L${cellX(current.active[1],current.values.length)} 150`} stroke="#a5b4fc" strokeWidth="2" markerEnd={`url(#arrow-${kind})`}/>}
  <text x="45" y="174" className="viz-caption">{kind==='binary-search'?'Sorted input · discard the impossible half':kind==='sliding-window'?'Highlighted cells form the current contiguous window':kind==='prefix-sum'?'prefix[i] = sum of values from index 0 through i':'Each highlighted cell is the current operation'}</text>
 </svg>;
}

function PointerDiagram({step}: {step:VisualizerStep}){
 const hasPointer=!step.operation.startsWith('1');
 const changed=step.operation.startsWith('4');
 return <svg viewBox="0 0 720 215" role="img" aria-label={`Pointer memory diagram: ${step.operation}`} className="visualizer-svg">
  <defs><marker id="memory-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0,0 L9,4 L0,8 Z" fill="#a5b4fc"/></marker></defs>
  <text x="50" y="35" className="viz-caption">Example addresses only — actual memory addresses vary</text>
  <rect x="95" y="73" width="190" height="72" rx="9" className={changed?'viz-cell active':'viz-cell'}/>
  <text x="190" y="100" textAnchor="middle" className="viz-index">score · 0x100</text>
  <text x="190" y="128" textAnchor="middle" className="viz-value">{changed?'9':'7'}</text>
  {hasPointer&&<><rect x="450" y="73" width="190" height="72" rx="9" className="viz-cell"/><text x="545" y="100" textAnchor="middle" className="viz-index">address · pointer</text><text x="545" y="128" textAnchor="middle" className="viz-value">0x100</text><path d="M450 109 C390 109 370 109 290 109" stroke="#a5b4fc" strokeWidth="2.5" markerEnd="url(#memory-arrow)"/><text x="368" y="95" textAnchor="middle" className="viz-note">{step.operation.startsWith('3')?'dereference':'stores address'}</text></>}
  <text x="95" y="177" className="viz-caption">{hasPointer?'*address reads or updates the object at 0x100':'A local variable stores a value at an illustrative address.'}</text>
 </svg>;
}

function HeapDiagram({step}: {step:VisualizerStep}){
 const allocated=step.operation.startsWith('2')||step.operation.startsWith('3');
 return <svg viewBox="0 0 720 220" role="img" aria-label={`Dynamic memory state: ${step.operation}`} className="visualizer-svg">
  <defs><marker id="heap-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0,0 L9,4 L0,8 Z" fill="#a5b4fc"/></marker></defs>
  <text x="50" y="36" className="viz-caption">Pointer variable (local scope)</text>
  <rect x="50" y="58" width="165" height="56" rx="8" className="viz-cell"/>
  <text x="132" y="81" textAnchor="middle" className="viz-index">values</text>
  <text x="132" y="101" textAnchor="middle" className="viz-note">{allocated?'owns array':'not allocated'}</text>
  {allocated?<><line x1="215" y1="86" x2="280" y2="86" stroke="#a5b4fc" strokeWidth="2" markerEnd="url(#heap-arrow)"/><text x="245" y="72" textAnchor="middle" className="viz-note">address</text></>:null}
  <text x="290" y="36" className="viz-caption">{allocated?'Free-store array · new int[3]':'Free-store array · released'}</text>
  {allocated?step.values.map((value,index)=><g key={index}><rect x={290+index*125} y="58" width="112" height="56" rx="7" className={step.active.includes(index)?'viz-cell active':'viz-cell'}/><text x={346+index*125} y="82" textAnchor="middle" className="viz-index">index {index}</text><text x={346+index*125} y="103" textAnchor="middle" className="viz-value">{value}</text></g>):<text x="290" y="90" className="viz-note">no live elements</text>}
  <text x="50" y="157" className="viz-caption">{allocated?'Release exactly once with delete[] before the owning scope ends.':'After delete[], the old pointer must never be dereferenced.'}</text>
  <text x="50" y="184" className="viz-caption">Manual allocation is for understanding ownership; production C++ usually prefers RAII containers.</text>
 </svg>;
}

function StackDiagram({kind,step}: {kind:VisualizerKind;step:VisualizerStep}){
 const frames=kind==='recursion'?step.labels:step.labels;
 const linked=kind==='linked-list';
 return <svg viewBox="0 0 720 235" role="img" aria-label={`${linked?'Linked list':'Recursion stack'} state: ${step.operation}`} className="visualizer-svg">
  {linked?<>
   {step.values.map((value,index)=>{
    const x=70+index*205;
    return <g key={index}>
     <rect x={x} y="77" width="125" height="66" rx="8" className={step.active.includes(index)?'viz-cell active':'viz-cell'}/>
     <text x={x+62} y="105" textAnchor="middle" className="viz-index">{index===0?'head →':''}</text>
     <text x={x+62} y="129" textAnchor="middle" className="viz-value">{value}</text>
     {index<step.values.length-1&&<g><line x1={x+125} y1="110" x2={x+198} y2="110" stroke="#a5b4fc" strokeWidth="2"/><path d={`M${x+190} 104 l9 6 -9 6`} fill="none" stroke="#a5b4fc" strokeWidth="2"/></g>}
    </g>;
   })}
   <text x={75+Math.max(0,step.values.length-1)*205+125} y="116" className="viz-note">→ null</text>
   <text x="70" y="190" className="viz-caption">A node stores data and a link; deletion rewires links before freeing memory.</text>
  </>:<>
   {frames.map((frame,index)=>{
    const y=190-index*47;
    return <g key={index}>
     <rect x="190" y={y-31} width="340" height="38" rx="6" className={step.active.includes(index)?'viz-cell active':'viz-cell'}/>
     <text x="210" y={y-7} className="viz-index">{frame}</text>
     <text x="555" y={y-7} className="viz-note">{index===frames.length-1?'top of stack':''}</text>
    </g>;
   })}
   <text x="190" y="218" className="viz-caption">New calls are pushed above waiting calls; returns unwind the stack.</text>
  </>}
 </svg>;
}

function Diagram({definition,current}: {definition:VisualizerDefinition;current:VisualizerStep}){
 if(definition.kind==='pointers')return <PointerDiagram step={current}/>;
 if(definition.kind==='dynamic-memory')return <HeapDiagram step={current}/>;
 if(definition.kind==='recursion'||definition.kind==='linked-list')return <StackDiagram kind={definition.kind} step={current}/>;
 return <ArrayDiagram definition={definition} current={current}/>;
}

export function InteractiveVisualizer({topicName}:{topicName:string}){
 const definition=useMemo(()=>visualizerForTopic(topicName),[topicName]);
 const [index,setIndex]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [speed,setSpeed]=useState(1000);
 useEffect(()=>{setIndex(0);setPlaying(false)},[topicName]);
 useEffect(()=>{
  if(!playing||!definition)return;
  const timer=window.setInterval(()=>setIndex(current=>Math.min(definition.steps.length-1,current+1)),speed);
  return ()=>window.clearInterval(timer);
 },[playing,speed,definition]);
 useEffect(()=>{if(playing&&definition&&index===definition.steps.length-1)setPlaying(false)},[playing,index,definition]);
 if(!definition)return <Card className="visualizer-unavailable"><b>Visual walkthrough coming soon</b><p>This topic stays trackable. An accurate topic-specific visualization will be added with its reviewed lesson.</p></Card>;
 const current=definition.steps[index];
 return <Card className="interactive-visualizer">
  <div className="visualizer-heading"><div><span className="eyebrow">INTERACTIVE WALKTHROUGH</span><h2>{definition.title}</h2><p>{definition.input}</p></div><span className="viz-step-count">Step {index+1} of {definition.steps.length}</span></div>
  <div className="visualizer-canvas"><Diagram definition={definition} current={current}/></div>
  <div className="visualizer-explanation" aria-live="polite"><span>{current.operation}</span><p>{current.explanation}</p>{current.result&&<b>{current.result}</b>}</div>
  <div className="visualizer-controls">
   <button className="icon-btn" aria-label="Reset visualization" onClick={()=>{setPlaying(false);setIndex(0)}}><RotateCcw size={17}/></button>
   <button className="icon-btn" aria-label="Previous step" disabled={index===0} onClick={()=>{setPlaying(false);setIndex(value=>Math.max(0,value-1))}}><StepBack size={17}/></button>
   <button className="btn primary" onClick={()=>setPlaying(value=>!value)} aria-label={playing?'Pause visualization':'Play visualization'}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play'}</button>
   <button className="icon-btn" aria-label="Next step" disabled={index===definition.steps.length-1} onClick={()=>{setPlaying(false);setIndex(value=>Math.min(definition.steps.length-1,value+1))}}><StepForward size={17}/></button>
   <label className="visualizer-speed">Speed <select value={speed} onChange={event=>setSpeed(Number(event.target.value))}><option value={1500}>Slow</option><option value={1000}>Normal</option><option value={500}>Fast</option></select></label>
  </div>
 </Card>;
}
