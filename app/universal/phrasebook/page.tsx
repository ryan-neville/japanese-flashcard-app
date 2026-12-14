import type { Metadata } from "next";
// Mounted from the universal-flashcard-app submodule, alongside the deck at
// ../page.tsx. The submodule's in-app links resolve against wherever it is
// mounted, so every route it owns needs a matching file here.
import UniversalPhrasebookApp from "../../../universal-flashcard-app/app/phrasebook/page";

export const metadata: Metadata = {
  title: "Phrasebook — Universal Flashcards",
  description: "Travel phrasebook and drinks guide in several languages, browsable by section",
};

export default function UniversalPhrasebookPage() {
  return <UniversalPhrasebookApp />;
}
