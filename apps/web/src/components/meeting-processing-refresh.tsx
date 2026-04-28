"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

type MeetingProcessingRefreshProps = {
  status: string;
};

export function MeetingProcessingRefresh({ status }: MeetingProcessingRefreshProps) {
  const router = useRouter();

  useEffect(() => {
    if (!["processing", "summary_ready"].includes(status)) {
      return;
    }

    const intervalId = window.setInterval(() => {
      router.refresh();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [router, status]);

  return null;
}
