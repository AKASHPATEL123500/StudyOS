import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import {loadStore,saveStore} from '../db';import {initialData,uid} from '../seed';import type {Store,TimerState} from '../types';
import {dateInTimeZone} from '../activity';
type T={s:Store;ready:boolean;error:string;update:(fn:(s:Store)=>Store,message?:string)=>void;record:(subjectId:string,seconds:number,notes?:string)=>void;};
const Context=createContext<T|null>(null);
export const useData=()=>{const c=useContext(Context);if(!c)throw Error('Provider missing');return c};
export function DataProvider({children}:{children:React.ReactNode}){const [s,setS]=useState<Store>(initialData);const [ready,setReady]=useState(false);const [error,setError]=useState('');
useEffect(()=>{let alive=true;loadStore().then(data=>{if(!alive)return;if(data.timer?.running){data.timer={...data.timer,running:false,startedAt:null}}setS(data);setReady(true)}).catch(()=>{setError('Local database could not be loaded. Changes may not persist.');setReady(true)});return()=>{alive=false}},[]);
useEffect(()=>{if(!ready)return;saveStore(s).catch(()=>setError('Save failed. Export a backup and check browser storage.'))},[s,ready]);
const update=(fn:(s:Store)=>Store,message?:string)=>setS(old=>{const next=fn(old);return message?{...next,audit:[{id:uid(),at:Date.now(),type:'update' as const,message},...next.audit].slice(0,250)}:next});
const record=(subjectId:string,seconds:number,notes='')=>{const subject=s.subjects.find(x=>x.id===subjectId);if(!subject||!Number.isFinite(seconds)||seconds<=0)return;const createdAt=Date.now();const date=dateInTimeZone(createdAt,s.activitySettings.timeZone);update(v=>({...v,sessions:[...v.sessions,{id:uid(),subjectId,categoryId:subject.categoryId,date,seconds,notes,createdAt}]}),'Study session saved')};
const value=useMemo(()=>({s,ready,error,update,record}),[s,ready,error]);return <Context.Provider value={value}>{children}</Context.Provider>}
export const blankTimer=(subjectId:string):TimerState=>({subjectId,topicId:'',active:false,running:false,startedAt:null,accumulated:0,notes:''});
