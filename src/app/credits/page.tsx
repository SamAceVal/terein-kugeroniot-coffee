import type { Metadata } from "next";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = { title: "Photo credits" };

export default function Page() {
  return (
    <div className="band"><div className="wrap narrow">
      <h1>Photo credits</h1>
      <p>Photos on this site come from <a href="https://pixabay.com">Pixabay</a> and are used under the Pixabay Content License. The people pictured are not our farmers or customers. Thank you to the photographers:</p>
      <ul>
        {Object.entries(PHOTOS).map(([k, p]) => (
          <li key={k}>{p.alt}, by {p.author} (<a href={p.source}>source</a>)</li>
        ))}
      </ul>
    </div></div>
  );
}
