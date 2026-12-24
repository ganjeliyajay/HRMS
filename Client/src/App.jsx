import { useDispatch } from "react-redux";
import AppRoutes from "./routes/AppRoutes";
import { verifyUser } from "./store/auth/AuthThunk";
import { useEffect } from "react";
import ErrorBoundary from "./components/common/ErrorBoundary";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(verifyUser());
  }, [dispatch]);

  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
};

export default App;