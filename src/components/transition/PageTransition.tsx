"use client";
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import styled from 'styled-components';
import {useThemeFamily} from '@/styles/themed';
import useThemeMotion from '@/hooks/useThemeMotion';
import usePresentation from '@/hooks/usePresentation';
import { boxesOf, useSwapMotion } from '@/hooks/useMotion';
import * as Ocean from './ocean/OceanPageTransition.styles';

const ORDER=['/','/calendar','/project','/challenge','/category','/anniversary','/settings','/download'];
const rank=(p:string)=>ORDER.findIndex(r=>r==='/'?p===r:p===r||p.startsWith(`${r}/`));
const useRouteEffect=typeof window==='undefined'?useEffect:useLayoutEffect;

/** Stable body preserves dates and drafts when the theme changes; only ornaments are replaced. */
export default function PageTransition({children,activePath}:{children:ReactNode;activePath?:string}) {
    const pathname=usePathname(),family=useThemeFamily(),motion=useThemeMotion();
    const presentation=usePresentation();
    const mobileOcean=family==='ocean' && presentation==='mobile-app';
    const tide=useRef<HTMLSpanElement>(null);
    const path=activePath??pathname;
    const body=useRef<HTMLDivElement>(null),previous=useRef(path);
    const [nav,setNav]=useState<{path:string;dir:1|-1;navigated:boolean}>({path,dir:1,navigated:false});
    if(nav.path!==path)setNav({path,dir:rank(path)<rank(nav.path)?-1:1,navigated:true});
    const {dir,navigated}=nav;
    useSwapMotion(path, () => Array.from(body.current?.querySelectorAll('[data-route-sheet]') ?? []), {
        disabled:family!=='maple', dir, size:'page',
    });
    useRouteEffect(()=>{
        const changed=previous.current!==path;
        previous.current=path;
        // Preference changes cancel immediately without replaying the route entrance.
        if(!changed||motion==='off'||family==='maple'||!body.current)return;
        if(family==='ocean'){
            if(!mobileOcean || !tide.current)return;
            const surface=tide.current;
            surface.style.transformOrigin=dir>0?'left top':'right top';
            const frames=motion==='gentle'
                ? [{opacity:.55},{opacity:0}]
                : [{opacity:0,transform:'scaleX(.35)'},{opacity:.86,transform:'scaleX(.82)',offset:.42},{opacity:0,transform:'scaleX(1)'}];
            const animation=surface.animate(frames,{duration:motion==='gentle'?160:340,easing:'cubic-bezier(.2,.7,.3,1)'});
            animation.id='ocean-mobile-tide';
            return ()=>animation.cancel();
        }
        if(family==='gem'){
            const regions = body.current.querySelectorAll('[data-gem-route-content]');
            const animations = Array.from(regions).flatMap(boxesOf).map(region => region.animate(
                [{ opacity: .72 }, { opacity: 1 }],
                { duration: motion === 'gentle' ? 130 : 210, easing: 'ease-out' },
            ));
            return () => animations.forEach(animation => animation.cancel());
        }
        const frames=motion==='gentle'?[{opacity:.75},{opacity:1}]:[{opacity:.55},{opacity:1}];
        const animation=body.current.animate(frames,{duration:motion==='gentle'?140:240,easing:'cubic-bezier(.16,1,.3,1)'});
        return()=>animation.cancel();
    },[path,family,motion,dir,mobileOcean]);
    return <Stage><Body ref={body}>{children}</Body>
        {mobileOcean && <Ocean.MobileTide ref={tide} aria-hidden data-page-transition-overlay/>}
        {navigated&&motion!=='off'&&family==='ocean'&&!mobileOcean&&<Ocean.Veil key={path} $dir={dir} $gentle={motion==='gentle'} aria-hidden data-page-transition-overlay/>}
    </Stage>;
}
const Stage=styled.div`position:relative;height:100%;`;
const Body=styled.div`position:relative;height:100%;min-width:0;`;
