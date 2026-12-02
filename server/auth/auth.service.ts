import bcrypt from "bcryptjs";
import type { AuthUser } from "@/lib/types";
import type { IUser } from "@/server/models/user.model";
import { userRepo } from "@/server/users/user.repo";

export function toAuthUser(user: IUser & { _id: { toString(): string } }): AuthUser {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    googleLinked: Boolean(user.googleSubject),
  };
}

export const authService = {
  async registerUser({ email, password, name }: { email: string; password: string; name: string }) {
    if (!email || !password || !name) {
      throw new Error("Missing required fields");
    }

    if (await userRepo.existsByEmail(email)) {
      throw new Error("User already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepo.create({ email, passwordHash, name, role: "STUDENT" });
    return toAuthUser(user);
  },

  async loginUser(email: string, password: string) {
    if (!email || !password) {
      throw new Error("Email and password required");
    }

    const user = await userRepo.findByEmail(email);
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new Error("Invalid credentials");
    }

    return toAuthUser(user);
  },
};
