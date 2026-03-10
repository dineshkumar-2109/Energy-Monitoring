import { Link } from "react-router-dom";
const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-linear-to-tr from-blue-900 to-blue-300 flex items-center justify-center px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center max-w-6xl w-full">
        {/* Left: Illustration */}
        <div className="flex justify-center">
          <img
            src="./NotFound.png" 
            alt="NOT FOUND"
            className="w-full max-w-md"
          />
        </div>

        {/* Right: Error Message */}
        <div className="text-white text-center md:text-left">
          <h1 className="text-6xl font-bold mb-4">404</h1>
          <h2 className="text-3xl font-semibold mb-2">Page Not Found</h2>
          <p className="text-lg mb-6">
            Oops, the page you're looking for doesn't exist.
          </p>
          <Link
            to="/"
            className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded transition"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
