import type {Session} from './types';

export type ActivityDay={date:string;minutes:number;level:number};
export type StreakStats={current:number;longest:number;activeDays:number;totalMinutes:number};

export function dateInTimeZone(timestamp:number,timeZone='Asia/Kolkata'):string{
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(timestamp));
 const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
 return `${values.year}-${values.month}-${values.day}`;
}

export function sessionStudyDate(session:Session,timeZone='Asia/Kolkata'):string{
 return session.dateCorrected?session.date:Number.isFinite(session.createdAt)&&session.createdAt>0?dateInTimeZone(session.createdAt,timeZone):session.date;
}

export function aggregateActivity(sessions:Session[],timeZone='Asia/Kolkata'):Map<string,number>{
 const totals=new Map<string,number>();
 for(const session of sessions){
  if(!Number.isFinite(session.seconds)||session.seconds<=0)continue;
  const date=sessionStudyDate(session,timeZone);
  totals.set(date,(totals.get(date)||0)+session.seconds/60);
 }
 return totals;
}

export function activityLevel(minutes:number,thresholds:[number,number,number,number]=[1,30,90,180]):number{
 if(minutes<=0)return 0;
 if(minutes>=thresholds[3])return 4;
 if(minutes>=thresholds[2])return 3;
 if(minutes>=thresholds[1])return 2;
 return 1;
}

const shiftDate=(date:string,amount:number)=>{const d=new Date(`${date}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10)};
const dayDistance=(from:string,to:string)=>Math.round((Date.parse(`${to}T00:00:00Z`)-Date.parse(`${from}T00:00:00Z`))/86400000);

export function calculateStreaks(sessions:Session[],today:string,timeZone='Asia/Kolkata'):StreakStats{
 const totals=aggregateActivity(sessions,timeZone);
 const dates=[...totals.keys()].filter(date=>date<=today).sort();
 let longest=0,run=0,previous='';
 for(const date of dates){
  run=previous&&dayDistance(previous,date)===1?run+1:1;
  longest=Math.max(longest,run);
  previous=date;
 }
 const activeToday=totals.has(today);
 const endDate=activeToday?today:shiftDate(today,-1);
 let current=0;
 if(totals.has(endDate)){
  current=1;
  let date=endDate;
  while(totals.has(shiftDate(date,-1))){date=shiftDate(date,-1);current++;}
 }
 return {current,longest,activeDays:dates.length,totalMinutes:dates.reduce((sum,date)=>sum+(totals.get(date)||0),0)};
}

export function makeActivityDay(date:string,minutes:number,thresholds:[number,number,number,number]):ActivityDay{
 return {date,minutes,level:activityLevel(minutes,thresholds)};
}

export function activityCalendar(sessions:Session[],endDate:string,weeks=53,timeZone='Asia/Kolkata',thresholds:[number,number,number,number]=[1,30,90,180]):ActivityDay[][]{
 const totals=aggregateActivity(sessions,timeZone);
 const end=new Date(`${endDate}T12:00:00Z`);
 const endOffset=end.getUTCDay();
 end.setUTCDate(end.getUTCDate()-endOffset);
 const start=new Date(end);
 start.setUTCDate(start.getUTCDate()-(weeks-1)*7);
 return Array.from({length:weeks},(_,week)=>Array.from({length:7},(_,weekday)=>{
  const d=new Date(start);
  d.setUTCDate(start.getUTCDate()+week*7+weekday);
  const date=d.toISOString().slice(0,10);
  const minutes=totals.get(date)||0;
  return makeActivityDay(date,minutes,thresholds);
 }));
}
