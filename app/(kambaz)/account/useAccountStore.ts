import { create } from "zustand";

export type AccountUser = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  /** Legacy field kept for profile page. */
  dateOfBirth?: string;
  dob?: string;
  email: string;
  role: string;
  loginId?: string;
  section?: string;
  totalActivity?: string;
};

type AccountState = {
  currentUser: AccountUser | null;
  /** Legacy alias — same as currentUser. */
  user: AccountUser | null;
  setCurrentUser: (user: AccountUser | null) => void;
  signIn: (user: AccountUser) => void;
  signOut: () => void;
};

export const useAccount = create<AccountState>((set) => ({
  currentUser: null,
  user: null,
  setCurrentUser: (user) => set({ currentUser: user, user }),
  signIn: (user) => set({ currentUser: user, user }),
  signOut: () => set({ currentUser: null, user: null }),
}));
