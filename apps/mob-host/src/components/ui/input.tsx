import * as React from 'react';
import { TextInput, View, Text, type TextInputProps } from 'react-native';
import { cn } from '../../lib/utils';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

const Input = React.forwardRef<
  React.ElementRef<typeof TextInput>,
  InputProps
>(({ className, label, error, containerClassName, ...props }, ref) => {
  return (
    <View className={cn('w-full', containerClassName)}>
      {label && (
        <Text className="text-body-sm text-foreground mb-2 font-medium">
          {label}
        </Text>
      )}
      <TextInput
        ref={ref}
        className={cn(
          'h-12 px-4 rounded-subtle border-2 border-input bg-background text-foreground',
          'focus:border-ring',
          error && 'border-destructive',
          className
        )}
        placeholderTextColor="#94A3B8"
        {...props}
      />
      {error && (
        <Text className="text-caption text-destructive mt-1">
          {error}
        </Text>
      )}
    </View>
  );
});

Input.displayName = 'Input';

export { Input };
