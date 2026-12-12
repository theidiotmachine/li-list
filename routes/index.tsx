import { PageProps } from "../lib/pageProps.ts";
import { island } from "../lib/island.tsx";
import AppComponent from "../islands/App.tsx";

const App = island("App", AppComponent);

interface Data {
  isLoggedIn: boolean;
  username: string;
}

export default function Home(props: PageProps<Data>) {
  const localuuid = props.url.searchParams.get("localuuid") ?? "";
  const clouduuid = props.url.searchParams.get("clouduuid") ?? "";
  
  return <App localuuid={localuuid} clouduuid={clouduuid} isLoggedIn={props.data.isLoggedIn} username={props.data.username}/>;
}
