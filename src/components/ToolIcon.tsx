import {
  ArrowLeftRight,
  Braces,
  ClipboardList,
  Crop,
  Eraser,
  EyeOff,
  FileSearch,
  FileStack,
  FileWarning,
  Film,
  Frame,
  Hash,
  ImageDown,
  Images,
  KeyRound,
  Minimize2,
  QrCode,
  Regex,
  ScanSearch,
  ShieldCheck,
  Stamp,
  Workflow,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools-registry";

export function ToolIcon({
  name,
  className = "h-5 w-5",
}: {
  name: ToolIconName;
  className?: string;
}) {
  switch (name) {
    case "FileSearch":
      return <FileSearch className={className} />;
    case "ClipboardList":
      return <ClipboardList className={className} />;
    case "EyeOff":
      return <EyeOff className={className} />;
    case "Eraser":
      return <Eraser className={className} />;
    case "Film":
      return <Film className={className} />;
    case "ScanSearch":
      return <ScanSearch className={className} />;
    case "Workflow":
      return <Workflow className={className} />;
    case "ImageDown":
      return <ImageDown className={className} />;
    case "Crop":
      return <Crop className={className} />;
    case "FileWarning":
      return <FileWarning className={className} />;
    case "Frame":
      return <Frame className={className} />;
    case "FileStack":
      return <FileStack className={className} />;
    case "Minimize2":
      return <Minimize2 className={className} />;
    case "Images":
      return <Images className={className} />;
    case "Stamp":
      return <Stamp className={className} />;
    case "Braces":
      return <Braces className={className} />;
    case "KeyRound":
      return <KeyRound className={className} />;
    case "Regex":
      return <Regex className={className} />;
    case "Hash":
      return <Hash className={className} />;
    case "ShieldKeyhole":
      return <ShieldCheck className={className} />;
    case "ArrowLeftRight":
      return <ArrowLeftRight className={className} />;
    case "QrCode":
      return <QrCode className={className} />;
  }
}
