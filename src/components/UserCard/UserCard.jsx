import React from "react";

function UserCard({ user }) {
  const initial = user.name?.[0] ?? "?";

  return (
    <div className="max-w-md m-auto w-full bg-zinc-900 text-white rounded-2xl shadow-2xl p-6 border border-zinc-800 hover:scale-[1.02] transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center text-2xl font-bold">
          {initial}
        </div>

        <div>
          <h2 className="text-xl font-semibold">{user.name}</h2>
          <p className="text-sm text-zinc-400">@{user.username}</p>
        </div>
      </div>

      {/* Contact */}
      <div className="space-y-2 text-sm mb-5">
        <div className="flex justify-between">
          <span className="text-zinc-400">Email:</span>
          <span>{user.email}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-zinc-400">Phone:</span>
          <span>{user.phone ?? "—"}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-zinc-400">Website:</span>
          {user.website ? (
            <a
              href={`https://${user.website}`}
              target="_blank"
              className="text-cyan-400 hover:underline"
            >
              {user.website}
            </a>
          ) : (
            <span>—</span>
          )}
        </div>
      </div>

      {/* Address */}
      {user.address && (
        <div className="bg-zinc-800 rounded-xl p-4 mb-5">
          <h3 className="text-sm font-semibold mb-2 text-zinc-300">📍 Address</h3>

          <p className="text-sm">
            {user.address.street ?? "—"}, {user.address.suite ?? "—"}
          </p>
          <p className="text-sm">
            {user.address.city ?? "—"}, {user.address.zipcode ?? "—"}
          </p>

          <p className="text-xs text-zinc-500 mt-2">
            Lat: {user.address.geo?.lat ?? "—"} | Lng:{" "}
            {user.address.geo?.lng ?? "—"}
          </p>
        </div>
      )}

      {/* Company */}
      {user.company && (
        <div className="bg-gradient-to-r from-purple-600/20 to-cyan-500/20 rounded-xl p-4 border border-purple-500/20">
          <h3 className="text-sm font-semibold mb-1">
            🏢 {user.company.name ?? "Company"}
          </h3>

          <p className="text-xs text-zinc-400 italic">
            &quot;{user.company.catchPhrase ?? ""}&quot;
          </p>

          <p className="text-xs text-zinc-500 mt-2">{user.company.bs ?? ""}</p>
        </div>
      )}
    </div>
  );
}

export default UserCard;
