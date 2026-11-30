import type { ComponentType } from 'react';
type Props={src:string;alt:string;frame?:number;eager?:boolean;sizes?:string;Image:ComponentType<{src:string;alt:string;className?:string;eager?:boolean;sizes?:string}>};
/** Display one panel of an unchanged four-frame board; the source remains intact. */
export default function CaseVisual({src,alt,frame=0,eager,sizes,Image}:Props){
 if(!src.includes('-board.'))return <Image src={src} alt={alt} eager={eager} sizes={sizes}/>;
 const index=Math.max(0,Math.min(3,frame));
 // Square boards use four equal square panels.
 const x=index%2,y=Math.floor(index/2);
 return <svg className="case-visual" viewBox={`${x} ${y} 1 1`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}><title>{alt}</title><image href={src} width="2" height="2" preserveAspectRatio="none"/></svg>;
}
