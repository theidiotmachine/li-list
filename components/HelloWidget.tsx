import { useContext } from "preact/hooks";
import { AppState } from "../islands/App.tsx";
export function HelloWidget() {
    const {makeNewArmy} = useContext(AppState);

    return <div class="flex flex-row justify-center mt-48 m:mt-28">
        <div class="flex flex-col">
        <div class="mx-3">We're on Cloudflare now. Everything saved has been lost.</div>
        <div class="mx-3 my-3"></div>
        <div class="mx-3">Make a <a onClick={()=>{makeNewArmy()}}
                class="flex-1 cursor-pointer underline">new army</a> (with a jolly generated name), or <a href='./load'
                class="flex-1 cursor-pointer underline">load</a> a saved one.</div>
                </div>
    </div>
}