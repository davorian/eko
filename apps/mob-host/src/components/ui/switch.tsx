import * as React from 'react';
import { Switch as RNSwitch, View, Text, type SwitchProps as RNSwitchProps } from 'react-native';
import { cn } from '../../lib/utils';

export interface SwitchProps extends RNSwitchProps {
  label?: string;
  description?: string;
  containerClassName?: string;
}

function Switch({
  label,
  description,
  containerClassName,
  value,
  ...props
}: SwitchProps) {
  return (
    <View className={cn('flex flex-row items-center justify-between', containerClassName)}>
      {(label || description) && (
        <View className="flex-1 mr-4">
          {label && (
            <Text className="text-body-regular text-foreground font-medium">
              {label}
            </Text>
          )}
          {description && (
            <Text className="text-caption text-muted-foreground mt-1">
              {description}
            </Text>
          )}
        </View>
      )}
      <RNSwitch
        value={value}
        trackColor={{ false: '#334155', true: '#3B82F6' }}
        thumbColor={value ? '#F8FAFC' : '#94A3B8'}
        ios_backgroundColor="#334155"
        {...props}
      />
    </View>
  );
}

export { Switch };
