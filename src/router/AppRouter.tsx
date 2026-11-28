import React from "react";
import { Navigate, Route, Routes } from "react-router";
import GuestOnly from "../shared/wraps/guests-only.wrap";
import { RequireAuth } from "../shared/wraps/require-auth.wrap";

function lazyNamed<
  TKey extends string,
  TComponent extends React.ComponentType<object>,
  TModule extends Record<TKey, TComponent>,
>(loader: () => Promise<TModule>, exportName: TKey) {
  return React.lazy(() =>
    loader().then((module) => ({ default: module[exportName] }))
  );
}

const RegistrationPage = React.lazy(() => import("../modules/auth/pages/registration-page/registration.page"));
const LoginPage = React.lazy(() => import("../modules/auth/pages/login-page/login.page"));
const ResetPasswordPage = React.lazy(() => import("../modules/auth/pages/reset-password-page/reset-password.page"));
const AgreementPage = React.lazy(() => import("../modules/auth/pages/agreement-page/agreement.page"));
const EmailConfirmationPage = React.lazy(() => import("../modules/auth/pages/email-confirmation/email-confirmation.page"));

const LandingPage = React.lazy(() => import("../modules/landing/landing.page"));
const DownloadPage = React.lazy(() => import("../modules/download/download.page"));
const Profile = React.lazy(() => import("../modules/profile/pages/profile.page"));
const CalendarPage = lazyNamed(() => import("../modules/profile/pages/calendar.page"), "CalendarPage");
const AchievementsAdminPage = lazyNamed(() => import("../modules/admin/pages/achievements-admin.page"), "AchievementsAdminPage");

const PlayersPage = React.lazy(() => import("../modules/players/pages/players.page"));
const PlayerProfile = React.lazy(() => import("../modules/players/pages/player-profile.page"));

const NewsPage = React.lazy(() => import("../modules/news/pages/news.page"));
const NewsDetailsPage = React.lazy(() => import("../modules/news/pages/news-details.page"));
const TechSupportPage = React.lazy(() => import("../modules/tech-support/pages/tech-support.page"));
const NotFoundPage = React.lazy(() => import("../modules/not-found/pages/not-found.page"));

const StatesListPage = React.lazy(() => import("../modules/states/pages/states-list-page/states-list.page"));
const StateDetailPage = React.lazy(() => import("../modules/states/pages/state-detail-page/state-detail.page"));
const NationalBankPage = React.lazy(() => import("../modules/states/pages/national-bank-page/national-bank.page"));
const SettlementsListPage = React.lazy(() => import("../modules/states/pages/settlements-list-page/settlements-list.page"));
const SettlementDetailPage = React.lazy(() => import("../modules/states/pages/settlement-detail-page/settlement-detail.page"));

const EconomyHubPage = lazyNamed(() => import("../modules/economy/pages/EconomyHubPage"), "EconomyHubPage");
const CompanyDetailPage = lazyNamed(() => import("../modules/economy/pages/CompanyDetailPage"), "CompanyDetailPage");
const CurrencyDetailPage = lazyNamed(() => import("../modules/economy/pages/CurrencyDetailPage"), "CurrencyDetailPage");
const PropertyDetailPage = lazyNamed(() => import("../modules/economy/pages/PropertyDetailPage"), "PropertyDetailPage");
const MapPage = lazyNamed(() => import("../modules/map/pages/MapPage"), "MapPage");

const ECONOMY_TAB_REDIRECTS = [
  { from: "/bank", tab: "bank" },
  { from: "/currencies", tab: "currencies" },
  { from: "/companies", tab: "companies" },
  { from: "/exchange", tab: "exchange" },
  { from: "/properties", tab: "properties" },
] as const;

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" index element={<LandingPage />} />
      <Route path="/agreement" element={<AgreementPage />} />

      <Route element={<GuestOnly redirectTo="/profile" />}>
        <Route path="/registration" element={<RegistrationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<RequireAuth allowBanned />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/email-confirmation" element={<EmailConfirmationPage />} />
        <Route path="/tech-support" element={<TechSupportPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailsPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/players" element={<PlayersPage />} />
        <Route path="/players/:username" element={<PlayerProfile />} />
        <Route path="/states" element={<StatesListPage />} />
        <Route path="/states/:id" element={<StateDetailPage />} />
        <Route path="/states/:id/national-bank" element={<NationalBankPage />} />
        <Route path="/settlements" element={<SettlementsListPage />} />
        <Route path="/settlements/:id" element={<SettlementDetailPage />} />
        <Route path="/economy" element={<EconomyHubPage />} />
        <Route path="/economy/currency/:id" element={<CurrencyDetailPage />} />
        <Route path="/economy/property/:id" element={<PropertyDetailPage />} />
        <Route path="/companies/:id" element={<CompanyDetailPage />} />
        <Route path="/admin/achievements" element={<AchievementsAdminPage />} />
      </Route>

      {ECONOMY_TAB_REDIRECTS.map(({ from, tab }) => (
        <Route
          key={from}
          path={from}
          element={<Navigate to={`/economy?tab=${tab}`} replace />}
        />
      ))}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
