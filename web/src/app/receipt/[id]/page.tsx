import { Suspense } from "react";
import StoredReceipt from "@/components/citizen/receipt";

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading acknowledgement…</p>}>
      <StoredReceipt />
    </Suspense>
  );
}
