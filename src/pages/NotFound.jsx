import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">404 - Không tìm thấy trang</h1>
      <button
        onClick={() => navigate("/")}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Về Home
      </button>
    </div>
  );
}
