import * as React from 'react';
import { Pressable, Text, View } from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'flex flex-row items-center justify-center rounded-md transition-all active:opacity-80',
  {
    variants: {
      variant: {
        default: 'bg-primary-blue',
        secondary: 'bg-secondary-blue',
        destructive: 'bg-primary-red',
        outline: 'border-2 border-primary-blue bg-transparent',
        ghost: 'bg-transparent',
        purple: 'bg-primary-purple',
        green: 'bg-primary-green',
        orange: 'bg-primary-orange',
      },
      size: {
        default: 'h-12 px-6 py-3',
        sm: 'h-10 px-4 py-2',
        lg: 'h-14 px-8 py-4',
        icon: 'h-12 w-12',
      },
      corners: {
        sharp: 'rounded-sharp',
        subtle: 'rounded-subtle',
        rounded: 'rounded-rounded',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      corners: 'subtle',
    },
  }
);

const buttonTextVariants = cva('font-medium text-center', {
  variants: {
    variant: {
      default: 'text-white',
      secondary: 'text-bg-dark',
      destructive: 'text-white',
      outline: 'text-primary-blue',
      ghost: 'text-primary-blue',
      purple: 'text-white',
      green: 'text-white',
      orange: 'text-white',
    },
    size: {
      default: 'text-body-regular',
      sm: 'text-caption',
      lg: 'text-body-lg',
      icon: 'text-body-regular',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export interface ButtonProps
  extends React.ComponentPropsWithoutRef<typeof Pressable>,
    VariantProps<typeof buttonVariants> {
  label?: string;
  labelClasses?: string;
}

const Button = React.forwardRef<
  React.ElementRef<typeof Pressable>,
  ButtonProps
>(({ className, variant, size, corners, label, labelClasses, children, ...props }, ref) => {
  return (
    <Pressable
      className={cn(buttonVariants({ variant, size, corners, className }))}
      ref={ref}
      role="button"
      {...props}
    >
      {label ? (
        <Text className={cn(buttonTextVariants({ variant, size }), labelClasses)}>
          {label}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
});

Button.displayName = 'Button';

export { Button, buttonVariants, buttonTextVariants };
