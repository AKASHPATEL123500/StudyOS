import type {Store,Task,TimeBlock} from './types';
import {aggregateActivity,sessionStudyDate} from './activity';
export const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const niceDate=(iso:string)=>new Date(iso+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const dayIndex=(iso:string)=>new Date(iso+'T12:00:00').getDay();
export const mins=(n:number)=>{const total=Math.round(Math.max(0,n));return `${Math.floor(total/60)}h ${String(total%60).padStart(2,'0')}m`};
export const pct=(n:number,d:number)=>d>0?Math.min(100,Math.round(n/d*100)):0;
export const toTime=(min:number)=>`${Math.floor(min/60)}:${String(min%60).padStart(2,'0')}`;
export const taskCategory=(s:Store,t:Task)=>t.categoryId||s.subjects.find(x=>x.id===t.subjectId)?.categoryId||'cs';
export const studyMinutes=(s:Store,date?:string)=>{const totals=aggregateActivity(s.sessions,s.activitySettings.timeZone);return date===undefined?[...totals.values()].reduce((a,x)=>a+x,0):totals.get(date)||0};
export const categoryMinutes=(s:Store,id:string,date?:string)=>s.sessions.filter(x=>x.categoryId===id&&(!date||sessionStudyDate(x,s.activitySettings.timeZone)===date)).reduce((a,x)=>a+x.seconds/60,0);
export const activeBlocks=(s:Store,date:string)=>s.timeBlocks.filter(b=>!b.archived&&b.days.includes(dayIndex(date))).sort((a,b)=>a.start.localeCompare(b.start));
export function timeOverlap(a:TimeBlock,b:TimeBlock){const time=(x:string)=>Number(x.slice(0,2))*60+Number(x.slice(3));const ranges=(x:TimeBlock)=>{const start=time(x.start),end=time(x.end);return end>start?[[start,end]]:[[start,1440],[0,end]]};return a.days.some(d=>b.days.includes(d))&&ranges(a).some(([a1,a2])=>ranges(b).some(([b1,b2])=>a1<b2&&b1<a2))}
export const mastery=(s:Store,subjectId:string)=>{const chapterIds=new Set(s.chapters.filter(c=>c.subjectId===subjectId&&!c.archived).map(c=>c.id));const topics=s.topics.filter(t=>chapterIds.has(t.chapterId)&&!t.archived);return {done:topics.filter(t=>t.status==='mastered').length,total:topics.length}};
export const sumTodayTasks=(s:Store,date:string)=>s.tasks.filter(t=>t.date===date&&!t.archived);
export function weekData(s:Store,ending:string){const result:{day:string;minutes:number;date:string}[]=[];const end=new Date(ending+'T12:00:00');for(let i=6;i>=0;i--){const d=new Date(end);d.setDate(end.getDate()-i);const date=localDate(d);result.push({day:d.toLocaleDateString('en-US',{weekday:'short'}),minutes:studyMinutes(s,date),date})}return result}
