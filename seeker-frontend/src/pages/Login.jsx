import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (values) => {
    try {
      const res = await loginUser(values.email, values.password);
      const { user: loggedInUser, token } = res.data.data;
      login(loggedInUser, token);
      toast.success(`Welcome back, ${loggedInUser.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="auth-page">
        <form
          className="auth-card"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <h1>Login</h1>

          <label htmlFor="email">Email</label>
          <input id="email" type="email" {...register("email")} />
          {errors.email && (
            <p className="field-error">{errors.email.message}</p>
          )}

          <label htmlFor="password">Password</label>
          <input id="password" type="password" {...register("password")} />
          {errors.password && (
            <p className="field-error">{errors.password.message}</p>
          )}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          <p>
            New to Hunarly? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </>
  );
};

export default Login;
