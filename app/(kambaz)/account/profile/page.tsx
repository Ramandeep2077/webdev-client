"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccount } from "../useAccountStore";
import { signoutApi, updateUserApi, profileApi } from "../client";

export default function Profile() {
  const router = useRouter();
  const { user, setCurrentUser, signOut } = useAccount();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", dob: "" });
  const [msg, setMsg] = useState("");

  // On first render, try to restore session from the server cookie.
  const restoreSession = async () => {
    try {
      const { data } = await profileApi();
      setCurrentUser(data);
    } catch {
      /* not signed in */
    }
  };

  if (!user) {
    void restoreSession();
    return <p>Not signed in. <a href="/account/signin" className="text-blue-700 underline">Sign in</a></p>;
  }

  async function handleSignOut() {
    await signoutApi().catch(() => {});
    signOut();
    router.push("/account/signin");
  }

  function startEdit() {
    setForm({
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      email: user?.email ?? "",
      dob: user?.dob ?? "",
    });
    setEditing(true);
    setMsg("");
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    try {
      const { data } = await updateUserApi(user._id, form);
      setCurrentUser(data);
      setEditing(false);
      setMsg("Profile updated.");
    } catch {
      setMsg("Update failed.");
    }
  }

  return (
    <div id="wd-profile-screen" className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-semibold">Profile</h1>
      {!editing ? (
        <>
          <dl className="grid max-w-lg grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="font-medium">Username</dt><dd>{user.username}</dd>
            <dt className="font-medium">First name</dt><dd>{user.firstName || "—"}</dd>
            <dt className="font-medium">Last name</dt><dd>{user.lastName || "—"}</dd>
            <dt className="font-medium">Date of birth</dt><dd>{user.dob || "—"}</dd>
            <dt className="font-medium">Email</dt><dd>{user.email || "—"}</dd>
            <dt className="font-medium">Role</dt><dd>{user.role}</dd>
          </dl>
          {msg && <p className="mt-2 text-sm text-green-700">{msg}</p>}
          <div className="mt-5 flex gap-3">
            <button type="button" onClick={startEdit} className="rounded border border-neutral-300 px-3 py-2 text-sm">Edit</button>
            <button id="wd-signout-btn" type="button" onClick={handleSignOut} className="rounded bg-blue-600 px-3 py-2 text-white">
              Sign out
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={saveEdit} className="grid max-w-sm gap-3">
          <label className="grid gap-1 text-sm">First name
            <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="rounded border border-neutral-300 px-3 py-2" />
          </label>
          <label className="grid gap-1 text-sm">Last name
            <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="rounded border border-neutral-300 px-3 py-2" />
          </label>
          <label className="grid gap-1 text-sm">Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded border border-neutral-300 px-3 py-2" />
          </label>
          <label className="grid gap-1 text-sm">Date of birth
            <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="rounded border border-neutral-300 px-3 py-2" />
          </label>
          {msg && <p className="text-sm text-red-700">{msg}</p>}
          <div className="flex gap-3">
            <button type="submit" className="rounded bg-blue-600 px-3 py-2 text-sm text-white">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="rounded border border-neutral-300 px-3 py-2 text-sm">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
