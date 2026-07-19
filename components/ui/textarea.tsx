import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-36 w-full rounded-[2px] border border-foreground bg-background px-3 py-2 text-base transition-colors duration-150 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-muted-foreground disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-foreground aria-invalid:ring-2 aria-invalid:ring-ring md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
