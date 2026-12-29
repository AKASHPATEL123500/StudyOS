import type {Chapter,DSALesson,LessonProgress,Topic} from '../../types';

export function nextDsaTopic(topics:Topic[],chapters:Chapter[],lessons:DSALesson[],progress:LessonProgress[]):Topic|undefined{
 const ordered=topics.filter(topic=>!topic.archived&&chapters.some(chapter=>chapter.id===topic.chapterId&&chapter.subjectId==='dsa'))
  .sort((a,b)=>{
   const chapterA=chapters.find(chapter=>chapter.id===a.chapterId);
   const chapterB=chapters.find(chapter=>chapter.id===b.chapterId);
   return (chapterA?.order??0)-(chapterB?.order??0)||a.order-b.order;
  });
 const published=ordered.filter(topic=>lessons.some(lesson=>lesson.topicId===topic.id&&lesson.status==='published'));
 const completed=new Set(progress.filter(item=>item.state==='completed').map(item=>item.lessonId));
 return published.find(topic=>{
  const parent=topic.parentId?ordered.find(item=>item.id===topic.parentId):undefined;
  return (!parent||parent.status==='mastered')&&!completed.has(lessons.find(lesson=>lesson.topicId===topic.id)!.id);
 })??published.find(topic=>!completed.has(lessons.find(lesson=>lesson.topicId===topic.id)!.id));
}
