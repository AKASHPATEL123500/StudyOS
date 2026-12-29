import React from 'react';import {ArrowRight,ChevronRight} from 'lucide-react';
export const Card=({children,className='',...props}:React.HTMLAttributes<HTMLDivElement>)=><div className={'card '+className} {...props}>{children}</div>;
export const Section=({title,action,children}:{title:string;action?:React.ReactNode;children:React.ReactNode})=><section className="section"><header className="section-head"><h2>{title}</h2>{action}</header>{children}</section>;
export const Pill=({children,color}:{children:React.ReactNode;color?:string})=><span className="pill" style={{color}}>{children}</span>;
export const Empty=({title,subtitle}:{title:string;subtitle?:string})=><div className="empty"><div className="empty-symbol">◎</div><b>{title}</b><span>{subtitle||'Add content in Admin to see it here.'}</span></div>;
export function Meter({value,color='#818cf8'}:{value:number;color?:string}){return <div className="meter"><i style={{width:`${Math.max(0,Math.min(100,value))}%`,background:color}}/></div>}
export const LinkRow=({title,subtitle,onClick,icon}:{title:string;subtitle?:string;onClick:()=>void;icon?:React.ReactNode})=><button className="link-row" onClick={onClick}><span className="link-icon">{icon||<ArrowRight size={17}/>}</span><span className="link-copy"><b>{title}</b>{subtitle&&<small>{subtitle}</small>}</span><ChevronRight size={17} className="muted"/></button>;
export const Button=({children,variant='primary',...rest}:{children:React.ReactNode;variant?:'primary'|'ghost'|'danger'}&React.ButtonHTMLAttributes<HTMLButtonElement>)=><button className={'btn '+variant} {...rest}>{children}</button>;
export function Stat({label,value,sub,color}:{label:string;value:string;sub?:string;color?:string}){return <Card className="stat"><span>{label}</span><strong style={{color}}>{value}</strong>{sub&&<small>{sub}</small>}</Card>}
export const fmt=(min:number)=>{const total=Math.round(Math.max(0,min));return `${Math.floor(total/60)}h ${String(total%60).padStart(2,'0')}m`};
