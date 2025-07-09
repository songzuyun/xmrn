import { click, event, pageView } from '@xmly/xmlog-rn'

export default {
    playerPageEntry:(props:any) => {
        pageView(60731,'声音播放页',{...props});
    },
    clickAIDoc:(isFullscreen:boolean) => {
        click(isFullscreen? 68776: 68773,'声音播放页',{})
    },
    clickExitFullscreen:() => {
        click(68778,'声音播放页',{})
    },
    playerPageShowAIDoc:(isAiTest:boolean) => {
        pageView(68774,'slipPage',{isAiTest: isAiTest? "true": "false"})
    },
    clickAlbumTitle:(props:any) => {
        click(60739,'声音播放页',{...props})
    },
    clickSubscribe:(isFullscreen:boolean, props:any) => {
        click(isFullscreen? 68775: 60741,'声音播放页',{...props})
    },
    clickPlayButton:(content:string) => {
        click(68777,'声音播放页',{adjustPlay: content})
    }
}