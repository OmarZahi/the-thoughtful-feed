import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-[2px] border border-foreground bg-background px-3 text-base transition-colors duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-background file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-muted-foreground disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-foreground aria-invalid:ring-2 aria-invalid:ring-ring md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
