import {openDB} from 'idb';
import {initialData} from './seed';
import type {Store} from './types';
const DB_NAME='studyos-2027-local-v1';
const getDB=()=>openDB(DB_NAME,1,{upgrade(db){if(!db.objectStoreNames.contains('store'))db.createObjectStore('store')}});
export async function loadStore():Promise<Store>{const db=await getDB();const value=await db.get('store','main') as Store|undefined;return value??initialData()}
export async function saveStore(s:Store){const db=await getDB();await db.put('store',s,'main')}
export function validateImport(raw:unknown):{valid:boolean;error?:string;data?:Store}{
 if(!raw||typeof raw!=='object')return {valid:false,error:'Not a JSON object'};
 const d=raw as Record<string,unknown>;
 const arrays=['categories','subjects','chapters','topics','tasks','sessions','timeBlocks','routines','projects','resources','audit'];
 if(d.version!==1||arrays.some(k=>!Array.isArray(d[k]))||!d.settings||typeof d.settings!=='object')return {valid:false,error:'Invalid StudyOS backup structure or version'};
 const s=d as unknown as Store;
 if(s.resources.some(r=>typeof r.url!=='string'||(r.url!==''&&!/^https?:\/\//i.test(r.url))))return {valid:false,error:'Unsafe resource URL in backup'};
 if(s.topics.some(t=>typeof t.name!=='string'||typeof t.chapterId!=='string'))return {valid:false,error:'Invalid topic records'};
 if(s.categories.some(c=>typeof c.id!=='string'||typeof c.name!=='string'||typeof c.target!=='number')||s.subjects.some(c=>typeof c.id!=='string'||typeof c.categoryId!=='string')||s.tasks.some(t=>typeof t.id!=='string'||typeof t.date!=='string'||typeof t.minutes!=='number')||s.sessions.some(x=>!Number.isFinite(x.seconds)||x.seconds<0))return {valid:false,error:'Invalid records in backup'};
 if(s.settings.dailyTarget<0||!Number.isFinite(s.settings.dailyTarget))return {valid:false,error:'Invalid target'};
 return {valid:true,data:s};
}
export function csv(rows:(string|number|boolean|undefined)[][]):string{return rows.map(row=>row.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\r\n')}
export function triggerDownload(name:string,data:string,mime='application/json'){const blob=new Blob([data],{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
