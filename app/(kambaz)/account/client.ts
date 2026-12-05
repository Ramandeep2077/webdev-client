import { axiosWithCredentials } from "../store/api";

export type ServerUser = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  dob?: string;
  role: string;
  loginId?: string;
  section?: string;
  totalActivity?: string;
};

export const signinApi = (username: string, password: string) =>
  axiosWithCredentials.post<ServerUser>("/api/users/signin", { username, password });

export const signupApi = (user: {
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
}) => axiosWithCredentials.post<ServerUser>("/api/users/signup", user);

export const signoutApi = () => axiosWithCredentials.post("/api/users/signout");

export const profileApi = () => axiosWithCredentials.get<ServerUser>("/api/users/profile");

export const updateUserApi = (userId: string, user: Partial<ServerUser>) =>
  axiosWithCredentials.put<ServerUser>(`/api/users/${userId}`, user);

export const findAllUsersApi = () => axiosWithCredentials.get<ServerUser[]>("/api/users");
export const findUsersByRoleApi = (role: string) =>
  axiosWithCredentials.get<ServerUser[]>(`/api/users?role=${role}`);
export const findUsersByNameApi = (name: string) =>
  axiosWithCredentials.get<ServerUser[]>(`/api/users?name=${encodeURIComponent(name)}`);
