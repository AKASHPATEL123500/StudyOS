export type CategoryId = 'cs' | 'ssc' | 'business';
export type TopicStatus = 'not-started'|'learning'|'practicing'|'revision'|'mastered';
export type Priority = 'low'|'normal'|'high';
export interface Category {id: string; name: string; color: string; target: number; order: number; archived?: boolean;}
export interface Subject {id:string;categoryId:string;name:string;order:number;archived?:boolean;description?:string}
export interface Chapter {id:string;subjectId:string;name:string;order:number;expectedTopics?:number;archived?:boolean;parentId?:string}
export interface Topic {id:string;chapterId:string;name:string;description:string;status:TopicStatus;priority:Priority;estimate:number;notes:string;resourceUrl:string;order:number;archived?:boolean;revisionDate?:string;parentId?:string;scope?:'official'|'additional'|'core';lastStudiedAt?:number}
export interface Task {id:string;date:string;title:string;subjectId:string;topicId?:string;categoryId:string;minutes:number;done:boolean;priority:Priority;notes:string;archived?:boolean}
export interface Session {id:string;date:string;subjectId:string;categoryId:string;topicId?:string;seconds:number;notes:string;createdAt:number;dateCorrected?:boolean}
export interface TimeBlock {id:string;start:string;end:string;title:string;type:'study'|'routine'|'sleep';categoryId?:string;subjectId?:string;days:number[];archived?:boolean}
export interface Routine {id:string;date:string;name:string;done:boolean}
export interface Project {id:string;name:string;status:'active'|'paused'|'completed';description:string;progress:number;repository:string;archived?:boolean}
export interface Resource {id:string;title:string;url:string;subjectId:string;notes:string;archived?:boolean}
export interface AppSettings {appName:string;startDate:string;dailyTarget:number;weeklyTarget:number;theme:'dark'|'light';accent:string;weekStartsOn:0|1;ownerName:string;avatarColor?:string}
export interface TimerState {subjectId:string;topicId:string;active:boolean;running:boolean;startedAt:number|null;accumulated:number;notes:string}
export interface Audit {id:string;at:number;message:string;type:'create'|'update'|'delete'|'system'}
export type ExerciseDifficulty='easy'|'medium'|'hard';
export interface LessonExample {title:string;language:'cpp';code:string;input:string;output:string}
export interface LessonExercise {id:string;title:string;difficulty:ExerciseDifficulty;prompt:string;hint:string;approach:string;solution:string;complexity:string;tests:string[]}
export interface PracticeProblem {id:string;topicName:string;title:string;difficulty:ExerciseDifficulty;prerequisites:string[];statement:string;input:string;output:string;constraints:string;example:string;hint1:string;hint2:string;approach:string;solution:string;dryRun:string[];complexity:string;archived?:boolean}
export interface DSALesson {id:string;topicId:string;status:'published'|'preparing';introduction:string;purpose:string;prerequisites:string[];analogy:string;steps:string[];diagram:string[];example:LessonExample;dryRun:{columns:string[];rows:string[][]};complexity:{best:string;average:string;worst:string;space:string;explanation:string};mistakes:string[];exercises:LessonExercise[];takeaways:string[];assignment:string;resources:string[]}
export interface LessonProgress {lessonId:string;state:'not-started'|'learning'|'completed';lastStudiedAt?:number}
export interface ExerciseProgress {exerciseId:string;state:'not-started'|'in-progress'|'completed';completedAt?:number}
export interface ActivitySettings {timeZone:string;thresholds:[number,number,number,number];dailyTargetMinutes:number}
export interface SharedLocation {latitude:number;longitude:number;accuracy:number;sharedAt:number}
export interface SharedProfile {shareProfile:boolean;displayName:string;email:string;shareLocation:boolean;location?:SharedLocation}
export interface Store {version:number;curriculumVersion?:number;categories:Category[];subjects:Subject[];chapters:Chapter[];topics:Topic[];tasks:Task[];sessions:Session[];timeBlocks:TimeBlock[];routines:Routine[];projects:Project[];resources:Resource[];settings:AppSettings;audit:Audit[];timer:TimerState|null;lessons:DSALesson[];lessonProgress:LessonProgress[];exerciseProgress:ExerciseProgress[];activitySettings:ActivitySettings;sharedProfile?:SharedProfile;practiceProblems?:PracticeProblem[];learningLastTopicId?:string}
