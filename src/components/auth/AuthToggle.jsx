const AuthToggle = ({ isLogin, onToggle }) => {
  return (
    <div className="mt-6 text-center">
      <p className="text-sm text-gray-600">
        {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
        <button
          onClick={onToggle}
          className="text-[#B7A277] font-medium hover:underline"
        >
          {isLogin ? "Daftar" : "Masuk"}
        </button>
      </p>
    </div>
  );
};

export default AuthToggle;