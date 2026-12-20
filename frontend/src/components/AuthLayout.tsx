import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex justify-center items-center p-6 bg-gradient-to-br from-primary/10 via-primary/5 to-primary/20">
      <div className="w-full max-w-md space-y-8 bg-base-100 shadow-xl rounded-xl p-10">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-base-content/60 mt-2">{subtitle}</p>}
        </div>

        {/* Form / children */}
        {children}
      </div>
    </div>
  );
};
