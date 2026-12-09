import UserCard from "@/components/UserCard/UserCard";
import UserForm from "@/components/UserForm/UserForm";
import { getUsers } from "@/lib/users";

async function page() {
  const users = await getUsers();

  return (
    <div className="min-h-screen bg-black p-10">
      <UserForm />
      <div className="grid mt-10 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-center  ">
        {users.map((user) => (
          <UserCard key={user.id} user={user} className="m-auto" />
        ))}
      </div>
    </div>
  );
}

export default page;
