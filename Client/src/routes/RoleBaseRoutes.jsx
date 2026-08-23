import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const RoleBaseRoutes = ({ children, role }) => {
    const { loading, user } = useSelector((state) => state.auth);

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!role.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default RoleBaseRoutes;