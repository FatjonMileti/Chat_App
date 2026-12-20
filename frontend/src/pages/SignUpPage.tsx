import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthLayout } from "../components/AuthLayout";
import { SignUpSchema, type SignUpFormValues } from "./schemas";
import { useAuthQueries } from "../hooks/useAuthQueries";

export const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { signup } = useAuthQueries();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(SignUpSchema),
    mode: "onChange",
  });

  const onSubmit = (data: SignUpFormValues) => signup.mutate(data);

  return (
    <AuthLayout title="Create Account" subtitle="Get started with your free account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* FULL NAME */}
        <div className="form-control">
          <label className="label" htmlFor="signup-name">
            <span className="label-text font-medium">Full Name</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="size-5 text-base-content/40" />
            </div>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              className={`input input-bordered w-full pl-10 ${errors.fullName ? "input-error" : ""}`}
              placeholder="John Doe"
              {...register("fullName")}
            />
          </div>
          {errors.fullName && (
            <span className="text-error text-xs mt-1">{errors.fullName.message}</span>
          )}
        </div>

        {/* EMAIL */}
        <div className="form-control">
          <label className="label" htmlFor="signup-email">
            <span className="label-text font-medium">Email</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="size-5 text-base-content/40" />
            </div>
            <input
              id="signup-email"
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
          <label className="label" htmlFor="signup-password">
            <span className="label-text font-medium">Password</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="size-5 text-base-content/40" />
            </div>
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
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
                <EyeOff className="size-5 text-base-content/40" />
              ) : (
                <Eye className="size-5 text-base-content/40" />
              )}
            </button>
          </div>
          {errors.password && (
            <span className="text-error text-xs mt-1">{errors.password.message}</span>
          )}
        </div>

        {/* SUBMIT */}
        <button type="submit" className="btn btn-primary w-full" disabled={signup.isPending}>
          {signup.isPending ? (
            <>
              <Loader2 className="size-5 animate-spin" /> Loading...
            </>
          ) : (
            "Create Account"
          )}
        </button>

        {/* LINK → LOGIN */}
        <div className="text-center">
          <p className="text-base-content/60">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
