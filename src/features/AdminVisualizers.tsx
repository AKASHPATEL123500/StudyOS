import {useMemo,useState} from 'react';
import {Card,Empty} from '../components/UI';
import {useData} from '../services/state';
import {InteractiveVisualizer} from './dsa/InteractiveVisualizer';
import {visualizerForTopic} from './dsa/visualizer';

export function AdminVisualizers(){
 const {s}=useData();
 const topics=useMemo(()=>s.topics.filter(topic=>!topic.archived&&s.chapters.some(chapter=>chapter.id===topic.chapterId&&chapter.subjectId==='dsa')&&visualizerForTopic(topic.name)).sort((a,b)=>a.name.localeCompare(b.name)),[s.topics,s.chapters]);
 const [topicId,setTopicId]=useState(topics[0]?.id||'');
 const selected=topics.find(topic=>topic.id===topicId)||topics[0];
 if(!selected)return <Empty title="No visualizers available" subtitle="Publish an interactive visualization for a DSA topic to preview it here."/>;
 return <>
  <div className="admin-page-head"><div><span className="eyebrow">DSA CONTENT QA</span><h1>Visualizer preview</h1><p>Replay visual walkthroughs and check their labels before learners see them.</p></div></div>
  <Card className="form-card"><label className="field-label">Visualized curriculum topic<select value={selected.id} onChange={event=>setTopicId(event.target.value)}>{topics.map(topic=><option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label><p className="muted">Visualization traces are structured TypeScript content, not learner progress. Edit trace definitions in the visualizer data module; each run starts from step one.</p></Card>
  <InteractiveVisualizer key={selected.id} topicName={selected.name}/>
 </>;
}
