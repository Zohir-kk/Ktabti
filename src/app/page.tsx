import { enMessages } from "@/i18n/en";
import { CoachWorkspace } from "@/components/coach/CoachWorkspace";

export default function HomePage() {
  return <CoachWorkspace locale="en" messages={enMessages} />;
}
