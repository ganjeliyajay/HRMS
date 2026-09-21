export const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied: Admin privileges required"
        });
    }
    next();
};

export const isEmployee = (req, res, next) => {
    if (!req.user || req.user.role !== "employee") {
        return res.status(403).json({
            success: false,
            message: "Access denied: Employee privileges required"
        });
    }
    next();
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied: Requires one of following roles [${roles.join(", ")}]`
            });
        }
        next();
    };
};
