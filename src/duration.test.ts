import {describe,it,expect} from 'vitest';
import {fmt} from './components/UI';
import {mins} from './utils';

describe('duration formatting',()=>{
 it('carries rounded minutes instead of displaying an invalid 60-minute remainder',()=>{
  expect(fmt(659.9)).toBe('11h 00m');
  expect(mins(659.9)).toBe('11h 00m');
 });
 it('formats sub-hour, exact-hour, and negative values consistently',()=>{
  expect(fmt(7.2)).toBe('0h 07m');
  expect(mins(60)).toBe('1h 00m');
  expect(fmt(-1)).toBe('0h 00m');
 });
});
