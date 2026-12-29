import {useMemo,useState} from 'react';
import type {CSSProperties} from 'react';
import {useData} from '../services/state';
import {activityCalendar,calculateStreaks} from '../activity';
import {dateInTimeZone} from '../activity';
import {Card,Section,Stat} from '../components/UI';

const dayLabels=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const monthName=(date:string)=>new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IN',{month:'short',timeZone:'UTC'});
const dateLabel=(date:string)=>new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

export function ActivityHeatmap({compact=false}:{compact?:boolean}){
 const {s}=useData();
 const timezone=s.activitySettings.timeZone||'Asia/Kolkata';
 const today=dateInTimeZone(Date.now(),timezone);
 const weeks=compact?12:53;
 const calendar=useMemo(()=>activityCalendar(s.sessions,today,weeks,timezone,s.activitySettings.thresholds),[s.sessions,today,weeks,timezone,s.activitySettings.thresholds]);
 const totals=useMemo(()=>calculateStreaks(s.sessions,today,timezone),[s.sessions,today,timezone]);
 const [selected,setSelected]=useState(today);
 const selectedDay=calendar.flat().find(day=>day.date===selected);
 return <div className="activity-panel">
  {compact&&<div className="heatmap-quick-stats"><b>{totals.current}-day current streak</b><span>{totals.activeDays} active days</span><span>{(totals.totalMinutes/60).toFixed(1)} focus hours</span></div>}
  {!compact&&<div className="stats-grid activity-stats"><Stat label="Current streak" value={`${totals.current} days`} sub="Today or yesterday is active"/><Stat label="Longest streak" value={`${totals.longest} days`}/><Stat label="Active study days" value={String(totals.activeDays)}/><Stat label="Recorded focus" value={`${(totals.totalMinutes/60).toFixed(1)} hours`}/></div>}
  <Card className="heatmap-card">
   <div className="heatmap-scroll" role="region" aria-label="Study activity calendar; scroll horizontally to explore dates">
    <div className="heatmap-grid" style={{'--week-count':weeks} as CSSProperties}>
     <span className="heatmap-corner"/>
     {calendar.map((week,index)=>{const first=week[0];const d=new Date(`${first.date}T12:00:00Z`);return d.getUTCDate()<=7?<span key={`month-${index}`} className="heatmap-month" style={{gridColumn:index+2}}>{monthName(first.date)}</span>:null})}
     {dayLabels.map((label,index)=><span key={label} className="heatmap-weekday" style={{gridColumn:1,gridRow:index+2}}>{index%2===1?label:''}</span>)}
     {calendar.flatMap((week,weekIndex)=>week.map((day,dayIndex)=><button key={day.date} type="button" className={`heatmap-cell level-${day.level}${day.date===today?' today':''}${selected===day.date?' selected':''}`} style={{gridColumn:weekIndex+2,gridRow:dayIndex+2}} aria-label={`${dateLabel(day.date)}: ${Math.floor(day.minutes)} focused minutes`} title={`${dateLabel(day.date)} · ${Math.floor(day.minutes)} focused min`} onClick={()=>setSelected(day.date)}/>))}
    </div>
   </div>
   <div className="heatmap-legend"><span>Less</span>{[0,1,2,3,4].map(level=><i key={level} className={`heatmap-cell level-${level}`} aria-hidden="true"/>)}<span>More</span></div>
   <p className="activity-policy">Study time is grouped by session end date in {timezone}; sessions crossing midnight count on the day they finish. Rest days are part of a sustainable routine.</p>
   {selectedDay&&<p className="activity-selected" aria-live="polite"><b>{dateLabel(selectedDay.date)}</b><span>{selectedDay.minutes>0?`${Math.floor(selectedDay.minutes)} focused minutes`:'No recorded study activity'}</span></p>}
  </Card>
 </div>;
}

export function StudyActivity(){
 return <><div className="page-heading"><span className="eyebrow">REAL STUDY SESSIONS</span><h1>Study activity</h1><p>A quiet record of focused time. Rest days are welcome.</p></div><Section title="Past 12 months"><ActivityHeatmap/></Section></>;
}
