import {describe,expect,it} from 'vitest';
import {activityCalendar,activityLevel,aggregateActivity,calculateStreaks,dateInTimeZone} from './activity';
import type {Session} from './types';

const session=(id:string,createdAt:string,seconds=1800):Session=>({id,date:'2027-01-01',subjectId:'dsa',categoryId:'cs',seconds,notes:'',createdAt:Date.parse(createdAt)});

describe('study activity aggregation',()=>{
 it('groups a session by its finish date in Asia/Kolkata',()=>{
  const crossingMidnight=session('crossing','2027-01-01T19:00:00Z',3600);
  expect(dateInTimeZone(crossingMidnight.createdAt,'Asia/Kolkata')).toBe('2027-01-02');
  expect(aggregateActivity([crossingMidnight]).get('2027-01-02')).toBe(60);
 });
 it('uses actual focused minutes for activity levels and configurable thresholds',()=>{
  expect([0,29,30,89,90,179,180].map(minutes=>activityLevel(minutes))).toEqual([0,1,2,2,3,3,4]);
  expect(activityLevel(15,[1,20,40,60])).toBe(1);
  expect(activityLevel(40,[1,20,40,60])).toBe(3);
 });
 it('calculates current and longest streaks without counting future days',()=>{
  const sessions=['2027-01-01T06:00:00Z','2027-01-02T06:00:00Z','2027-01-04T06:00:00Z','2027-01-05T06:00:00Z','2027-01-06T06:00:00Z','2027-01-09T06:00:00Z'].map((date,index)=>session(String(index),date));
  expect(calculateStreaks(sessions,'2027-01-06')).toMatchObject({current:3,longest:3,activeDays:5,totalMinutes:150});
  expect(calculateStreaks(sessions,'2027-01-08').current).toBe(0);
  expect(calculateStreaks(sessions,'2027-01-10').current).toBe(1);
 });
 it('creates seven weekday rows for the requested calendar weeks',()=>{
  const calendar=activityCalendar([session('a','2027-01-05T06:00:00Z')],'2027-01-10',2);
  expect(calendar).toHaveLength(2);
  expect(calendar.every(week=>week.length===7)).toBe(true);
  expect(calendar.flat().find(day=>day.date==='2027-01-05')?.minutes).toBe(30);
 });
});
