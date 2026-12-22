import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiMail, FiLock } from "react-icons/fi";
import AuthLayout from "../components/layout/AuthLayout";
import MatchShowcase from "../components/auth/MatchShowcase";
import Input from "../components/common/Input";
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
      toast.success(
        <div className="toast-content">
          <strong>Welcome back, {loggedInUser.name.split(" ")[0]}</strong>
          <span>Here are the jobs picked for you.</span>
        </div>,
      );
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see jobs that match your skills."
      headline="Your skills, matched to the right job."
      pitch="See your match score before you apply, know exactly which skills are missing, and get a reply from every employer."
      showcase={<MatchShowcase />}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          id="email"
          label="Email"
          type="email"
          icon={FiMail}
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          id="password"
          label="Password"
          type="password"
          icon={FiLock}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="auth-alt">
        New to Hunarly? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
