"use client";

import { FaUserCircle } from "react-icons/fa";
import { useEffect, useState, use } from "react";
import { http } from "../../../../store/api";
import { getPeopleForCourse } from "../../../../database";

type Person = {
  _id: string;
  firstName?: string;
  lastName?: string;
  loginId?: string;
  section?: string;
  role?: string;
  lastActivity?: string;
  totalActivity?: string;
};

export default function People({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = use(params);
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    http
      .get<Person[]>(`/api/courses/${cid}/users`)
      .then((r) => {
        if (r.data.length > 0) setPeople(r.data);
        else setPeople(getPeopleForCourse(cid) as Person[]);
      })
      .catch(() => setPeople(getPeopleForCourse(cid) as Person[]));
  }, [cid]);

  return (
    <div id="wd-people-table" className="overflow-x-auto">
      <h2 className="mb-4 text-2xl font-semibold">People</h2>
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr className="border-b border-neutral-300"><th className="p-2">Name</th><th className="p-2">Login ID</th><th className="p-2">Section</th><th className="p-2">Role</th><th className="p-2">Last Activity</th><th className="p-2">Total Activity</th></tr></thead>
        <tbody>
          {people.map((person) => (
            <tr key={person._id} className="border-b border-neutral-200 odd:bg-neutral-50">
              <td className="p-2 text-nowrap"><FaUserCircle className="me-2 inline text-4xl text-neutral-500" />{person.firstName} {person.lastName}</td>
              <td className="p-2">{person.loginId}</td>
              <td className="p-2">{person.section}</td>
              <td className="p-2">{person.role}</td>
              <td className="p-2">{person.lastActivity}</td>
              <td className="p-2">{person.totalActivity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
