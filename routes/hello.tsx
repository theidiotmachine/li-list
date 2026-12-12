import type { PageProps } from "../lib/pageProps.ts";

interface Data {
  isAllowed: boolean;
  username: string;
}

export default function Hello({ data }: PageProps<Data>) {
  return (
    <div>
      <div>
        You currently {data.isAllowed ? "are" : "are not"} logged in. {data.isAllowed? ("Username: " +data.username) : ""}
      </div>
    </div>
  );
}
