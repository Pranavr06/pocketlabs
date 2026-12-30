import {
  ArrowDownUp,
  Calculator,
  Camera,
  ClipboardList,
  Contact,
  Crop,
  Eraser,
  EyeOff,
  FileArchive,
  FileSearch,
  FileStack,
  FileText,
  FileWarning,
  Film,
  Frame,
  ImageDown,
  Images,
  LayoutTemplate,
  Mail,
  Minimize2,
  Music,
  PenTool,
  Presentation,
  QrCode,
  Receipt,
  ScanSearch,
  Stamp,
  Volume2,
  Wallet,
  Workflow,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools-registry";

export function ToolIcon({
  name,
  className = "h-4 w-4",
}: {
  name: ToolIconName;
  className?: string;
}) {
  const props = { className, strokeWidth: 1.5 };
  switch (name) {
    case "FileSearch": return <FileSearch {...props} />;
    case "Mail": return <Mail {...props} />;
    case "ClipboardList": return <ClipboardList {...props} />;
    case "EyeOff": return <EyeOff {...props} />;
    case "Eraser": return <Eraser {...props} />;
    case "Film": return <Film {...props} />;
    case "ScanSearch": return <ScanSearch {...props} />;
    case "Workflow": return <Workflow {...props} />;
    case "Camera": return <Camera {...props} />;
    case "ArrowDownUp": return <ArrowDownUp {...props} />;
    case "PenTool": return <PenTool {...props} />;
    case "Presentation": return <Presentation {...props} />;
    case "FileText": return <FileText {...props} />;
    case "ImageDown": return <ImageDown {...props} />;
    case "Crop": return <Crop {...props} />;
    case "FileWarning": return <FileWarning {...props} />;
    case "Frame": return <Frame {...props} />;
    case "LayoutTemplate": return <LayoutTemplate {...props} />;
    case "FileStack": return <FileStack {...props} />;
    case "Minimize2": return <Minimize2 {...props} />;
    case "Images": return <Images {...props} />;
    case "Stamp": return <Stamp {...props} />;
    case "Music": return <Music {...props} />;
    case "Volume2": return <Volume2 {...props} />;
    case "FileArchive": return <FileArchive {...props} />;
    case "Receipt": return <Receipt {...props} />;
    case "Calculator": return <Calculator {...props} />;
    case "Wallet": return <Wallet {...props} />;
    case "QrCode": return <QrCode {...props} />;
    case "Contact": return <Contact {...props} />;
  }
}
