"use client";

import { createContext, useContext, useState } from "react";

interface FileHandoffContextValue {
  pendingFiles: File[];
  setPendingFiles: (files: File[]) => void;
  consumePendingFiles: () => File[];
}

const FileHandoffContext = createContext<FileHandoffContextValue | null>(null);

export function FileHandoffProvider({ children }: { children: React.ReactNode }) {
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  function consumePendingFiles(): File[] {
    const snapshot = pendingFiles;
    if (snapshot.length > 0) {
      setPendingFiles([]);
    }
    return snapshot;
  }

  return (
    <FileHandoffContext.Provider
      value={{ pendingFiles, setPendingFiles, consumePendingFiles }}
    >
      {children}
    </FileHandoffContext.Provider>
  );
}

export function useFileHandoff() {
  const ctx = useContext(FileHandoffContext);
  if (!ctx) {
    throw new Error("useFileHandoff must be used within FileHandoffProvider");
  }
  return ctx;
}
