import {useEffect,useState} from 'react';
export const getPath=()=>{const hash=window.location.hash.replace(/^#/, '')||'/';return hash.startsWith('/')?hash:'/'+hash};
export function useRoute(){const [path,setPath]=useState(getPath);useEffect(()=>{const f=()=>setPath(getPath());window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);return path}
export const navigate=(path:string)=>{window.location.hash=path;window.scrollTo({top:0,behavior:'instant'})};
