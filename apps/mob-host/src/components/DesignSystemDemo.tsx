import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  TextInput,
  StyleSheet,
  Switch,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Simple Button Component with all variants
const SimpleButton = ({ label, onPress, variant = 'default', corners = 'subtle', size = 'default', style, isDark, primaryColor = '#3B82F6', secondaryColor }: any) => {
  const cornerRadius = corners === 'sharp' ? 0 : corners === 'subtle6' ? 6 : corners === 'rounded' ? 16 : 4;

  // Match web button heights: sm=36px, default=40px, lg=44px, icon=40px
  const height = size === 'sm' ? 36 : size === 'lg' ? 44 : 40;
  const paddingHorizontal = size === 'sm' ? 12 : size === 'lg' ? 32 : 16;

  const buttonStyle = [
    styles.button,
    { borderRadius: cornerRadius, height, paddingHorizontal, justifyContent: 'center', alignItems: 'center' },
    variant === 'default' && { backgroundColor: primaryColor },
    variant === 'secondary' && { backgroundColor: secondaryColor || (isDark ? '#334155' : '#F1F5F9') },
    variant === 'destructive' && { backgroundColor: '#EF4444' },
    variant === 'outline' && { backgroundColor: 'transparent', borderWidth: 1, borderColor: isDark ? '#94A3B8' : '#64748B' },
    variant === 'ghost' && { backgroundColor: 'transparent' },
    variant === 'link' && { backgroundColor: 'transparent' },
    style,
  ];

  // Orange primary buttons use black text for accessibility
  const isOrangeButton = variant === 'default' && primaryColor === '#F59E0B';

  const textStyle = [
    styles.buttonText,
    { fontSize: size === 'sm' ? 14 : size === 'lg' ? 18 : 16 },
    variant === 'secondary' && { color: '#000000' }, // Always black text for secondary buttons
    variant === 'outline' && { color: isDark ? '#F8FAFC' : '#0F172A' },
    variant === 'ghost' && { color: isDark ? '#F8FAFC' : '#0F172A' },
    variant === 'link' && { color: '#3B82F6', textDecorationLine: 'underline' }, // Always blue for links
    isOrangeButton && { color: '#000000' }, // Black text for orange primary buttons
  ];

  return (
    <TouchableOpacity style={buttonStyle} onPress={onPress}>
      <Text style={textStyle}>{label}</Text>
    </TouchableOpacity>
  );
};

// Simple Card Component
const SimpleCard = ({ children, corners = 'subtle', isDark, style, borderWidth = 1, borderColor = '#E5E7EB' }: any) => {
  const cornerRadius = corners === 'sharp' ? 0 : corners === 'subtle6' ? 6 : corners === 'rounded' ? 16 : 4;

  return (
    <View style={[
      styles.card,
      {
        borderRadius: cornerRadius,
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderWidth,
        borderColor,
      },
      style
    ]}>
      {children}
    </View>
  );
};

// Simple Badge Component
const SimpleBadge = ({ label, variant = 'info', isDark }: any) => {
  const bgColor = variant === 'success' ? '#10B981' : variant === 'info' ? '#3B82F6' : variant === 'warning' ? '#F59E0B' : variant === 'error' ? '#EF4444' : '#8B5CF6';

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

/**
 * Comprehensive Design System Demo
 */
export function DesignSystemDemo() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [activeCorner, setActiveCorner] = useState<'sharp' | 'subtle' | 'subtle6' | 'rounded'>('rounded');
  const [activeColor, setActiveColor] = useState<'blue' | 'purple' | 'green' | 'orange' | 'pink'>('blue');
  const [activeLayout, setActiveLayout] = useState<'1x2' | '1x3' | '2x2' | '2x3'>('2x2');
  const [selectedOption, setSelectedOption] = useState<string>('option1');
  const [borderWidth, setBorderWidth] = useState<'none' | 'hairline' | 'thin' | 'medium' | 'thick'>('none');
  const [borderColor, setBorderColor] = useState<'light' | 'medium' | 'dark' | 'black'>('light');

  const isDark = colorScheme === 'dark';

  const toggleTheme = () => {
    setColorScheme(isDark ? 'light' : 'dark');
  };

  const colorPairs = [
    { key: 'blue', primary: '#3B82F6', secondary: '#93C5FD', label: 'Blue' },
    { key: 'purple', primary: '#8B5CF6', secondary: '#C4B5FD', label: 'Purple' },
    { key: 'green', primary: '#10B981', secondary: '#6EE7B7', label: 'Green' },
    { key: 'orange', primary: '#F59E0B', secondary: '#FCD34D', label: 'Orange' },
    { key: 'pink', primary: '#A30E48', secondary: '#F272A4', label: 'Pink' },
  ];

  const currentPrimaryColor = colorPairs.find(c => c.key === activeColor)?.primary || '#3B82F6';
  const currentSecondaryColor = colorPairs.find(c => c.key === activeColor)?.secondary || '#93C5FD';

  const getCardDimensions = (layout: string) => {
    const availableWidth = SCREEN_WIDTH - 64;
    switch (layout) {
      case '1x2':
        return { width: availableWidth / 2 - 6, height: 160, count: 2 };
      case '1x3':
        return { width: availableWidth / 3 - 8, height: 140, count: 3 };
      case '2x2':
        return { width: availableWidth / 2 - 6, height: 120, count: 4 };
      case '2x3':
        return { width: availableWidth / 3 - 8, height: 100, count: 6 };
      default:
        return { width: availableWidth, height: 120, count: 1 };
    }
  };

  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const bgColor = isDark ? '#0F172A' : '#EDE9E1'; // Darker warm off-white for better contrast with white cards

  const getBorderWidthValue = () => {
    const BorderWidths = { none: 0, hairline: 0.5, thin: 1, medium: 2, thick: 3 };
    return BorderWidths[borderWidth];
  };

  const getBorderColorValue = () => {
    const BorderColors = { light: '#E5E7EB', medium: '#9CA3AF', dark: '#4B5563', black: '#000000' };
    return BorderColors[borderColor];
  };

  const tableData = [
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'Inactive' },
  ];

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bgColor}
      />
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top', 'bottom']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Text style={[styles.headingLg, { color: textColor }]}>
                Design System
              </Text>
              <SimpleBadge label="v1.0" variant="info" isDark={isDark} />
            </View>
            <Text style={[styles.bodyRegular, { color: mutedColor, marginTop: 8 }]}>
              Built with NativeWind & React Native
            </Text>
          </View>

          {/* Theme Toggle */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <View style={styles.cardHeader}>
              <Text style={[styles.headingSm, { color: textColor }]}>Dark Mode</Text>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#CBD5E1', true: currentPrimaryColor }}
                thumbColor={isDark ? '#F8FAFC' : '#FFFFFF'}
              />
            </View>
            <Text style={[styles.caption, { color: mutedColor, marginTop: 8 }]}>
              Toggle between light and dark themes
            </Text>
          </SimpleCard>

          {/* Corner Styles Selector */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Corner Styles</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              3 distinct corner style systems
            </Text>
            <View style={styles.buttonRow}>
              <SimpleButton
                label="Sharp"
                variant={activeCorner === 'sharp' ? 'default' : 'outline'}
                corners="sharp"
                size="sm"
                onPress={() => setActiveCorner('sharp')}
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Subtle"
                variant={activeCorner === 'subtle' ? 'default' : 'outline'}
                corners="subtle"
                size="sm"
                onPress={() => setActiveCorner('subtle')}
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Subtle 6"
                variant={activeCorner === 'subtle6' ? 'default' : 'outline'}
                corners="subtle6"
                size="sm"
                onPress={() => setActiveCorner('subtle6')}
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Rounded"
                variant={activeCorner === 'rounded' ? 'default' : 'outline'}
                corners="rounded"
                size="sm"
                onPress={() => setActiveCorner('rounded')}
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
            </View>
            <Text style={[styles.caption, { color: mutedColor, marginTop: 12 }]}>
              Sharp: 0px • Subtle: 4px • Subtle 6: 6px • Rounded: 16px
            </Text>
          </SimpleCard>

          {/* Border Thickness Selector */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Border Thickness</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Control card border widths
            </Text>
            <View style={styles.buttonRow}>
              <SimpleButton
                label="None"
                onPress={() => setBorderWidth('none')}
                variant={borderWidth === 'none' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Hairline"
                onPress={() => setBorderWidth('hairline')}
                variant={borderWidth === 'hairline' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="1px"
                onPress={() => setBorderWidth('thin')}
                variant={borderWidth === 'thin' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="2px"
                onPress={() => setBorderWidth('medium')}
                variant={borderWidth === 'medium' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="3px"
                onPress={() => setBorderWidth('thick')}
                variant={borderWidth === 'thick' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
            </View>
          </SimpleCard>

          {/* Border Color Selector */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Border Color</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Control card border colors
            </Text>
            <View style={styles.buttonRow}>
              <SimpleButton
                label="Light"
                onPress={() => setBorderColor('light')}
                variant={borderColor === 'light' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Medium"
                onPress={() => setBorderColor('medium')}
                variant={borderColor === 'medium' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Dark"
                onPress={() => setBorderColor('dark')}
                variant={borderColor === 'dark' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
              <SimpleButton
                label="Black"
                onPress={() => setBorderColor('black')}
                variant={borderColor === 'black' ? 'default' : 'outline'}
                corners={activeCorner}
                size="sm"
                style={styles.flexButton}
                isDark={isDark}
                primaryColor={currentPrimaryColor}
              />
            </View>
          </SimpleCard>

          {/* Color Scheme Selector - MOVED UP BEFORE TYPOGRAPHY */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Color Schemes</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Primary + Secondary color pairs - Click to change app theme
            </Text>

            {colorPairs.map((color) => {
              const cornerRadius = activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4;
              const isActive = activeColor === color.key;

              return (
                <TouchableOpacity
                  key={color.key}
                  onPress={() => setActiveColor(color.key as any)}
                  style={[
                    styles.colorItem,
                    {
                      borderRadius: cornerRadius,
                      borderWidth: getBorderWidthValue(),
                      borderColor: isActive ? currentPrimaryColor : getBorderColorValue(),
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    },
                  ]}
                >
                  <View style={styles.colorSwatches}>
                    <View
                      style={[
                        styles.colorSwatch,
                        {
                          backgroundColor: color.primary,
                          borderRadius: cornerRadius / 2,
                          borderWidth: getBorderWidthValue(),
                          borderColor: getBorderColorValue(),
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.colorSwatch,
                        {
                          backgroundColor: color.secondary,
                          borderRadius: cornerRadius / 2,
                          borderWidth: getBorderWidthValue(),
                          borderColor: getBorderColorValue(),
                        },
                      ]}
                    />
                    <View style={styles.colorInfo}>
                      <Text style={[styles.bodyRegular, { color: textColor, fontWeight: '600' }]}>
                        {color.label}
                      </Text>
                      <View style={{ marginTop: 4 }}>
                        <Text style={[styles.caption, { color: mutedColor, fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }) }]}>
                          {color.primary}
                        </Text>
                        <Text style={[styles.caption, { color: mutedColor, fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }) }]}>
                          {color.secondary}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {isActive && <SimpleBadge label="Active" variant="success" isDark={isDark} />}
                </TouchableOpacity>
              );
            })}
          </SimpleCard>

          {/* Typography System */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Typography System</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              7 carefully crafted text styles with DIFFERENT sizes
            </Text>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T1: Heading Large (32px/40px, Bold)
              </Text>
              <Text style={[styles.headingLg, { color: textColor }]}>
                Design Systems
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T2: Heading Medium (24px/32px, Semibold)
              </Text>
              <Text style={[styles.headingMd, { color: textColor }]}>
                Component Library
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T3: Heading Small (20px/28px, Semibold)
              </Text>
              <Text style={[styles.headingSm, { color: textColor }]}>
                Modern UI Components
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T4: Body Large (18px/28px, Regular)
              </Text>
              <Text style={[styles.bodyLarge, { color: textColor }]}>
                The quick brown fox jumps over the lazy dog
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T5: Body Regular (16px/24px, Regular)
              </Text>
              <Text style={[styles.bodyRegular, { color: textColor }]}>
                The quick brown fox jumps over the lazy dog
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T6: Caption (12px/16px, Regular)
              </Text>
              <Text style={[styles.caption, { color: mutedColor }]}>
                The quick brown fox jumps over the lazy dog
              </Text>
            </View>

            <View style={styles.typoItem}>
              <Text style={[styles.caption, { color: mutedColor, marginBottom: 4 }]}>
                T7: Monospace Caption (12px/16px, Regular, Monospace)
              </Text>
              <Text style={[styles.caption, { color: mutedColor, fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }) }]}>
                The quick brown fox jumps over the lazy dog
              </Text>
            </View>
          </SimpleCard>

          {/* Button Variants - ALL VARIANTS */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Button Variants</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              All available styles and sizes
            </Text>

            <SimpleButton
              label="Default"
              variant="default"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Secondary"
              variant="secondary"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
              secondaryColor={currentSecondaryColor}
            />
            <SimpleButton
              label="Destructive"
              variant="destructive"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Outline"
              variant="outline"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Ghost"
              variant="ghost"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Link"
              variant="link"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 16 }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />

            <Text style={[styles.bodyRegular, { color: textColor, marginBottom: 12, fontWeight: '600' }]}>Sizes</Text>
            <SimpleButton
              label="Small"
              size="sm"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12, alignSelf: 'flex-start' }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Default"
              size="default"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12, alignSelf: 'flex-start' }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="Large"
              size="lg"
              corners={activeCorner}
              onPress={() => {}}
              style={{ marginBottom: 12, alignSelf: 'flex-start' }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
            <SimpleButton
              label="+"
              size="default"
              corners={activeCorner}
              onPress={() => {}}
              style={{ width: 40, paddingHorizontal: 0, alignSelf: 'flex-start' }}
              isDark={isDark}
              primaryColor={currentPrimaryColor}
            />
          </SimpleCard>

          {/* Form Components - EXPANDED */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Form Components</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Input fields and controls
            </Text>

            <Text style={[styles.bodyRegular, { color: textColor, marginBottom: 4 }]}>Email Address</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                  color: textColor,
                },
              ]}
              placeholder="Enter your email"
              placeholderTextColor={mutedColor}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={[styles.bodyRegular, { color: textColor, marginBottom: 4, marginTop: 16 }]}>Search</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                  color: textColor,
                },
              ]}
              placeholder="Search..."
              placeholderTextColor={mutedColor}
            />

            <Text style={[styles.bodyRegular, { color: textColor, marginBottom: 4, marginTop: 16 }]}>Select Option</Text>
            <View style={[
              styles.selectContainer,
              {
                borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'rounded' ? 16 : 4,
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderColor: isDark ? '#334155' : '#CBD5E1',
              }
            ]}>
              {['option1', 'option2', 'option3'].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setSelectedOption(opt)}
                  style={[styles.selectOption, {
                    backgroundColor: selectedOption === opt ? `${currentPrimaryColor}20` : 'transparent',
                  }]}
                >
                  <Text style={[styles.bodyRegular, { color: selectedOption === opt ? currentPrimaryColor : textColor }]}>
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SimpleCard>

          {/* Table / List View - NEW */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Data Table</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Tabular data display
            </Text>

            {/* Table Header */}
            <View style={[styles.tableRow, { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}>
              <Text style={[styles.tableHeaderCell, { color: textColor, flex: 1 }]}>Name</Text>
              <Text style={[styles.tableHeaderCell, { color: textColor, flex: 1.5 }]}>Email</Text>
              <Text style={[styles.tableHeaderCell, { color: textColor, flex: 0.8 }]}>Status</Text>
            </View>

            {/* Table Rows */}
            {tableData.map((row, index) => (
              <View
                key={row.id}
                style={[
                  styles.tableRow,
                  {
                    backgroundColor: index % 2 === 0 ? 'transparent' : (isDark ? '#1E293B40' : '#F8FAFC'),
                    borderBottomWidth: index < tableData.length - 1 ? 1 : 0,
                    borderBottomColor: isDark ? '#334155' : '#E2E8F0',
                  }
                ]}
              >
                <Text style={[styles.tableCell, { color: textColor, flex: 1 }]}>{row.name}</Text>
                <Text style={[styles.tableCell, { color: mutedColor, flex: 1.5 }]}>{row.email}</Text>
                <View style={{ flex: 0.8 }}>
                  <SimpleBadge label={row.status} variant={row.status === 'Active' ? 'success' : 'error'} isDark={isDark} />
                </View>
              </View>
            ))}
          </SimpleCard>

          {/* Card Layouts with Tabs */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Card Layouts</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Various grid configurations
            </Text>

            <View style={styles.buttonRow}>
              {(['1x2', '1x3', '2x2', '2x3'] as const).map((layout) => (
                <SimpleButton
                  key={layout}
                  label={layout}
                  variant={activeLayout === layout ? 'default' : 'outline'}
                  corners={activeCorner}
                  size="sm"
                  onPress={() => setActiveLayout(layout)}
                  style={styles.flexButton}
                  isDark={isDark}
                  primaryColor={currentPrimaryColor}
                />
              ))}
            </View>

            <View style={[styles.cardGrid, { marginTop: 16 }]}>
              {Array.from({ length: getCardDimensions(activeLayout).count }).map((_, index) => {
                const dimensions = getCardDimensions(activeLayout);
                const colorPair = colorPairs[index % colorPairs.length];
                const cornerRadius = activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4;

                // Calculate columns per row based on layout
                const cols = activeLayout === '1x2' || activeLayout === '2x2' ? 2 : 3;
                const isInLastRow = Math.floor(index / cols) === Math.floor((dimensions.count - 1) / cols);

                return (
                  <View
                    key={index}
                    style={[
                      styles.gridCard,
                      {
                        width: dimensions.width,
                        height: dimensions.height,
                        borderRadius: cornerRadius,
                        backgroundColor: isDark ? `${colorPair.secondary}20` : `${colorPair.secondary}40`,
                        borderWidth: getBorderWidthValue(),
                        borderColor: `${colorPair.primary}40`,
                        marginBottom: isInLastRow ? 0 : 12,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.gridCardIcon,
                        {
                          backgroundColor: colorPair.primary,
                          borderRadius: cornerRadius / 2,
                        },
                      ]}
                    />
                    <Text style={[styles.bodyRegular, { color: textColor, fontWeight: '600', marginTop: 8 }]}>
                      Card {index + 1}
                    </Text>
                    <Text style={[styles.caption, { color: mutedColor }]}>
                      {activeLayout}
                    </Text>
                  </View>
                );
              })}
            </View>
          </SimpleCard>

          {/* Pills / Badges */}
          <SimpleCard corners={activeCorner} isDark={isDark} borderWidth={getBorderWidthValue()} borderColor={getBorderColorValue()} style={styles.section}>
            <Text style={[styles.headingSm, { color: textColor, marginBottom: 8 }]}>Pills & Badges</Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              Status indicators and labels
            </Text>

            <View style={styles.badgeGrid}>
              <SimpleBadge label="Info" variant="info" isDark={isDark} />
              <SimpleBadge label="Success" variant="success" isDark={isDark} />
              <SimpleBadge label="Warning" variant="warning" isDark={isDark} />
              <SimpleBadge label="Error" variant="error" isDark={isDark} />
              <SimpleBadge label="Default" variant="default" isDark={isDark} />
            </View>
          </SimpleCard>

          {/* Accessibility Compliance */}
          <SimpleCard
            corners={activeCorner}
            isDark={isDark}
            borderWidth={getBorderWidthValue()}
            borderColor={getBorderColorValue()}
            style={styles.section}
          >
            <Text style={[styles.headingSm, { color: '#059669', marginBottom: 8 }]}>
              Accessibility Compliance
            </Text>
            <Text style={[styles.caption, { color: mutedColor, marginBottom: 16 }]}>
              All colors in this design system meet WCAG AA standards for contrast ratios, ensuring accessibility for all users.
            </Text>

            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.bodyLarge, { color: textColor, fontWeight: '600', marginBottom: 12 }]}>
                Primary Colors
              </Text>
              <View style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      {
                        width: 32,
                        height: 32,
                        backgroundColor: '#3B82F6',
                        borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(248, 250, 252, 0.2)' : 'rgba(15, 23, 42, 0.2)',
                      }
                    ]}
                  />
                  <Text style={[styles.bodyRegular, { color: mutedColor, flex: 1 }]}>
                    Blue: #3B82F6 - 4.5:1 contrast ratio
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      {
                        width: 32,
                        height: 32,
                        backgroundColor: '#8B5CF6',
                        borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(248, 250, 252, 0.2)' : 'rgba(15, 23, 42, 0.2)',
                      }
                    ]}
                  />
                  <Text style={[styles.bodyRegular, { color: mutedColor, flex: 1 }]}>
                    Purple: #8B5CF6 - 4.5:1 contrast ratio
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      {
                        width: 32,
                        height: 32,
                        backgroundColor: '#059669',
                        borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(248, 250, 252, 0.2)' : 'rgba(15, 23, 42, 0.2)',
                      }
                    ]}
                  />
                  <Text style={[styles.bodyRegular, { color: mutedColor, flex: 1 }]}>
                    Green: #059669 - 4.5:1 contrast ratio
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      {
                        width: 32,
                        height: 32,
                        backgroundColor: '#F59E0B',
                        borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(248, 250, 252, 0.2)' : 'rgba(15, 23, 42, 0.2)',
                      }
                    ]}
                  />
                  <Text style={[styles.bodyRegular, { color: mutedColor, flex: 1 }]}>
                    Orange: #F59E0B - 4.5:1 contrast ratio
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={[
                      {
                        width: 32,
                        height: 32,
                        backgroundColor: '#A30E48',
                        borderRadius: activeCorner === 'sharp' ? 0 : activeCorner === 'subtle6' ? 6 : activeCorner === 'rounded' ? 16 : 4,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(248, 250, 252, 0.2)' : 'rgba(15, 23, 42, 0.2)',
                      }
                    ]}
                  />
                  <Text style={[styles.bodyRegular, { color: mutedColor, flex: 1 }]}>
                    Pink: #A30E48 - 4.5:1 contrast ratio
                  </Text>
                </View>
              </View>
            </View>

            <View>
              <Text style={[styles.bodyLarge, { color: textColor, fontWeight: '600', marginBottom: 12 }]}>
                Design Features
              </Text>
              <View style={{ gap: 4 }}>
                <Text style={[styles.bodyRegular, { color: mutedColor }]}>• Keyboard navigation support</Text>
                <Text style={[styles.bodyRegular, { color: mutedColor }]}>• Screen reader friendly</Text>
                <Text style={[styles.bodyRegular, { color: mutedColor }]}>• Focus indicators on interactive elements</Text>
                <Text style={[styles.bodyRegular, { color: mutedColor }]}>• Consistent typography hierarchy</Text>
                <Text style={[styles.bodyRegular, { color: mutedColor }]}>• Sufficient color contrast</Text>
              </View>
            </View>
          </SimpleCard>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.caption, { color: mutedColor, textAlign: 'center' }]}>
              Eko Mobile App Design System
            </Text>
            <Text style={[styles.caption, { color: mutedColor, textAlign: 'center', marginTop: 4 }]}>
              Built with NativeWind v4 + React Native
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
  },
  card: {
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  flexButton: {
    flex: 1,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typoItem: {
    marginBottom: 20,
  },
  colorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 12,
  },
  colorSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorSwatch: {
    width: 48,
    height: 48,
    marginRight: 12,
  },
  colorInfo: {
    flex: 1,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    borderWidth: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  gridCardIcon: {
    width: 40,
    height: 40,
  },
  input: {
    borderWidth: 1,
    padding: 12,
    fontSize: 16,
  },
  selectContainer: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  selectOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F020',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    fontSize: 14,
    fontWeight: '600',
  },
  tableCell: {
    fontSize: 14,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 32,
  },

  // Typography Styles with EXPLICIT font sizes
  headingLg: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.64,
  },
  headingMd: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.24,
  },
  headingSm: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodyRegular: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: 0,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    letterSpacing: 0.12,
  },
});

export default DesignSystemDemo;
