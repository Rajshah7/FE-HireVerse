import { useAuthStore } from "../context/authStore";

const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-start sm:items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-xl">
        <h2 className="text-2xl sm:text-3xl font-semibold mb-4 sm:mb-6">
          Your Profile
        </h2>

        <div className="bg-white shadow p-4 sm:p-6 rounded-lg border">
          <p className="text-base sm:text-lg">
            <span className="font-semibold">Name:</span>{" "}
            <span className="break-words">{user?.name}</span>
          </p>

          <p className="text-base sm:text-lg mt-2">
            <span className="font-semibold">Email:</span>{" "}
            <span className="break-words">{user?.email}</span>
          </p>

          {user?.userType && (
            <p className="text-base sm:text-lg mt-2">
              <span className="font-semibold">User Type:</span>{" "}
              <span className="capitalize">{user.userType}</span>
            </p>
          )}

          <button
            className="mt-5 sm:mt-6 w-full sm:w-auto px-5 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm sm:text-base"
            onClick={clearUser}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
