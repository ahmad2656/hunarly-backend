import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";
import { toastOptions } from "./utils/toastConfig";

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          gutter={12}
          containerClassName="toaster"
          toastOptions={toastOptions}
        />
      </AuthProvider>
    </BrowserRouter>
  );
};
