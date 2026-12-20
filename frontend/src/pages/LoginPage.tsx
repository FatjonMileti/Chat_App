import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthLayout } from "../components/AuthLayout";
import { LogInSchema, type LogInFormValues } from "./schemas";
import { useAuthQueries } from "../hooks/useAuthQueries";

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthQueries();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LogInFormValues>({
    resolver: zodResolver(LogInSchema),
    mode: "onChange",
  });

  const onSubmit = (data: LogInFormValues) => login.mutate(data);

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* EMAIL */}
        <div className="form-control">
          <label className="label" htmlFor="login-email">
            <span className="label-text font-medium">Email</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-base-content/40" />
            </div>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={`input input-bordered w-full pl-10 ${errors.email ? "input-error" : ""}`}
              placeholder="you@example.com"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <span className="text-error text-xs mt-1">{errors.email.message}</span>
          )}
        </div>

        {/* PASSWORD */}
        <div className="form-control">
          <label className="label" htmlFor="login-password">
            <span className="label-text font-medium">Password</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-base-content/40" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className={`input input-bordered w-full pl-10 pr-10 ${errors.password ? "input-error" : ""}`}
              placeholder="••••••••"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-base-content/40" />
              ) : (
                <Eye className="h-5 w-5 text-base-content/40" />
              )}
            </button>
          </div>
          {errors.password && (
            <span className="text-error text-xs mt-1">{errors.password.message}</span>
          )}
        </div>

        {/* SUBMIT */}
        <button type="submit" className="btn btn-primary w-full" disabled={login.isPending}>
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
