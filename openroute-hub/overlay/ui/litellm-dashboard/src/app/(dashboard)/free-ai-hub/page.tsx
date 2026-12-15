"use client";

import useAuthorized from "@/app/(dashboard)/hooks/useAuthorized";
import FreeAiHubView from "./FreeAiHubView";

export default function FreeAiHubPage() {
  const { accessToken, userRole } = useAuthorized();
  return <FreeAiHubView accessToken={accessToken} userRole={userRole} />;
}
