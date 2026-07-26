import type { HydratedDocument } from "mongoose";

interface UserRecord {
  username: string;
  email: string;
  password: string;
}

export default function sanitizeUser(user: HydratedDocument<UserRecord>) {
  const safeUser = user.toObject();
  delete (safeUser as Partial<UserRecord>).password;

  return safeUser;
}
