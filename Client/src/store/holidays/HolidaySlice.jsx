import { createSlice } from "@reduxjs/toolkit";
import {
  getHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday
} from "./HolidayThunk";

const HolidaySlice = createSlice({
  name: "holiday",
  initialState: {
    holidays: [],
    loading: false,
    error: null,
    successMessage: null
  },
  reducers: {
    clearHolidayStatus: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // getHolidays
      .addCase(getHolidays.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getHolidays.fulfilled, (state, action) => {
        state.loading = false;
        state.holidays = action.payload.holidays || [];
      })
      .addCase(getHolidays.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load holidays";
      })

      // createHoliday
      .addCase(createHoliday.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createHoliday.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.holiday) {
          state.holidays.push(action.payload.holiday);
          state.holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
        }
        state.successMessage = action.payload.message || "Holiday created successfully";
      })
      .addCase(createHoliday.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to create holiday";
      })

      // updateHoliday
      .addCase(updateHoliday.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateHoliday.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.holiday) {
          state.holidays = state.holidays.map((h) =>
            h._id === action.payload.holiday._id ? action.payload.holiday : h
          );
          state.holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
        }
        state.successMessage = action.payload.message || "Holiday updated successfully";
      })
      .addCase(updateHoliday.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to update holiday";
      })

      // deleteHoliday
      .addCase(deleteHoliday.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteHoliday.fulfilled, (state, action) => {
        state.loading = false;
        state.holidays = state.holidays.filter((h) => h._id !== action.payload.id);
        state.successMessage = action.payload.message || "Holiday deleted successfully";
      })
      .addCase(deleteHoliday.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to delete holiday";
      });
  }
});

export const { clearHolidayStatus } = HolidaySlice.actions;
export default HolidaySlice.reducer;
