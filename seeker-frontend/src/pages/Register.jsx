import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiUser, FiMail, FiLock } from "react-icons/fi";
import AuthLayout from "../components/layout/AuthLayout";
import JourneyShowcase from "../components/auth/JourneyShowcase";
import Input from "../components/common/Input";
import { registerUser } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(50, "Name cannot exceed 50 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Please enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const Register = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (values) => {
    try {
      const res = await registerUser(
        values.name,
        values.email,
        values.password,
      );
      const { user: newUser, token } = res.data.data;
      login(newUser, token);
      toast.success("Account created");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Build your profile once and get matched to jobs automatically."
      headline="Build your profile once. Get matched every day."
      pitch="Hunarly reads your skills, finds the jobs that fit, and makes sure every employer answers."
      showcase={<JourneyShowcase />}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          id="name"
          label="Full name"
          icon={FiUser}
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          id="confirmPassword"
          label="Confirm password"
          type="password"
          icon={FiLock}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="auth-alt">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
