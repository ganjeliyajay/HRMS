import { Router } from "express";
import {
    generatePayroll,
    getAllPayroll,
    getMyPayroll,
    getPayrollById,
    getPayslipDetails,
    markPaymentStatus,
    recalculatePayroll
} from "../controllers/payrollController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const payrollRoutes = Router();

payrollRoutes.get("/my", isAuth, getMyPayroll);

payrollRoutes.get("/:id/payslip", isAuth, getPayslipDetails);

payrollRoutes.post("/generate", isAuth, isAdmin, generatePayroll);
payrollRoutes.get("/", isAuth, isAdmin, getAllPayroll);
payrollRoutes.get("/:id", isAuth, isAdmin, getPayrollById);
payrollRoutes.put("/:id/pay", isAuth, isAdmin, markPaymentStatus);
payrollRoutes.post("/:id/recalculate", isAuth, isAdmin, recalculatePayroll);

export default payrollRoutes;
