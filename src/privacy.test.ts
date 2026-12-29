import {describe,it,expect} from 'vitest';
import {emptySharedProfile,isSharedProfile,sanitizeSharedProfile} from './privacy';
import {initialData} from './seed';
import {migrateStore,validateImport} from './db';

describe('shared profile privacy safeguards',()=>{
 it('defaults to no personal or location sharing',()=>{
  expect(emptySharedProfile()).toEqual({shareProfile:false,displayName:'',email:'',shareLocation:false});
  expect(sanitizeSharedProfile(undefined)).toEqual(emptySharedProfile());
 });

 it('removes details when their consent is disabled',()=>{
  expect(sanitizeSharedProfile({shareProfile:false,displayName:'Name',email:'person@example.com',shareLocation:false,location:{latitude:1,longitude:2,accuracy:3,sharedAt:4}})).toEqual(emptySharedProfile());
  expect(sanitizeSharedProfile({shareProfile:true,displayName:'Name',email:'person@example.com',shareLocation:false,location:{latitude:1,longitude:2,accuracy:3,sharedAt:4}})).toEqual({shareProfile:true,displayName:'Name',email:'person@example.com',shareLocation:false});
 });

 it('validates coordinates and rejects malformed backup profile data',()=>{
  const invalid={shareProfile:true,displayName:'Learner',email:'',shareLocation:true,location:{latitude:91,longitude:2,accuracy:3,sharedAt:4}};
  expect(isSharedProfile(invalid)).toBe(false);
  expect(validateImport({...initialData(),sharedProfile:invalid})).toMatchObject({valid:false,error:'Invalid shared profile in backup'});
 });

 it('preserves opted-in data through idempotent store migrations',()=>{
  const original=initialData();
  const store={...original,sharedProfile:{shareProfile:true,displayName:'Learner',email:'learner@example.com',shareLocation:true,location:{latitude:28.61,longitude:77.2,accuracy:30,sharedAt:Date.now()}}};
  const first=migrateStore(store);
  const second=migrateStore(first);
  expect(second.sharedProfile).toEqual(first.sharedProfile);
 });
});
