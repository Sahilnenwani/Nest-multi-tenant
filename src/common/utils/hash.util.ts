import * as bcrypt from "bcryptjs";

/**
 * Hash password using bcrypt library
 * @param password String
 * @returns string type
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
};

/**
 * Compare hashed password using bcrypt library
 * @param hash String
 * @param password String
 * @returns boolean type
 */
export const comparePassword = async (
  hash: string,
  password: string
): Promise<boolean> => {
  const _hash = hash == null ? "" : hash;
  const isMatch = await bcrypt.compare(password, _hash);
  return isMatch;
};
