import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SessionProvider } from "@/entities/session";
import { Header } from "@/widgets/header";
import { JournalsPage } from "@/pages/journals";
import { LoginPage } from "@/pages/login";
import { SignupPage } from "@/pages/signup";
import { ProfilePage } from "@/pages/profile";
import { ManuscriptsPage } from "@/pages/manuscripts";
import { SubmissionsPage } from "@/pages/submissions";
import { ProtectedRoute } from "./routes/ProtectedRoute";

export function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Header />
        <main className="container">
          <Routes>
            <Route path="/" element={<JournalsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/manuscripts" element={<ManuscriptsPage />} />
              <Route path="/submissions" element={<SubmissionsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </SessionProvider>
  );
}
