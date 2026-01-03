# Design System Usage Examples

Quick reference guide for using the design system in your React Native app.

---

## Importing Components

```typescript
// Import individual components
import { Button, Card, Badge, Input, Switch } from '@/components/ui';

// Or import from specific files
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
```

---

## Button Examples

### Basic Usage

```typescript
import { Button } from '@/components/ui';

// Simple button
<Button label="Click Me" onPress={() => console.log('Clicked!')} />

// With variants
<Button label="Primary" variant="default" />
<Button label="Secondary" variant="secondary" />
<Button label="Danger" variant="destructive" />
<Button label="Outlined" variant="outline" />
<Button label="Ghost" variant="ghost" />
<Button label="Purple" variant="purple" />
<Button label="Green" variant="green" />
<Button label="Orange" variant="orange" />

// With sizes
<Button label="Small" size="sm" />
<Button label="Default" size="default" />
<Button label="Large" size="lg" />

// With corner styles
<Button label="Sharp" corners="sharp" />
<Button label="Subtle" corners="subtle" />
<Button label="Rounded" corners="rounded" />

// Combine all
<Button
  label="Submit"
  variant="default"
  size="lg"
  corners="rounded"
  onPress={handleSubmit}
  className="mt-4"
/>
```

### Custom Button with Children

```typescript
import { Button } from '@/components/ui';
import { Text } from 'react-native';
import { Icon } from 'lucide-react-native';

<Button variant="default" corners="rounded" onPress={handlePress}>
  <Icon name="star" size={16} color="white" />
  <Text className="text-white ml-2">Favorite</Text>
</Button>
```

---

## Card Examples

### Basic Card

```typescript
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';

<Card variant="elevated" corners="rounded">
  <CardHeader>
    <CardTitle>Welcome</CardTitle>
    <CardDescription>This is a card component</CardDescription>
  </CardHeader>
  <CardContent>
    <Text className="text-foreground">Card content goes here</Text>
  </CardContent>
</Card>
```

### Card with Custom Styling

```typescript
<Card
  variant="elevated"
  corners="subtle"
  className="mb-4 bg-card"
>
  <CardHeader>
    <CardTitle>Custom Card</CardTitle>
  </CardHeader>
  <CardContent>
    <View className="flex flex-row items-center gap-3">
      <Badge label="New" variant="success" />
      <Text className="text-foreground">Fresh content</Text>
    </View>
  </CardContent>
</Card>
```

---

## Badge Examples

```typescript
import { Badge } from '@/components/ui';

// Different variants
<Badge label="Default" variant="default" />
<Badge label="Secondary" variant="secondary" />
<Badge label="Success" variant="success" />
<Badge label="Warning" variant="warning" />
<Badge label="Error" variant="destructive" />
<Badge label="Info" variant="info" />
<Badge label="Outlined" variant="outline" />

// In a row
<View className="flex flex-row gap-2">
  <Badge label="Active" variant="success" />
  <Badge label="Pending" variant="warning" />
  <Badge label="Blocked" variant="destructive" />
</View>
```

---

## Input Examples

### Basic Input

```typescript
import { Input } from '@/components/ui';
import { useState } from 'react';

const MyComponent = () => {
  const [email, setEmail] = useState('');

  return (
    <Input
      label="Email Address"
      placeholder="Enter your email"
      value={email}
      onChangeText={setEmail}
      keyboardType="email-address"
      autoCapitalize="none"
    />
  );
};
```

### Input with Validation

```typescript
const [password, setPassword] = useState('');
const [error, setError] = useState('');

const validatePassword = (value: string) => {
  if (value.length < 8) {
    setError('Password must be at least 8 characters');
  } else {
    setError('');
  }
  setPassword(value);
};

<Input
  label="Password"
  placeholder="Enter your password"
  value={password}
  onChangeText={validatePassword}
  secureTextEntry
  error={error}
/>
```

### Form with Multiple Inputs

```typescript
<View className="space-y-4">
  <Input
    label="Full Name"
    placeholder="John Doe"
    value={name}
    onChangeText={setName}
  />
  <Input
    label="Email"
    placeholder="john@example.com"
    value={email}
    onChangeText={setEmail}
    keyboardType="email-address"
    autoCapitalize="none"
  />
  <Input
    label="Phone Number"
    placeholder="+1 (555) 123-4567"
    value={phone}
    onChangeText={setPhone}
    keyboardType="phone-pad"
  />
</View>
```

---

## Switch Examples

### Basic Switch

```typescript
import { Switch } from '@/components/ui';
import { useState } from 'react';

const [enabled, setEnabled] = useState(false);

<Switch
  label="Enable Notifications"
  value={enabled}
  onValueChange={setEnabled}
/>
```

### Switch with Description

```typescript
<Switch
  label="Dark Mode"
  description="Toggle between light and dark themes"
  value={darkMode}
  onValueChange={setDarkMode}
/>
```

### Multiple Switches

```typescript
<View className="space-y-4">
  <Switch
    label="Push Notifications"
    description="Receive push notifications"
    value={pushEnabled}
    onValueChange={setPushEnabled}
  />
  <Switch
    label="Email Notifications"
    description="Receive email updates"
    value={emailEnabled}
    onValueChange={setEmailEnabled}
  />
  <Switch
    label="SMS Notifications"
    description="Receive text messages"
    value={smsEnabled}
    onValueChange={setSmsEnabled}
  />
</View>
```

---

## Using Design Tokens

### Direct Token Access

```typescript
import { designTokens } from '@/design-tokens';
import { View, Text } from 'react-native';

// Colors
<View style={{ backgroundColor: designTokens.colors.primary.blue }}>
  <Text style={{ color: designTokens.colors.text.onDark }}>
    Hello World
  </Text>
</View>

// Typography
<Text style={{
  fontSize: designTokens.typography.headingLarge.fontSize,
  fontWeight: designTokens.typography.headingLarge.fontWeight,
  lineHeight: designTokens.typography.headingLarge.lineHeight,
}}>
  Large Heading
</Text>

// Spacing
<View style={{
  padding: designTokens.spacing['4'],
  marginBottom: designTokens.spacing['6'],
}}>
  {/* Content */}
</View>

// Shadows
<View style={{
  ...designTokens.shadows.md,
  borderRadius: designTokens.corners.rounded,
}}>
  {/* Elevated content */}
</View>

// Animations
<Animated.View
  style={{
    opacity: fadeAnim,
  }}
  // Use animation duration
  // duration={designTokens.animations.normal}
>
  {/* Animated content */}
</Animated.View>
```

---

## Using Theme Colors

```typescript
import { PALETTE, COLORS, NAV_THEME } from '@/lib/theme';

// Direct color palette access
const primaryColor = PALETTE.primary.blue;
const backgroundColor = PALETTE.background.dark.primary;

// Theme colors (HSL format)
const darkTheme = COLORS.dark;
const lightTheme = COLORS.light;

// Navigation theme (for React Navigation)
import { NavigationContainer } from '@react-navigation/native';

<NavigationContainer theme={NAV_THEME.dark}>
  {/* Your navigation */}
</NavigationContainer>
```

---

## Combining Components

### Login Form

```typescript
import { View } from 'react-native';
import { Card, CardHeader, CardTitle, CardContent, Input, Button } from '@/components/ui';
import { useState } from 'react';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    console.log('Login with:', email, password);
  };

  return (
    <Card variant="elevated" corners="rounded">
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
      </CardHeader>
      <CardContent>
        <View className="space-y-4">
          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button
            label="Sign In"
            variant="default"
            corners="rounded"
            size="lg"
            onPress={handleLogin}
          />
        </View>
      </CardContent>
    </Card>
  );
};
```

### Settings Screen

```typescript
import { ScrollView, View, Text } from 'react-native';
import { Card, CardHeader, CardTitle, CardContent, Switch, Badge } from '@/components/ui';
import { useState } from 'react';

const SettingsScreen = () => {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  return (
    <ScrollView className="flex-1 bg-background p-4">
      <View className="mb-4 flex flex-row items-center justify-between">
        <Text className="text-heading-lg text-foreground">Settings</Text>
        <Badge label="v1.0.0" variant="info" />
      </View>

      <Card variant="elevated" corners="rounded" className="mb-4">
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-4">
            <Switch
              label="Notifications"
              description="Receive push notifications"
              value={notifications}
              onValueChange={setNotifications}
            />
            <Switch
              label="Dark Mode"
              description="Use dark theme"
              value={darkMode}
              onValueChange={setDarkMode}
            />
            <Switch
              label="Analytics"
              description="Help improve the app"
              value={analytics}
              onValueChange={setAnalytics}
            />
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
};
```

### Product Card

```typescript
import { View, Text, Image } from 'react-native';
import { Card, CardContent, Button, Badge } from '@/components/ui';

const ProductCard = ({ product }) => {
  return (
    <Card variant="elevated" corners="rounded">
      <CardContent>
        <Image
          source={{ uri: product.imageUrl }}
          className="w-full h-48 rounded-subtle mb-3"
        />
        <View className="flex flex-row items-center justify-between mb-2">
          <Text className="text-heading-md text-foreground">
            {product.name}
          </Text>
          {product.isNew && <Badge label="New" variant="success" />}
        </View>
        <Text className="text-body-regular text-muted-foreground mb-4">
          {product.description}
        </Text>
        <View className="flex flex-row items-center justify-between">
          <Text className="text-heading-md text-primary">
            ${product.price}
          </Text>
          <Button
            label="Add to Cart"
            variant="default"
            corners="rounded"
            size="sm"
            onPress={() => console.log('Add to cart')}
          />
        </View>
      </CardContent>
    </Card>
  );
};
```

---

## Tailwind Class Reference

### Commonly Used Classes

```typescript
// Background Colors
className="bg-bg-dark"              // Dark background
className="bg-bg-light"             // Light background
className="bg-primary-blue"         // Primary blue
className="bg-card"                 // Card background (theme-aware)

// Text Colors
className="text-text-on-dark"       // Text on dark backgrounds
className="text-text-on-light"      // Text on light backgrounds
className="text-foreground"         // Theme-aware foreground
className="text-muted-foreground"   // Muted text

// Typography
className="text-heading-lg"         // Large heading
className="text-heading-md"         // Medium heading
className="text-body-lg"            // Large body text
className="text-body-regular"       // Regular body text
className="text-caption"            // Caption text

// Corner Styles
className="rounded-sharp"           // No rounding (0px)
className="rounded-subtle"          // Subtle rounding (4px)
className="rounded-rounded"         // Rounded (16px)

// Spacing
className="p-4"                     // Padding 16px
className="px-4"                    // Horizontal padding
className="py-4"                    // Vertical padding
className="m-4"                     // Margin 16px
className="mb-6"                    // Margin bottom 24px
className="gap-3"                   // Gap 12px

// Layout
className="flex flex-row"           // Horizontal layout
className="flex flex-col"           // Vertical layout (default)
className="items-center"            // Center items
className="justify-between"         // Space between
className="flex-1"                  // Flex grow
```

---

## Tips and Best Practices

### 1. Always Import Global CSS

Make sure to import the global CSS at the top of your main App file:
```typescript
import './global.css';
```

### 2. Use Theme-Aware Colors

Prefer semantic color names over direct color values:
```typescript
// Good
className="bg-card text-foreground"

// Avoid
className="bg-[#1E293B] text-[#F8FAFC]"
```

### 3. Consistent Corner Styles

Pick one corner style for your app and use it consistently:
```typescript
const CORNER_STYLE = 'rounded' as const;

<Button corners={CORNER_STYLE} />
<Card corners={CORNER_STYLE} />
```

### 4. Combine Design Tokens and Tailwind

Use design tokens for programmatic styles, Tailwind for declarative:
```typescript
// Programmatic
style={{ borderRadius: designTokens.corners.rounded }}

// Declarative
className="rounded-rounded"
```

### 5. Component Composition

Build larger components from smaller ones:
```typescript
const FormField = ({ label, error, ...props }) => (
  <View className="mb-4">
    <Input label={label} error={error} {...props} />
  </View>
);
```

---

## TypeScript Support

All components are fully typed. Use TypeScript for better autocomplete:

```typescript
import type { ButtonProps, CardProps, InputProps } from '@/components/ui';

// Custom button wrapper
const CustomButton: React.FC<ButtonProps> = (props) => {
  return <Button corners="rounded" {...props} />;
};

// Extending props
interface MyInputProps extends InputProps {
  onValidate?: (value: string) => boolean;
}
```

---

## Need Help?

- Check the main demo: `src/components/DesignSystemDemo.tsx`
- Review setup documentation: `DESIGN_SYSTEM_SETUP.md`
- Visit [reactnativereusables.com](https://reactnativereusables.com)
- Check [NativeWind docs](https://www.nativewind.dev/)
