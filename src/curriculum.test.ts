import {describe,expect,it} from 'vitest';
import {migrateStore,validateImport} from './db';
import {initialData} from './seed';
import {validateLesson} from './curriculum';
import {previewCurriculumImport} from './curriculumImport';
import type {Store} from './types';

describe('curriculum migrations and lesson data',()=>{
 it('merges the curriculum idempotently and keeps topic identifiers stable',()=>{
  const first=migrateStore(initialData());
  const topic=first.topics.find(item=>item.name==='Binary Search');
  const second=migrateStore(first);
  expect(topic?.id).toBe('topic-dsa-4-binary-search');
  expect(second.topics).toHaveLength(first.topics.length);
  expect(second.chapters).toHaveLength(first.chapters.length);
  expect(second.topics.find(item=>item.name==='Binary Search')?.id).toBe(topic?.id);
 });
 it('preserves learner topic state, study sessions, tasks and compatible store identifiers',()=>{
  const data=initialData();
  const topic=data.topics.find(item=>item.name==='Pointers and References')!;
  const edited:Store={...data,topics:data.topics.map(item=>item.id===topic.id?{...item,status:'learning',notes:'keep this note'}:item),sessions:[{id:'session-1',date:'2027-01-01',subjectId:'dsa',categoryId:'cs',seconds:1200,notes:'saved',createdAt:1}]};
  const migrated=migrateStore(edited);
  expect(migrated.topics.find(item=>item.id===topic.id)).toMatchObject({status:'learning',notes:'keep this note'});
  expect(migrated.sessions).toEqual(edited.sessions);
  expect(migrated.tasks).toEqual(edited.tasks);
 });
 it('validates complete and preparing lesson records and rejects malformed code examples',()=>{
  const lesson=initialData().lessons.find(item=>item.status==='published')!;
  expect(validateLesson(lesson)).toBe(true);
  expect(validateLesson({...lesson,example:{...lesson.example,language:'javascript'}})).toBe(false);
 });
 it('populates required SSC, business and DSA structures with named subtopics',()=>{
  const store=initialData();
  const names=new Set(store.chapters.map(chapter=>chapter.name));
  expect(names.has('Computer Fundamentals')).toBe(true);
  expect(names.has('Customer Problems and Validation')).toBe(true);
  expect(names.has('Dynamic Programming')).toBe(true);
  expect(store.topics.some(topic=>topic.name==='Topic 1')).toBe(false);
  expect(store.lessons.filter(lesson=>lesson.status==='published')).toHaveLength(10);
  for(const subjectId of ['math','reason','english','gk','computer','biz','dsa']){
   const subjectChapters=store.chapters.filter(chapter=>chapter.subjectId===subjectId);
   expect(subjectChapters.length).toBeGreaterThan(0);
   expect(subjectChapters.filter(chapter=>!store.topics.some(topic=>topic.chapterId===chapter.id)).map(chapter=>chapter.name),subjectId).toEqual([]);
  }
  expect(store.chapters.filter(chapter=>chapter.subjectId==='biz').sort((a,b)=>a.order-b.order).map(chapter=>chapter.name)[15]).toBe('Business Operations');
 });
 it('previews duplicate curriculum records without overwriting learner data',()=>{
  const store=initialData();
  const chapter=store.chapters.find(item=>item.name==='Number System')!;
  const existing=store.topics.find(item=>item.chapterId===chapter.id)!;
  const result=previewCurriculumImport({chapters:[chapter],topics:[existing,{id:'custom-topic',chapterId:chapter.id,name:'Imported practice concept'}]},store);
  expect(result.valid).toBe(true);
  if(result.valid){
   expect(result.data.duplicateChapters).toBe(1);
   expect(result.data.duplicateTopics).toBe(1);
   expect(result.data.topics).toHaveLength(1);
   expect(result.data.topics[0].status).toBe('not-started');
  }
 });
 it('restores legacy v1 backups while initializing new records safely',()=>{
  const current=initialData();
  const {lessons:_lessons,lessonProgress:_lessonProgress,exerciseProgress:_exerciseProgress,activitySettings:_activitySettings,...legacy}=current;
  const validated=validateImport(legacy);
  expect(validated.valid).toBe(true);
  expect(validated.data?.sessions).toEqual(current.sessions);
  expect(validated.data?.tasks).toEqual(current.tasks);
  expect(validated.data?.lessons.length).toBeGreaterThan(10);
  expect(validated.data?.activitySettings.timeZone).toBe('Asia/Kolkata');
 });
});
