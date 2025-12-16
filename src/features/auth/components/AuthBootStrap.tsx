// src/auth/AuthBootstrap.tsx
import { useEffect, useState } from "react";
import { refreshAccessToken } from "../../../api/axiosInstance";
import { useAuthStore } from "../../../context/authStore";
import { Spinner } from "../../../components/ui/spinner"; // path may differ

export default function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const clearUser = useAuthStore((s) => s.clearUser);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        await refreshAccessToken();
      } catch (e) {
        clearUser();
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [clearUser]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="h-8 w-8" />
          <p className="text-sm text-muted-foreground">Preparing your session…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
