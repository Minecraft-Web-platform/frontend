import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router";
import { useShallow } from "zustand/react/shallow";
import useAuthStore from "../../store/auth.store";

type GuestOnlyProps = {
  children?: ReactNode;
  redirectTo?: string;
};

export default function GuestOnly({
  children,
  redirectTo = "/profile",
}: GuestOnlyProps) {
  const { isAuthenticated } = useAuthStore(
    useShallow((state) => ({ isAuthenticated: state.isAuthenticated }))
  );

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children ?? <Outlet />}</>;
}
