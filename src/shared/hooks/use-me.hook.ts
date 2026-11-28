import useSWR, { type SWRConfiguration } from "swr";
import { useShallow } from "zustand/react/shallow";
import { profileService } from "../../modules/profile/services/profile.service";
import type { GetInfoAboutMeRespone } from "../../modules/profile/types/get-info-about-me.response";
import useAuthStore from "../../store/auth.store";

export const ME_SWR_KEY = "profile/me";

/**
 * Fetches and caches the authenticated user's profile via SWR.
 * Shares a single cache entry across guards and pages.
 */
export function useMe(options?: SWRConfiguration<GetInfoAboutMeRespone>) {
  const { accessToken, isAuthenticated } = useAuthStore(
    useShallow((state) => ({
      accessToken: state.accessToken,
      isAuthenticated: state.isAuthenticated,
    }))
  );

  return useSWR<GetInfoAboutMeRespone>(
    isAuthenticated && accessToken ? ME_SWR_KEY : null,
    () => profileService.getInfoAboutMe(),
    options
  );
}
