import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

export const getHolidays = createAsyncThunk(
  "holiday/getHolidays",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("holidays");
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const createHoliday = createAsyncThunk(
  "holiday/createHoliday",
  async (holidayData, { rejectWithValue }) => {
    try {
      const res = await API.post("holidays", holidayData);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateHoliday = createAsyncThunk(
  "holiday/updateHoliday",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await API.put(`holidays/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const deleteHoliday = createAsyncThunk(
  "holiday/deleteHoliday",
  async (id, { rejectWithValue }) => {
    try {
      const res = await API.delete(`holidays/${id}`);
      return { id, message: res.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);
