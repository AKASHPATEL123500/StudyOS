import {describe,it,expect} from 'vitest';
import {initialData} from '../../seed';
import {migrateStore,validateImport} from '../../db';
import {seedPracticeProblems,validatePracticeProblem} from './practiceProblems';

describe('persisted DSA practice content',()=>{
 it('seeds stable topic-specific problem identifiers and validates their schema',()=>{
  const problems=seedPracticeProblems();
  expect(problems.length).toBeGreaterThan(10);
  expect(new Set(problems.map(problem=>problem.id)).size).toBe(problems.length);
  expect(problems.every(validatePracticeProblem)).toBe(true);
  expect(problems.filter(problem=>problem.topicName==='Binary Search')).toHaveLength(5);
 });

 it('preserves Admin edits, archives, custom items, and order through repeated migration',()=>{
  const source=initialData();
  const seeded=source.practiceProblems||[];
  const edited={...seeded[0],title:'Edited by Admin',archived:true};
  const custom={...seeded[0],id:'custom-practice-item',title:'Custom problem'};
  const imported=migrateStore({...source,practiceProblems:[edited,custom,...seeded.slice(1)]});
  const migrated=migrateStore(imported);
  expect(migrated.practiceProblems?.find(problem=>problem.id===edited.id)).toMatchObject({title:'Edited by Admin',archived:true});
  expect(migrated.practiceProblems?.find(problem=>problem.id===custom.id)?.title).toBe('Custom problem');
  expect(migrated.practiceProblems?.map(problem=>problem.id).filter(id=>id===edited.id)).toHaveLength(1);
 });

 it('round-trips practice records in compatible backups and rejects invalid records',()=>{
  const data=initialData();
  expect(validateImport(data)).toMatchObject({valid:true});
  const invalid={...data,practiceProblems:[{...data.practiceProblems![0],difficulty:'impossible'}]};
  expect(validateImport(invalid)).toMatchObject({valid:false,error:'Invalid practice problem content in backup'});
 });
});
