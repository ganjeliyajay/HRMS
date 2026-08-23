import { useDispatch } from "react-redux";
import AppRoutes from "./routes/AppRoutes";
import { verifyUser } from "./store/auth/AuthThunk";
import { useEffect } from "react";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(verifyUser());
  }, [dispatch]);

  return (<AppRoutes />);
};

export default App;