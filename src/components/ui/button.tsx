import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding text-xs tracking-widest uppercase font-bold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-white active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-white text-black hover:bg-[#cccccc]",
        outline:
          "border border-[#222222] bg-transparent hover:border-white text-white",
        secondary:
          "bg-[#1c1b1b] text-white hover:bg-[#2a2a2a] border border-[#222222]",
        ghost:
          "hover:bg-white/5 hover:text-white text-[#888888]",
        destructive:
          "bg-destructive/20 text-destructive hover:bg-destructive/30 border border-destructive/40",
        link: "text-white underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 px-6",
        xs: "h-7 gap-1 rounded-none px-3 text-[10px]",
        sm: "h-8 gap-1.5 rounded-none px-4 text-xs",
        lg: "h-12 gap-2 px-8 text-xs",
        icon: "size-10 rounded-none",
        "icon-xs": "size-7 rounded-none",
        "icon-sm": "size-8 rounded-none",
        "icon-lg": "size-12 rounded-none",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      nativeButton={props.render ? false : undefined}
      {...props}
    />
  )
}

export { Button, buttonVariants }
