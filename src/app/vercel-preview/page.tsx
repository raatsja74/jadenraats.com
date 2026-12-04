import type { Metadata } from "next";
import HomeExperience from "./HomeExperience";
import "./preview.css";

export const metadata: Metadata = {
  title: "Vercel homepage preview",
  robots: { index: false, follow: true },
};

export default function PreviewPage() {
  return <HomeExperience />;
}
