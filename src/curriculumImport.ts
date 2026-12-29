import type {Chapter,Store,Topic} from './types';

export interface CurriculumImportPreview{
 chapters:Chapter[];
 topics:Topic[];
 duplicateChapters:number;
 duplicateTopics:number;
}
type PreviewResult={valid:true;data:CurriculumImportPreview}|{valid:false;error:string};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);

export function previewCurriculumImport(raw:unknown,store:Store):PreviewResult{
 if(!object(raw)||!Array.isArray(raw.chapters)||!Array.isArray(raw.topics))return {valid:false,error:'Import must contain chapters and topics arrays.'};
 const chapters=raw.chapters;
 const topics=raw.topics;
 if(!chapters.every(chapter=>object(chapter)&&typeof chapter.id==='string'&&chapter.id.trim()!==''&&typeof chapter.subjectId==='string'&&typeof chapter.name==='string'&&chapter.name.trim()!==''&&Number.isFinite(chapter.order)))return {valid:false,error:'Each chapter needs a non-empty string id, subjectId, name and numeric order.'};
 if(!topics.every(topic=>object(topic)&&typeof topic.id==='string'&&topic.id.trim()!==''&&typeof topic.chapterId==='string'&&typeof topic.name==='string'&&topic.name.trim()!==''))return {valid:false,error:'Each topic needs a non-empty string id, chapterId and name.'};
 const chapterMap=new Map<string,string>();
 const addedChapters:Chapter[]=[];
 let duplicateChapters=0;
 for(const record of chapters as Record<string,unknown>[]){
  const subject=store.subjects.find(item=>item.id===record.subjectId);
  if(!subject)return {valid:false,error:`Unknown subject "${record.subjectId}" in chapter "${record.name}".`};
  const existing=store.chapters.find(item=>item.id===record.id||item.subjectId===record.subjectId&&item.name.trim().toLowerCase()===String(record.name).trim().toLowerCase());
  const added=addedChapters.find(item=>item.id===record.id||item.subjectId===record.subjectId&&item.name.trim().toLowerCase()===String(record.name).trim().toLowerCase());
  const match=existing||added;
  if(match){chapterMap.set(String(record.id),match.id);duplicateChapters++;continue;}
  if(typeof record.parentId==='string'&&record.parentId&&!store.chapters.some(item=>item.id===record.parentId)&&!chapters.some(item=>object(item)&&item.id===record.parentId))return {valid:false,error:`Unknown parent chapter "${record.parentId}".`};
  addedChapters.push({id:String(record.id),subjectId:String(record.subjectId),name:String(record.name).trim(),order:Number(record.order),expectedTopics:Number.isFinite(record.expectedTopics)?Number(record.expectedTopics):undefined,parentId:typeof record.parentId==='string'?record.parentId:undefined});
  chapterMap.set(String(record.id),String(record.id));
 }
 const topicMap=new Map<string,string>();
 const addedTopics:Topic[]=[];
 let duplicateTopics=0;
 for(const record of topics as Record<string,unknown>[]){
  const chapterId=chapterMap.get(String(record.chapterId))||String(record.chapterId);
  if(!store.chapters.some(item=>item.id===chapterId)&&!addedChapters.some(item=>item.id===chapterId))return {valid:false,error:`Unknown chapter "${record.chapterId}" in topic "${record.name}".`};
  const existing=store.topics.find(item=>item.id===record.id||item.chapterId===chapterId&&item.name.trim().toLowerCase()===String(record.name).trim().toLowerCase());
  const added=addedTopics.find(item=>item.id===record.id||item.chapterId===chapterId&&item.name.trim().toLowerCase()===String(record.name).trim().toLowerCase());
  const match=existing||added;
  if(match){topicMap.set(String(record.id),match.id);duplicateTopics++;continue;}
  if(record.resourceUrl!==undefined&&typeof record.resourceUrl!=='string')return {valid:false,error:`Invalid resource URL for "${record.name}".`};
  const resourceUrl=typeof record.resourceUrl==='string'?record.resourceUrl:'';
  if(resourceUrl&& !/^https?:\/\//i.test(resourceUrl))return {valid:false,error:`Unsafe resource URL for "${record.name}".`};
  const topic:Topic={id:String(record.id),chapterId,name:String(record.name).trim(),description:typeof record.description==='string'?record.description:'',status:'not-started',priority:'normal',estimate:Number.isFinite(record.estimate)?Number(record.estimate):0,notes:'',resourceUrl,order:Number.isFinite(record.order)?Number(record.order):addedTopics.length,parentId:typeof record.parentId==='string'?record.parentId:undefined,scope:['official','additional','core'].includes(String(record.scope))?record.scope as Topic['scope']:'core'};
  if(topic.parentId){topic.parentId=topicMap.get(topic.parentId)||topic.parentId;if(topic.parentId===topic.id)return {valid:false,error:`Topic "${topic.name}" cannot be its own parent.`};}
  addedTopics.push(topic);
  topicMap.set(String(record.id),topic.id);
 }
 for(const topic of addedTopics){
  if(topic.parentId)topic.parentId=topicMap.get(topic.parentId)||topic.parentId;
  if(topic.parentId&&!store.topics.some(item=>item.id===topic.parentId)&&!addedTopics.some(item=>item.id===topic.parentId))return {valid:false,error:`Unknown parent topic "${topic.parentId}" for "${topic.name}".`};
  const parent=topic.parentId&&[...store.topics,...addedTopics].find(item=>item.id===topic.parentId);
  if(parent&&parent.chapterId!==topic.chapterId)return {valid:false,error:`Parent topic for "${topic.name}" must be in the same chapter.`};
 }
 return {valid:true,data:{chapters:addedChapters,topics:addedTopics,duplicateChapters,duplicateTopics}};
}
