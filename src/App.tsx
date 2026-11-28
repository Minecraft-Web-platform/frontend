import { Suspense } from "react";
import { BrowserRouter } from "react-router";
import "./App.css";
import { AppRouter } from "./router/AppRouter";
import ErrorBoundary from "./shared/components/error-boundary/ErrorBoundary";
import { FullscreenLoader } from "./shared/components/fullscreen-loader/FullscreenLoader";
import { GlobalToastProvider } from "./shared/components/global-toast/GlobalToastProvider";
import LangChanger from "./shared/ui/lang-changer/lang-changer.component";

function App() {
  return (
    <BrowserRouter>
      <GlobalToastProvider>
        <Suspense fallback={<FullscreenLoader />}>
          <LangChanger />
          <ErrorBoundary>
            <AppRouter />
          </ErrorBoundary>
        </Suspense>
      </GlobalToastProvider>
    </BrowserRouter>
  );
}

export default App;
