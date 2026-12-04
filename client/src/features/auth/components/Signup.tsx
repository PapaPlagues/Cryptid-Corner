import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/shared/components/ui/field.js";
import { Input } from "@/shared/components/ui/input.js";
import { Button } from "@/shared/components/ui/button.js";
import { signup } from "@/features/auth/api/auth.api.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const Signup = () => {
  const navigate = useNavigate();
  const { toastTemp } = useContext(ToastContext);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });

  // Update state when input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      void toastTemp("Passwords do not match.", true);
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        username: formData.username,
        password: formData.password,
      });
      navigate("/login");
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to create account.",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Signup Introduction */}
      <div>
        <h2 className="text-center font-heading text-2xl font-semibold leading-tight">
          Join fellow cryptid fans, folklore lovers, and curious minds.
        </h2>
      </div>

      <form onSubmit={handleSignup} className="space-y-8">
        <FieldSet>
          <FieldGroup className="gap-6">
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                className="h-11 border-accent/30 bg-accent/5 placeholder:text-muted-foreground focus-visible:ring-ring"
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                minLength={6}
                maxLength={25}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="username"
                placeholder="Enter username"
                required
              />
              <FieldDescription className="text-xs">
                Choose a unique username for your account.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                className="h-11 border-accent/30 bg-accent/5 placeholder:text-muted-foreground focus-visible:ring-ring"
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                maxLength={24}
                autoComplete="new-password"
                placeholder="Enter password"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
              <Input
                className="h-11 border-accent/30 bg-accent/5 placeholder:text-muted-foreground focus-visible:ring-ring"
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                maxLength={24}
                autoComplete="new-password"
                placeholder="Confirm password"
                required
              />
            </Field>
          </FieldGroup>
        </FieldSet>

        <div className="space-y-6">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing up..." : "Sign Up"}
          </Button>
          <p className="text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors hover:text-ring hover:underline"
            >
              Log in.
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export { Signup };
