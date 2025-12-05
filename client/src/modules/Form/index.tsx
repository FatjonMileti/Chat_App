import { useState } from "react";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useNavigate } from "react-router-dom";
import { registerSchema, loginSchema } from "../../validations/auth";
import type { RegisterInput, LoginInput } from "../../validations/auth";
import { toast } from "react-toastify";

interface FormProps {
  isSignInPage?: boolean;
}

const Form: React.FC<FormProps> = ({ isSignInPage = true }) => {
  const [data, setData] = useState<Partial<RegisterInput & LoginInput>>({
    ...(!isSignInPage && {
      fullName: "",
    }),
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validate form data
      const schema = isSignInPage ? loginSchema : registerSchema;
      const validatedData = schema.parse(data);

      const res = await fetch(
        `http://localhost:8000/api/${isSignInPage ? "login" : "register"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(validatedData),
        }
      );

      const resData = await res.json();

      if (res.status === 400) {
        if (resData.details && Array.isArray(resData.details)) {
          // Server validation errors
          const serverErrors: Record<string, string> = {};
          resData.details.forEach(
            (detail: { field: string; message: string }) => {
              serverErrors[detail.field] = detail.message;
            }
          );
          setErrors(serverErrors);
          toast.error("Please fix the errors in the form");
        } else {
          // Handle generic server errors (e.g., "User email or password is incorrect")
          const errorMessage =
            resData.error || resData.message || "Invalid credentials";

          // Try to map generic errors to specific fields
          if (
            errorMessage.toLowerCase().includes("email") ||
            errorMessage.toLowerCase().includes("user")
          ) {
            setErrors({ email: "Invalid email address" });
          }
          if (errorMessage.toLowerCase().includes("password")) {
            setErrors((prev) => ({ ...prev, password: "Invalid password" }));
          }
          if (
            !errorMessage.toLowerCase().includes("email") &&
            !errorMessage.toLowerCase().includes("password")
          ) {
            // If it's a general error, show it for both fields
            setErrors({
              email: "Invalid email or password",
              password: "Invalid email or password",
            });
          }

          toast.error(errorMessage);
        }
      } else if (resData.token) {
        localStorage.setItem("user:token", resData.token);
        localStorage.setItem("user:detail", JSON.stringify(resData.user));
        toast.success(
          isSignInPage ? "Login successful!" : "Registration successful!"
        );
        navigate("/");
      }
    } catch (error: any) {
      if (error.errors) {
        // Zod validation errors
        const zodErrors: Record<string, string> = {};
        error.errors.forEach(
          (err: { path: (string | number)[]; message: string }) => {
            const field = err.path[0] as string;
            zodErrors[field] = err.message;
          }
        );
        setErrors(zodErrors);
        toast.error("Please fix the errors in the form");
      } else {
        toast.error("An error occurred. Please try again.");
      }
    }
  };

  const handleChange = (field: string, value: string) => {
    setData({ ...data, [field]: value });
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const handleBlur = (field: string) => {
    // Validate individual field on blur
    if (!data[field as keyof typeof data]) {
      return;
    }

    try {
      const fieldData = { [field]: data[field as keyof typeof data] };

      // For partial validation, we need to check if the field is valid
      if (field === "email") {
        loginSchema.pick({ email: true }).parse(fieldData);
      } else if (field === "password") {
        loginSchema.pick({ password: true }).parse(fieldData);
      } else if (field === "fullName" && !isSignInPage) {
        registerSchema.pick({ fullName: true }).parse(fieldData);
      }

      // Clear error if validation passes
      if (errors[field]) {
        setErrors({ ...errors, [field]: "" });
      }
    } catch (error: any) {
      if (error.errors) {
        const fieldError = error.errors[0]?.message || "";
        setErrors({ ...errors, [field]: fieldError });
      }
    }
  };

  return (
    <div className="bg-light h-screen flex items-center justify-center">
      <div className="bg-white w-[600px] h-[800px] shadow-lg rounded-lg flex flex-col justify-center items-center">
        <div className="text-4xl font-extrabold">
          Welcome {isSignInPage && "Back"}
        </div>
        <div className="text-xl font-light mb-14">
          {isSignInPage ? "Sign in to get explored" : "Sign up to get started"}
        </div>
        <form
          className="flex flex-col items-center w-full"
          onSubmit={handleSubmit}
        >
          {!isSignInPage && (
            <div className="mb-6 w-[75%]">
              <Input
                label="Full name"
                name="fullName"
                placeholder="Enter your full name"
                value={data.fullName || ""}
                onChange={(e) => handleChange("fullName", e.target.value)}
                onBlur={() => handleBlur("fullName")}
                error={errors.fullName}
              />
            </div>
          )}
          <div className="mb-6 w-[75%]">
            <Input
              label="Email address"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={data.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              error={errors.email}
            />
          </div>
          <div className="mb-14 w-[75%]">
            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="Enter your Password"
              value={data.password || ""}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password")}
              error={errors.password}
            />
          </div>
          <Button
            label={isSignInPage ? "Sign in" : "Sign up"}
            type="submit"
            className="w-[75%] mb-2"
          />
        </form>
        <div>
          {isSignInPage
            ? "Didn't have an account?"
            : "Already have an account?"}{" "}
          <span
            className="text-primary cursor-pointer underline"
            onClick={() =>
              navigate(`/users/${isSignInPage ? "sign_up" : "sign_in"}`)
            }
          >
            {isSignInPage ? "Sign up" : "Sign in"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Form;
