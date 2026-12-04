import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Field Notes",
  robots: { index: false, follow: false },
};

export default function FieldNotesPage() {
  return (
    <main aria-label="Field Notes">
      <iframe
        title="Jaden Raats — Field Notes"
        src="https://jadenraats-field-notes-private.jadenraats74.chatgpt.site"
        style={{ display: "block", width: "100%", height: "100dvh", border: 0 }}
      />
    </main>
  );
}
