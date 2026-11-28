import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-kittel-hell",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border border-kittel/30 bg-background text-kittel hover:border-kittel hover:bg-nebel",
        secondary: "bg-duene text-kittel hover:bg-duene-tief",
        ghost: "text-kittel hover:bg-nebel",
        link: "text-kittel underline decoration-kittel/40 underline-offset-4 hover:decoration-kittel",
        /** on dark (Schiefer/Kittel) surfaces */
        inverse: "bg-papier text-kittel hover:bg-duene",
        "inverse-outline": "border border-papier/40 text-papier hover:border-papier hover:bg-papier/10",
        urgent: "bg-leuchtfeuer text-papier hover:bg-[#8f3f00]",
      },
      size: {
        default: "h-11 px-5 has-[>svg]:px-4",
        xs: "h-8 gap-1 px-2.5 text-xs has-[>svg]:px-2",
        sm: "h-10 gap-1.5 px-4 has-[>svg]:px-3",
        lg: "h-13 px-7 text-base has-[>svg]:px-6",
        icon: "size-11",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-10",
        "icon-lg": "size-13",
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
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
