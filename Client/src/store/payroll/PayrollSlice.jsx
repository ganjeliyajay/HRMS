import { createSlice } from "@reduxjs/toolkit";
import {
    fetchAllPayroll,
    generatePayroll,
    getMyPayroll,
    getPayslipDetails,
    markPaymentStatus,
    recalculatePayroll
} from "./PayrollThunk";
import { logout } from "../auth/AuthThunk";

const initialState = {
    payrolls: [],
    payrollStats: {
        totalCount: 0,
        totalPayrollAmount: 0,
        paidCount: 0,
        pendingCount: 0
    },
    myPayrolls: [],
    selectedPayslip: null,
    loading: false,
    error: null
};

const payrollSlice = createSlice({
    name: "payroll",
    initialState,
    reducers: {
        clearPayrollError: (state) => {
            state.error = null;
        },
        clearSelectedPayslip: (state) => {
            state.selectedPayslip = null;
        }
    },
    extraReducers: (builder) => {
        // fetchAllPayroll
        builder.addCase(fetchAllPayroll.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchAllPayroll.fulfilled, (state, action) => {
            state.loading = false;
            state.payrolls = action.payload?.payrolls || [];
            if (action.payload?.stats) {
                state.payrollStats = action.payload.stats;
            }
        });
        builder.addCase(fetchAllPayroll.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch payroll";
        });

        // generatePayroll
        builder.addCase(generatePayroll.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(generatePayroll.fulfilled, (state, action) => {
            state.loading = false;
            const incoming = action.payload?.generatedRecords || [];
            if (incoming.length) {
                const incomingMap = new Map(incoming.map((r) => [r._id, r]));
                const existingUpdated = state.payrolls.map((p) => incomingMap.get(p._id) || p);
                const existingIds = new Set(state.payrolls.map((p) => p._id));
                const brandNew = incoming.filter((r) => !existingIds.has(r._id));
                state.payrolls = [...brandNew, ...existingUpdated];
            }
        });
        builder.addCase(generatePayroll.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to generate payroll";
        });

        // markPaymentStatus
        builder.addCase(markPaymentStatus.fulfilled, (state, action) => {
            const updated = action.payload;
            state.payrolls = state.payrolls.map(p => p._id === updated._id ? { ...p, ...updated } : p);
        });

        // recalculatePayroll
        builder.addCase(recalculatePayroll.fulfilled, (state, action) => {
            const updated = action.payload;
            if (updated && updated._id) {
                state.payrolls = state.payrolls.map(p => p._id === updated._id ? { ...p, ...updated } : p);
            }
        });

        // getMyPayroll
        builder.addCase(getMyPayroll.fulfilled, (state, action) => {
            state.myPayrolls = action.payload || [];
        });

        // getPayslipDetails
        builder.addCase(getPayslipDetails.fulfilled, (state, action) => {
            state.selectedPayslip = action.payload;
        });

        builder.addCase(logout.fulfilled, () => initialState);
    }
});

export const { clearPayrollError, clearSelectedPayslip } = payrollSlice.actions;
export default payrollSlice.reducer;
