import {describe,it,expect} from 'vitest';
import {visualizerByKind,visualizerForTopic,visualizerKinds} from './visualizer';
import {practiceForTopic} from './practiceProblems';
import {nextDsaTopic} from './journey';
import type {Chapter,DSALesson,LessonProgress,Topic} from '../../types';

describe('topic visualizer traces',()=>{
 it('provides deterministic, replayable traces for all ten visualizer types',()=>{
  expect(visualizerKinds).toHaveLength(11);
  expect(visualizerKinds).toEqual(expect.arrayContaining(['pointers','dynamic-memory','traversal','linear-search','binary-search','prefix-sum','two-pointers','sliding-window','recursion','bubble-sort','linked-list']));
  for(const kind of visualizerKinds){
   const first=visualizerByKind(kind),second=visualizerByKind(kind);
   expect(first.steps.length).toBeGreaterThan(1);
   expect(first.steps).toEqual(second.steps);
   expect(first.steps.every(item=>item.operation&&item.explanation)).toBe(true);
  }
 });

 it('demonstrates binary search by halving the sorted search range',()=>{
  const trace=visualizerForTopic('Binary Search');
  expect(trace?.steps.map(item=>item.active)).toEqual([[0,3,6],[3,4,6],[4,5,6],[4]]);
  expect(trace?.steps.at(-1)?.result).toBe('Found 19 at index 4');
 });
});

describe('related problem progression',()=>{
 it('offers concept-specific binary-search practice with independently revealable fields',()=>{
  const problems=practiceForTopic('Binary Search');
  expect(problems.map(item=>item.title)).toEqual([
   'Implement Binary Search','First Occurrence of Target','Last Occurrence of Target','Search Insert Position','Square Root using Binary Search',
  ]);
  expect(problems.every(item=>item.hint1&&item.hint2&&item.approach&&item.solution&&item.dryRun.length)).toBe(true);
 });

 it('recommends the next available uncompleted lesson and respects parent mastery',()=>{
  const chapters:Chapter[]=[{id:'chapter',subjectId:'dsa',name:'Arrays',order:0}];
  const topics:Topic[]=[
   {id:'foundation',chapterId:'chapter',name:'Foundation',description:'',status:'learning',priority:'normal',estimate:1,notes:'',resourceUrl:'',order:0},
   {id:'child',chapterId:'chapter',name:'Child',description:'',status:'not-started',priority:'normal',estimate:1,notes:'',resourceUrl:'',order:1,parentId:'foundation'},
   {id:'independent',chapterId:'chapter',name:'Independent',description:'',status:'not-started',priority:'normal',estimate:1,notes:'',resourceUrl:'',order:2},
  ];
  const lesson=(id:string)=>({id:`lesson-${id}`,topicId:id,status:'published'} as DSALesson);
  const lessons=[lesson('foundation'),lesson('child'),lesson('independent')];
  expect(nextDsaTopic(topics,chapters,lessons,[])?.id).toBe('foundation');
  const completed:LessonProgress[]=[{lessonId:'lesson-foundation',state:'completed'}];
  expect(nextDsaTopic(topics,chapters,lessons,completed)?.id).toBe('independent');
  topics[0].status='mastered';
  expect(nextDsaTopic(topics,chapters,lessons,completed)?.id).toBe('child');
 });
});
