import { PageProps } from "../lib/pageProps.ts";
import QRCode from 'qrcode'
import { encodeBase64 } from "../lib/base64.ts";


export default async function QR(props: PageProps) {
    const urlIn = props.url;

    const clouduuid = urlIn.searchParams.get("clouduuid") ?? "";
    if(clouduuid == "") {
        return <div>No QR code</div>
    }
  
    let urlOut = "";
    urlOut = urlIn.origin + '/?clouduuid=' + clouduuid;

    // SVG output is pure JS, so it works in the Worker (the PNG path needs canvas or node)
    const svg = await QRCode.toString(urlOut, { type: "svg" });
    const dataURL = "data:image/svg+xml;base64," + encodeBase64(new TextEncoder().encode(svg));
    return <div class="flex flex-row justify-center mt-8">
        <img src={dataURL}/>
    </div>
}

