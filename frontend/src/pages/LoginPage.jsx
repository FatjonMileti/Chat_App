import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { AuthLayout } from "../components/AuthLayout";
import { LogInSchema } from "./schemas";
import { useAuthQueries } from "../hooks/useAuthQueries";

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthQueries();

  const { register, handleSubmit } = useForm({
    resolver: zodResolver(LogInSchema),
    mode: "onChange",
  });

  const onSubmit = (data) => login.mutate(data);

  const onError = (errors) => {
    Object.values(errors).forEach((err) => err?.message && toast.error(err.message));
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your account">
      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        {/* EMAIL */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Email</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-base-content/40" />
            </div>
            <input
              type="email"
              className="input input-bordered w-full pl-10"
              placeholder="you@example.com"
              {...register("email")}
            />
          </div>
        </div>

        {/* PASSWORD */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Password</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-base-content/40" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              className="input input-bordered w-full pl-10"
              placeholder="••••••••"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-base-content/40" />
              ) : (
                <Eye className="h-5 w-5 text-base-content/40" />
              )}
            </button>
          </div>
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={login.isPending}
        >
          {login.isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Loading...
            </>
          ) : (
            "Sign in"
          )}
        </button>

        {/* LINK → SIGNUP */}
        <div className="text-center">
          <p className="text-base-content/60">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="link link-primary">
              Create account
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
