import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-none border-0 border-b border-[#222222] bg-transparent px-2 py-2 text-sm text-white transition-colors outline-none placeholder:text-[#666666] focus:border-white focus-visible:ring-0 focus-visible:border-white disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
