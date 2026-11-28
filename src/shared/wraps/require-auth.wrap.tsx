import { useEffect, type ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useShallow } from "zustand/react/shallow";
import useAuthStore from "../../store/auth.store";
import { useMe } from "../hooks/use-me.hook";
import { FullscreenLoader } from "../components/fullscreen-loader/FullscreenLoader";

export function RequireAuth({
  children,
  allowBanned = false,
}: {
  children?: ReactNode;
  allowBanned?: boolean;
}) {
  const { accessToken, isAuthenticated, logout, isBanned, setBanInfo } = useAuthStore(
    useShallow((state) => ({
      accessToken: state.accessToken,
      isAuthenticated: state.isAuthenticated,
      logout: state.logout,
      isBanned: state.isBanned,
      setBanInfo: state.setBanInfo,
    }))
  );
  const location = useLocation();

  const { data: info, isLoading } = useMe({
    onSuccess: (data) => {
      setBanInfo(data.isBanned || false, data.banReason || null);
    },
    onError: (err) => {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        logout();
      }
    },
  });

  useEffect(() => {
    if (!accessToken) {
      logout();
    }
  }, [accessToken, logout]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const currentlyBanned = isBanned || info?.isBanned;

  if (currentlyBanned && !allowBanned) {
    return <Navigate to="/profile" replace />;
  }

  if (isLoading) {
    return <FullscreenLoader />;
  }

  return <>{children ?? <Outlet />}</>;
}
