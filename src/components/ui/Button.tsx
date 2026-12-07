import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "dark";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", fullWidth = false, type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#E8590C] text-white hover:bg-[#cf4e08] active:bg-[#b84406] shadow-sm",
      secondary:
        "bg-[#F5F3F0] text-[#121829] hover:bg-[#e9e5df] border border-[#e0dcd4]",
      outline:
        "bg-white text-[#121829] border border-[#d6d3cb] hover:bg-[#F5F3F0]",
      ghost:
        "bg-transparent text-[#121829] hover:bg-[#121829]/5",
      dark:
        "bg-[#121829] text-white hover:bg-[#1e2740] shadow-sm",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[44px] px-4 py-2 text-sm rounded-xl",
      md: "min-h-[44px] px-5 py-2.5 text-base rounded-xl",
      lg: "min-h-[48px] px-6 py-3 text-base rounded-2xl",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8590C]",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
