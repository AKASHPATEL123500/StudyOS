import {describe,expect,it} from 'vitest';
import {initialData} from './seed';
import {recordLessonStudy,setExerciseProgress,setLessonProgress,updateTopicProgress} from './progress';

describe('independent learning progress',()=>{
 it('updates topic notes and status without marking it mastered',()=>{
  const store=initialData();
  const topic=store.topics.find(item=>item.name==='Pointers and References')!;
  const updated=updateTopicProgress(store,topic.id,{status:'learning',notes:'Draw the memory diagram'});
  expect(updated.topics.find(item=>item.id===topic.id)).toMatchObject({status:'learning',notes:'Draw the memory diagram'});
  expect(updated.topics.find(item=>item.id===topic.id)?.status).not.toBe('mastered');
 });
 it('records lesson study independently from exercise and topic mastery',()=>{
  const store=initialData();
  const lesson=store.lessons.find(item=>item.status==='published')!;
  const updated=recordLessonStudy(store,lesson.id,lesson.topicId,1234);
  expect(updated.lessonProgress).toContainEqual({lessonId:lesson.id,state:'learning',lastStudiedAt:1234});
  expect(updated.topics.find(item=>item.id===lesson.topicId)?.status).toBe('not-started');
  expect(updated.learningLastTopicId).toBe(lesson.topicId);
 });
 it('persists exercise state separately and only sets completion time when completed',()=>{
  const store=initialData();
  const exercise=store.lessons.find(item=>item.status==='published')!.exercises[0];
  const practicing=setExerciseProgress(store,exercise.id,'in-progress',100);
  expect(practicing.exerciseProgress[0]).toMatchObject({exerciseId:exercise.id,state:'in-progress'});
  expect(practicing.exerciseProgress[0].completedAt).toBeUndefined();
  const complete=setExerciseProgress(practicing,exercise.id,'completed',200);
  expect(complete.exerciseProgress[0]).toMatchObject({state:'completed',completedAt:200});
  expect(complete.lessonProgress).toEqual([]);
 });
 it('does not auto-complete lessons when exercise progress changes',()=>{
  const store=initialData();
  const lesson=store.lessons.find(item=>item.status==='published')!;
  const done=lesson.exercises.reduce((result,exercise)=>setExerciseProgress(result,exercise.id,'completed',50),store);
  expect(done.lessonProgress).toEqual([]);
  const completed=setLessonProgress(done,lesson.id,'completed',100);
  expect(completed.lessonProgress).toContainEqual({lessonId:lesson.id,state:'completed',lastStudiedAt:100});
 });
});
