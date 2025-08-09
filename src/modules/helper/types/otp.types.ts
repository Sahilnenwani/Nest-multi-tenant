export type OtpCacheKeys = {
  email?: string;
  phone?: string;
};

export type CachedOtp = {
  otp: string;
  attempts: number;
  isVerified: boolean | "true" | "false";
};

export type CacheOptResponse = {
  cache: CachedOtp;
  key: string;
};

export type GenerateOtpInput = {
  email?: string;
  phone?: string;
};

export type VerifyOtpInput = {
  email?: string;
  phone?: string;
  otp: string;
};
