import React, { useRef } from "react";
import { useAppStore } from "../../store/appStore";
import { useNavigate } from "react-router-dom";
import useOuterClick from "../../hook/useOuterClick";

const UserMenu = ({ setShowMenu }) => {
  const userRef = useRef(null);
  const navigate = useNavigate();
  const { logout, user } = useAppStore();

  useOuterClick(userRef, setShowMenu);

  const handleNavigate = (path) => {
    navigate(path);
    setShowMenu(false);
  };

  return (
    <div
      ref={userRef}
      className="flex absolute top-10 right-0 border w-fit font-semibold flex-col gap-2 bg-white p-4 shadow-md rounded-md z-50"
    >
      <h2 className="text-gray-500 shrink-0 mb-2">{user?.name}</h2>

      <button
        onClick={() => handleNavigate("/profile")}
        className="text-left hover:text-blue-500 mt-0"
      >
       UserInfo
      </button>

      <button
        onClick={() => handleNavigate("/settings")}
        className="text-left hover:text-blue-500 mt-1"
      >
         Settings
      </button>

      <button
        className="text-left text-red-500 hover:underline mt-1"
        onClick={() => logout(navigate, setShowMenu)}
      >
         Logout
      </button>
    </div>
  );
};

export default UserMenu;
