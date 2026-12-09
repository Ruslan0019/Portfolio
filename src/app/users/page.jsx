import UserCard from "@/components/UserCard/UserCard";
import UserForm from "@/components/UserForm/UserForm";
import { getUsers } from "@/lib/users";

export const dynamic = "force-dynamic";

async function page() {
  let users = [];
  let backendDown = false;

  try {
    users = await getUsers();
  } catch {
    backendDown = true;
  }

  return (
    <div className="min-h-screen bg-black p-10">
      <UserForm />
      {backendDown ? (
        <div className="mx-auto my-10 max-w-xl rounded-2xl border border-border bg-[#272D2B] p-6 text-center">
          <p className="mb-2 text-2xl text-text">⚠️ Backend is unavailable</p>
          <p className="text-textIcon">
            The server at localhost:3002 is not responding right now. Please
            try again later.
          </p>
        </div>
      ) : (
        <div className="grid mt-10 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-center  ">
          {users.map((user) => (
            <UserCard key={user.id} user={user} className="m-auto" />
          ))}
        </div>
      )}
    </div>
  );
}

export default page;
