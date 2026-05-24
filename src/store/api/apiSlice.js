import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:3500' }),
  tagTypes: ['Employee', 'Leave', 'Payslip', 'Attendance', 'Dashboard'],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: ({ email, password }) => ({
        url: `/users?email=${email}&password=${password}`,
        method: 'GET',
      }),
      transformResponse: (response) => {
        if (response.length > 0) return response[0];
        throw new Error('Invalid credentials');
      },
    }),
    createUser: builder.mutation({
      query: (body) => ({
        url: '/users',
        method: 'POST',
        body,
      }),
    }),
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body,
      }),
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
    }),

    // Dashboard endpoints
    getAdminDashboard: builder.query({
      query: () => '/adminDashboard',
      providesTags: ['Dashboard'],
    }),
    getEmployeeDashboard: builder.query({
      query: () => '/employeeDashboard',
      providesTags: ['Dashboard'],
    }),

    // Employee endpoints
    getEmployees: builder.query({
      query: () => '/employees',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Employee', id })), { type: 'Employee', id: 'LIST' }]
          : [{ type: 'Employee', id: 'LIST' }],
    }),
    addEmployee: builder.mutation({
      query: (body) => ({
        url: '/employees',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Employee', id: 'LIST' }, 'Dashboard'],
    }),
    updateEmployee: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/employees/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Employee', id }, { type: 'Employee', id: 'LIST' }],
    }),
    deleteEmployee: builder.mutation({
      query: (id) => ({
        url: `/employees/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Employee', id: 'LIST' }, 'Dashboard'],
    }),

    // Leave endpoints
    getLeaves: builder.query({
      query: () => '/leaves',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Leave', id })), { type: 'Leave', id: 'LIST' }]
          : [{ type: 'Leave', id: 'LIST' }],
    }),
    applyLeave: builder.mutation({
      query: (body) => ({
        url: '/leaves',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Leave', id: 'LIST' }, 'Dashboard'],
    }),
    updateLeaveStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/leaves/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Leave', id }, { type: 'Leave', id: 'LIST' }, 'Dashboard'],
    }),

    // Profile endpoint
    getProfile: builder.query({
      query: () => '/profile',
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation({
      query: (body) => ({
        url: '/profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Profile'],
    }),

    // Payslip endpoints
    getPayslips: builder.query({
      query: () => '/payslips',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Payslip', id })), { type: 'Payslip', id: 'LIST' }]
          : [{ type: 'Payslip', id: 'LIST' }],
    }),
    getPayslipById: builder.query({
      query: (id) => `/payslips/${id}`,
      providesTags: (result, error, id) => [{ type: 'Payslip', id }],
    }),
    generatePayslip: builder.mutation({
      query: (body) => ({
        url: '/payslips',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Payslip', id: 'LIST' }],
    }),

    // Attendance endpoints
    getAttendance: builder.query({
      query: () => '/attendance',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Attendance', id })), { type: 'Attendance', id: 'LIST' }]
          : [{ type: 'Attendance', id: 'LIST' }],
    }),
    checkIn: builder.mutation({
      query: (body) => ({
        url: '/attendance',
        method: 'POST',
        body: {
          ...body,
          date: new Date().toISOString(),
          checkIn: new Date().toISOString(),
          status: 'PRESENT'
        },
      }),
      invalidatesTags: [{ type: 'Attendance', id: 'LIST' }, 'Dashboard'],
    }),
    checkOut: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/attendance/${id}`,
        method: 'PATCH',
        body: {
          ...body,
          checkOut: new Date().toISOString(),
        },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Attendance', id }, { type: 'Attendance', id: 'LIST' }, 'Dashboard'],
    }),
  }),
});

export const {
  useLoginMutation,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetAdminDashboardQuery,
  useGetEmployeeDashboardQuery,
  useGetEmployeesQuery,
  useAddEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useGetLeavesQuery,
  useApplyLeaveMutation,
  useUpdateLeaveStatusMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetPayslipsQuery,
  useGetPayslipByIdQuery,
  useGeneratePayslipMutation,
  useGetAttendanceQuery,
  useCheckInMutation,
  useCheckOutMutation,
} = apiSlice;
