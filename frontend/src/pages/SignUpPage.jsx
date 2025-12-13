import { useState } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { AuthLayout } from "../components/AuthLayout";
import { SignUpSchema } from "./schemas";
import { useAuthQueries } from "../hooks/useAuthQueries";

export const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { signup } = useAuthQueries();

  const { register, handleSubmit } = useForm({
    resolver: zodResolver(SignUpSchema),
    mode: "onChange",
  });

  const onSubmit = (data) => signup.mutate(data);

  const onError = (errors) => {
    Object.values(errors).forEach(
      (err) => err?.message && toast.error(err.message),
    );
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Get started with your free account"
    >
      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        {/* FULL NAME */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Full Name</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="size-5 text-base-content/40" />
            </div>
            <input
              type="text"
              className="input input-bordered w-full pl-10"
              placeholder="John Doe"
              {...register("fullName")}
            />
          </div>
        </div>

        {/* EMAIL */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Email</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="size-5 text-base-content/40" />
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
              <Lock className="size-5 text-base-content/40" />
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
                <EyeOff className="size-5 text-base-content/40" />
              ) : (
                <Eye className="size-5 text-base-content/40" />
              )}
            </button>
          </div>
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={signup.isPending}
        >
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
