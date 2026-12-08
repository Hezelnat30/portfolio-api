export type ApiSuccess<T> = { success: true; data: T; message: string };
export type ApiFailure = { success: false; data: null; message: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export const success = <T>(data: T, message = "OK"): ApiSuccess<T> => ({
  success: true,
  data,
  message,
});

export const failure = (message: string): ApiFailure => ({
  success: false,
  data: null,
  message,
});
