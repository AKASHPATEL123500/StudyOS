import {useState} from 'react';
import {Check,Copy} from 'lucide-react';

const tokenPattern=/(\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:int|long|double|char|bool|void|const|return|if|else|for|while|using|namespace|new|delete|true|false|nullptr|class|struct|public|private|static|include)\b|\b\d+\b)/g;
function highlightedLine(line:string){
 const pieces=line.split(tokenPattern);
 return pieces.map((piece,index)=>{
  if(piece.startsWith('//'))return <span className="cpp-comment" key={index}>{piece}</span>;
  if(piece.startsWith('"')||piece.startsWith("'"))return <span className="cpp-string" key={index}>{piece}</span>;
  if(/^\d+$/.test(piece))return <span className="cpp-number" key={index}>{piece}</span>;
  if(/^(int|long|double|char|bool|void|const|return|if|else|for|while|using|namespace|new|delete|true|false|nullptr|class|struct|public|private|static|include)$/.test(piece))return <span className="cpp-keyword" key={index}>{piece}</span>;
  return piece;
 });
}

export function CppCodeBlock({code,title='C++17'}:{code:string;title?:string}){
 const [copied,setCopied]=useState(false);
 const [error,setError]=useState('');
 const copy=async()=>{
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Clipboard access is unavailable. Select and copy the code manually.');
   await navigator.clipboard.writeText(code);setCopied(true);setError('');
   window.setTimeout(()=>setCopied(false),1600);
  }catch(reason){setCopied(false);setError(reason instanceof Error?reason.message:'Could not copy code. Select it manually.')}
 };
 return <div className="cpp-block"><header><span>{title}</span><button className="code-copy" onClick={()=>void copy()} aria-label="Copy C++ code">{copied?<Check size={15}/>:<Copy size={15}/>} {copied?'Copied':'Copy code'}</button></header><pre tabIndex={0} aria-label="C++ code"><code>{code.split('\n').map((line,index)=><span className="cpp-line" key={index}><span className="cpp-line-number" aria-hidden="true">{index+1}</span><span>{highlightedLine(line)}</span>{'\n'}</span>)}</code></pre>{error&&<p className="cpp-copy-error" role="status">{error}</p>}</div>;
}
