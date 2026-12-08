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
        "bg-[#FF7A30] text-white hover:bg-[#E8590C] active:bg-[#C2410C] shadow-[0_8px_24px_-10px_rgba(255,122,48,.8)]",
      secondary:
        "bg-[#F5F4F0] text-[#121829] hover:bg-[#ECEBE6] border border-[#E7E6E1]",
      outline:
        "bg-white text-[#121829] border border-[#E7E6E1] hover:border-[#cfcec8] hover:bg-[#FAFAF7]",
      ghost:
        "bg-transparent text-[#121829] hover:bg-[#121829]/5",
      dark:
        "bg-[#121829] text-white hover:bg-black shadow-sm",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[44px] px-4 py-2 text-sm rounded-full",
      md: "min-h-[44px] px-5 py-2.5 text-[15px] rounded-full",
      lg: "min-h-[48px] px-6 py-3 text-base rounded-full",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A30]",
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
