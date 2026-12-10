import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Commitments — Personal workspace",
  description: "Local-first commitment review and follow-up.",
  alternates: { canonical: "/commitments" },
  robots: { index: false, follow: false },
};

export default function CommitmentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
