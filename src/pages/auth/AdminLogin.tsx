import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Button } from "../../components/ui/button";
import { useAuth } from "../../context/AuthContext";
import { axiosRequest, getRolesFromToken, removeToken } from "../../utils/token";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [apiError, setApiError] = useState("");

  const formik = useFormik({
    initialValues: {
      userName: "",
      password: "",
    },
    validationSchema: Yup.object({
      userName: Yup.string().required("Username is required"),
      password: Yup.string().required("Password is required"),
    }),
    onSubmit: async (values) => {
      setApiError("");

      try {
        const { data } = await axiosRequest.post("/Account/login", {
          userName: values.userName,
          password: values.password,
        });

        if (data?.statusCode === 400 || data?.errors?.length) {
          setApiError(
            data?.errors?.[0] || "Login failed. Check your credentials."
          );
          return;
        }

        const token = data?.data || data;
        if (token && typeof token === "string") {
          login(token);
          const roles = getRolesFromToken();

          if (!roles.includes("Admin") && !roles.includes("SuperAdmin")) {
            removeToken();
            setApiError("This account does not have administrator access.");
            return;
          }

          formik.resetForm();
          navigate("/admin", { replace: true });
        } else {
          setApiError("Login failed. Invalid response from server.");
        }
      } catch (error: unknown) {
        const msg =
          (
            error as {
              response?: { data?: { errors?: string[]; message?: string } };
            }
          )?.response?.data?.errors?.[0] ||
          (error as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ||
          (error as { message?: string })?.message ||
          "Wrong username or password!";
        setApiError(msg);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-[400px] p-6 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-medium tracking-wide mb-2 text-black dark:text-white">
            Admin Access
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-[15px]">
            Enter your admin credentials to access the panel
          </p>
        </div>

        <form onSubmit={formik.handleSubmit}>
          <div className="flex flex-col gap-4 mb-6">
            <div>
              <input
                type="text"
                name="userName"
                placeholder="Login"
                autoComplete="username"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.userName}
                className={`w-full border ${formik.touched.userName && formik.errors.userName ? "border-red-500" : "border-gray-300 dark:border-gray-700"} rounded-[4px] px-4 py-3 text-[15px] outline-none focus:border-gray-500 transition-colors placeholder:text-gray-500 bg-transparent dark:text-white`}
              />
              {formik.touched.userName && formik.errors.userName ? (
                <div className="text-red-500 text-xs mt-1">
                  {formik.errors.userName}
                </div>
              ) : null}
            </div>

            <div>
              <input
                type="password"
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                className={`w-full border ${formik.touched.password && formik.errors.password ? "border-red-500" : "border-gray-300 dark:border-gray-700"} rounded-[4px] px-4 py-3 text-[15px] outline-none focus:border-gray-500 transition-colors placeholder:text-gray-500 bg-transparent dark:text-white`}
              />
              {formik.touched.password && formik.errors.password ? (
                <div className="text-red-500 text-xs mt-1">
                  {formik.errors.password}
                </div>
              ) : null}
            </div>
          </div>

          {apiError && (
            <div className="text-red-500 text-sm text-center mb-2 bg-red-50 border border-red-200 rounded-[4px] px-4 py-2">
              {apiError}
            </div>
          )}
          <Button
            type="submit"
            disabled={formik.isSubmitting}
            className="w-full bg-[#db4444] text-white rounded-[4px] py-6 font-medium text-base hover:bg-red-600 transition-colors"
          >
            Sign in
          </Button>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-2">
              Don't have admin access?
            </p>
            <a
              href="/assign-admin"
              className="block text-center text-sm text-[#db4444] hover:text-red-600 font-medium"
            >
              Assign yourself admin role →
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
