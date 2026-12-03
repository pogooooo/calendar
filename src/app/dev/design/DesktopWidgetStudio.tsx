"use client";
import {useState} from 'react';
import styled from 'styled-components';
import WidgetContent from '@/components/widget/WidgetContent';
import WidgetShell from '@/components/widget/WidgetShell';
import {isWidgetKind} from '@/lib/widgetKinds';
import {useWidgetTitle} from '@/hooks/useWidgetMeta';
import {rgbLuminance} from '@/hooks/useWidgetPreviewDesktop';
import {WidgetPreviewContext} from '@/components/widget/WidgetPreviewContext';

const backdropLuminance = (rgbLuminance(36, 48, 59) + rgbLuminance(48, 62, 75)) / 2;
export default function DesktopWidgetStudio(){
    const [kind]=useState(()=>{const k=new URLSearchParams(location.search).get('kind');return isWidgetKind(k)?k:'monthly';});
    const title=useWidgetTitle(kind);
    return <Backdrop data-widget-preview>
        <WidgetPreviewContext.Provider value>
            <WidgetShell kind={kind} title={title} backdropLuminance={backdropLuminance}>
                <WidgetContent kind={kind} />
            </WidgetShell>
        </WidgetPreviewContext.Provider>
    </Backdrop>;
}
/** A checkerboard makes actual backdrop transparency visible without an OS wallpaper. */
const Backdrop=styled.div`position:fixed;inset:0;z-index:1;background:repeating-conic-gradient(#24303b 0% 25%,#303e4b 0% 50%) 0 0/24px 24px;`;
