import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage PocketLabs theme and local browser cache.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
