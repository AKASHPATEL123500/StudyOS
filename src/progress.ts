import type {ExerciseProgress,ExerciseProgress as ExerciseRecord,LessonProgress,Store,TopicStatus} from './types';

export type TopicProgressPatch=Partial<Pick<Store['topics'][number],'status'|'notes'|'revisionDate'|'lastStudiedAt'>>;

export function updateTopicProgress(store:Store,topicId:string,patch:TopicProgressPatch):Store{
 return {...store,topics:store.topics.map(topic=>topic.id===topicId?{...topic,...patch}:topic)};
}

export function recordLessonStudy(store:Store,lessonId:string,topicId:string,at=Date.now()):Store{
 const progress:LessonProgress={lessonId,state:store.lessonProgress.find(item=>item.lessonId===lessonId)?.state==='completed'?'completed':'learning',lastStudiedAt:at};
 return {...store,learningLastTopicId:topicId,topics:store.topics.map(topic=>topic.id===topicId?{...topic,lastStudiedAt:at}:topic),lessonProgress:store.lessonProgress.some(item=>item.lessonId===lessonId)?store.lessonProgress.map(item=>item.lessonId===lessonId?progress:item):[...store.lessonProgress,progress]};
}

export function setLessonProgress(store:Store,lessonId:string,state:LessonProgress['state'],at=Date.now()):Store{
 const progress:LessonProgress=state==='not-started'?{lessonId,state}:{lessonId,state,lastStudiedAt:at};
 return {...store,lessonProgress:store.lessonProgress.some(item=>item.lessonId===lessonId)?store.lessonProgress.map(item=>item.lessonId===lessonId?progress:item):[...store.lessonProgress,progress]};
}

export function setExerciseProgress(store:Store,exerciseId:string,state:ExerciseProgress['state'],at=Date.now()):Store{
 const progress:ExerciseRecord={exerciseId,state,completedAt:state==='completed'?at:undefined};
 return {...store,exerciseProgress:store.exerciseProgress.some(item=>item.exerciseId===exerciseId)?store.exerciseProgress.map(item=>item.exerciseId===exerciseId?progress:item):[...store.exerciseProgress,progress]};
}
