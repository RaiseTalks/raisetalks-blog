import { Redirect, redirectMetadata } from "@/components/Redirect";

// Short link printed on the Mascot Contest covers and posts (raisetalks.com/mascot).
const TO = "/mascot-contest/";
export const metadata = redirectMetadata(TO);
export default function Page() {
  return <Redirect to={TO} />;
}
