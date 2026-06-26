import { Suspense } from "react";
import { OperatorConsole } from "@/components/app/operator-console";

export default function OperatorConsolePage() {
  return (
    <Suspense fallback={null}>
      <OperatorConsole />
    </Suspense>
  );
}
