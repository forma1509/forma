import * as React from "react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <Card className={cn("text-center py-10 px-6", className)}>
      {icon ? (
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F3F0] text-[#E8590C]">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-bold text-[#121829]">{title}</h3>
      {description ? <p className="mt-1.5 text-sm text-[#5A6175] max-w-md mx-auto">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </Card>
  );
}
