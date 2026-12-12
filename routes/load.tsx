import LoadIslandComponent from "../islands/LoadIsland.tsx";
import { island } from "../lib/island.tsx";
import type { PageProps } from "../lib/pageProps.ts";

const LoadIsland = island("LoadIsland", LoadIslandComponent);

interface Data {
  isLoggedIn: boolean;
  username: string;
}

export default function Load({ data }: PageProps<Data>) {
    return <LoadIsland isLoggedIn={data.isLoggedIn} username={data.username}/>;
}
