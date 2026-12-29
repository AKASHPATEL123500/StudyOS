import {openDB} from 'idb';
import {initialData} from './seed';
import type {Store} from './types';
import {curriculumSeed,dsaLessons,preparingLessons,validateLesson} from './curriculum';
import {isSharedProfile,sanitizeSharedProfile} from './privacy';
import {seedPracticeProblems,validatePracticeProblem} from './features/dsa/practiceProblems';
const DB_NAME='studyos-2027-local-v1';
const getDB=()=>openDB(DB_NAME,1,{upgrade(db){if(!db.objectStoreNames.contains('store'))db.createObjectStore('store')}});
export function migrateStore(input:Store):Store{
 const store={...input};
 store.categories=Array.isArray(store.categories)?store.categories:[];
 store.subjects=Array.isArray(store.subjects)?store.subjects:[];
 store.chapters=Array.isArray(store.chapters)?store.chapters:[];
 store.topics=Array.isArray(store.topics)?store.topics:[];
 const normalizeLegacyOrder=store.curriculumVersion!==1;
 const curriculum=curriculumSeed(store.chapters,normalizeLegacyOrder);
 const topics=[...store.topics];
 for(const seeded of curriculum.topics){
  if(!topics.some(topic=>topic.id===seeded.id||topic.chapterId===seeded.chapterId&&topic.name.trim().toLowerCase()===seeded.name.toLowerCase()))topics.push(seeded);
 }
 store.chapters=curriculum.chapters;
 store.topics=topics;
 store.tasks=Array.isArray(store.tasks)?store.tasks:[];
 store.sessions=Array.isArray(store.sessions)?store.sessions:[];
 store.timeBlocks=Array.isArray(store.timeBlocks)?store.timeBlocks:[];
 store.routines=Array.isArray(store.routines)?store.routines:[];
 store.projects=Array.isArray(store.projects)?store.projects:[];
 store.resources=Array.isArray(store.resources)?store.resources:[];
 store.audit=Array.isArray(store.audit)?store.audit:[];
 store.lessons=Array.isArray(store.lessons)?store.lessons:[];
 const seededLessons=dsaLessons(store.topics);
 const generatedLessons=[...seededLessons,...preparingLessons(store.topics,seededLessons)];
 store.lessons=generatedLessons.map(seeded=>store.lessons.find(saved=>saved.id===seeded.id)?{...seeded,...store.lessons.find(saved=>saved.id===seeded.id)!}:seeded)
  .concat(store.lessons.filter(saved=>!generatedLessons.some(seeded=>seeded.id===saved.id)));
 store.lessonProgress=Array.isArray(store.lessonProgress)?store.lessonProgress:[];
 store.exerciseProgress=Array.isArray(store.exerciseProgress)?store.exerciseProgress:[];
 const savedProblems=Array.isArray(store.practiceProblems)?store.practiceProblems.filter(validatePracticeProblem).filter((problem,index,all)=>all.findIndex(item=>item.id===problem.id)===index):[];
 const seededProblems=seedPracticeProblems();
 store.practiceProblems=seededProblems.map(seeded=>savedProblems.find(saved=>saved.id===seeded.id)??seeded)
  .concat(savedProblems.filter(saved=>!seededProblems.some(seeded=>seeded.id===saved.id)));
 store.activitySettings=store.activitySettings&&typeof store.activitySettings==='object'?store.activitySettings:{timeZone:'Asia/Kolkata',thresholds:[1,30,90,180],dailyTargetMinutes:60};
 store.sharedProfile=sanitizeSharedProfile(store.sharedProfile);
 store.curriculumVersion=1;
 return store;
}
export async function loadStore():Promise<Store>{const db=await getDB();const value=await db.get('store','main') as Store|undefined;return migrateStore(value??initialData())}
export async function saveStore(s:Store){const db=await getDB();await db.put('store',s,'main')}
export function validateImport(raw:unknown):{valid:boolean;error?:string;data?:Store}{
 if(!raw||typeof raw!=='object')return {valid:false,error:'Not a JSON object'};
 const d=raw as Record<string,unknown>;
 const arrays=['categories','subjects','chapters','topics','tasks','sessions','timeBlocks','routines','projects','resources','audit'];
 if(d.version!==1||arrays.some(k=>!Array.isArray(d[k]))||!d.settings||typeof d.settings!=='object')return {valid:false,error:'Invalid StudyOS backup structure or version'};
 if(d.sharedProfile!==undefined&&!isSharedProfile(d.sharedProfile))return {valid:false,error:'Invalid shared profile in backup'};
 if(d.lessons!==undefined&&(!Array.isArray(d.lessons)||!d.lessons.every(validateLesson)))return {valid:false,error:'Invalid lesson content in backup'};
 if(d.practiceProblems!==undefined&&(!Array.isArray(d.practiceProblems)||!d.practiceProblems.every(validatePracticeProblem)))return {valid:false,error:'Invalid practice problem content in backup'};
 const s=d as unknown as Store;
 if(s.resources.some(r=>typeof r.url!=='string'||(r.url!==''&&!/^https?:\/\//i.test(r.url))))return {valid:false,error:'Unsafe resource URL in backup'};
 if(s.topics.some(t=>typeof t.name!=='string'||typeof t.chapterId!=='string'))return {valid:false,error:'Invalid topic records'};
 if(s.categories.some(c=>typeof c.id!=='string'||typeof c.name!=='string'||typeof c.target!=='number')||s.subjects.some(c=>typeof c.id!=='string'||typeof c.categoryId!=='string')||s.tasks.some(t=>typeof t.id!=='string'||typeof t.date!=='string'||typeof t.minutes!=='number')||s.sessions.some(x=>!Number.isFinite(x.seconds)||x.seconds<0))return {valid:false,error:'Invalid records in backup'};
 if(s.settings.dailyTarget<0||!Number.isFinite(s.settings.dailyTarget))return {valid:false,error:'Invalid target'};
 return {valid:true,data:migrateStore(s)};
}
export function csv(rows:(string|number|boolean|undefined)[][]):string{return rows.map(row=>row.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\r\n')}
export function triggerDownload(name:string,data:string,mime='application/json'){const blob=new Blob([data],{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
