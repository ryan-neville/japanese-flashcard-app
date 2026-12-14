import type { Metadata } from "next";
// Mounted directly from the universal-flashcard-app git submodule. Only the
// app's own UI is imported — its root layout and globals are skipped so this
// route inherits this app's shell (the same Tailwind 4 setup, so there is no
// visual gap to paper over).
import UniversalFlashcardsApp from "../../universal-flashcard-app/app/page";

export const metadata: Metadata = {
  title: "Universal Flashcards",
  description:
    "Flashcards and a travel phrasebook in 35 languages, with bundled native-voice pronunciation",
};

export default function UniversalPage() {
  return <UniversalFlashcardsApp />;
}
