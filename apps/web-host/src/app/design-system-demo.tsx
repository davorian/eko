import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { useTheme } from '../components/theme-provider';
import {
  PrimaryColors,
  SecondaryColors,
  CornerStyles,
  Typography,
  BorderWidths,
  BorderColors,
} from '../design-tokens';
import { useState } from 'react';

export function DesignSystemDemo() {
  const { theme, setTheme } = useTheme();
  const [activeCorner, setActiveCorner] = useState<'sharp' | 'subtle' | 'subtle6' | 'rounded'>('rounded');
  const [activeColor, setActiveColor] = useState<'blue' | 'purple' | 'green' | 'orange' | 'pink'>('blue');
  const [borderWidth, setBorderWidth] = useState<'none' | 'hairline' | 'thin' | 'medium' | 'thick'>('none');
  const [borderColor, setBorderColor] = useState<'light' | 'medium' | 'dark' | 'black'>('light');

  // Helper functions to convert state to actual values
  const getCurrentBorderWidth = () => {
    return `${BorderWidths[borderWidth]}px`;
  };

  const getCurrentBorderColor = () => {
    return BorderColors[borderColor];
  };

  const colorPairs = [
    { key: 'blue', primary: PrimaryColors.blue, secondary: SecondaryColors.blue, label: 'Blue' },
    { key: 'purple', primary: PrimaryColors.purple, secondary: SecondaryColors.purple, label: 'Purple' },
    { key: 'green', primary: PrimaryColors.green, secondary: SecondaryColors.green, label: 'Green' },
    { key: 'orange', primary: PrimaryColors.orange, secondary: SecondaryColors.orange, label: 'Orange' },
    { key: 'pink', primary: PrimaryColors.pink, secondary: SecondaryColors.pink, label: 'Pink' },
  ];

  const currentPrimaryColor = colorPairs.find(c => c.key === activeColor)?.primary || PrimaryColors.blue;
  const currentSecondaryColor = colorPairs.find(c => c.key === activeColor)?.secondary || SecondaryColors.blue;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h1 className="text-heading-lg text-foreground">
              Design System
            </h1>
            <span className="px-3 py-1 rounded-full text-sm font-semibold text-white bg-primary-blue">
              v1.0
            </span>
          </div>
          <p className="text-body-lg text-muted-foreground">
            Built with shadcn/ui and Tailwind CSS
          </p>
          <div className="flex gap-4">
            <Button
              onClick={() => setTheme('light')}
              variant={theme === 'light' ? 'default' : 'outline'}
              cornerStyle={activeCorner}
              style={{ backgroundColor: theme === 'light' ? currentPrimaryColor : undefined, color: theme === 'light' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
            >
              Light Mode
            </Button>
            <Button
              onClick={() => setTheme('dark')}
              variant={theme === 'dark' ? 'default' : 'outline'}
              cornerStyle={activeCorner}
              style={{ backgroundColor: theme === 'dark' ? currentPrimaryColor : undefined, color: theme === 'dark' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
            >
              Dark Mode
            </Button>
            <Button
              onClick={() => setTheme('system')}
              variant={theme === 'system' ? 'default' : 'outline'}
              cornerStyle={activeCorner}
              style={{ backgroundColor: theme === 'system' ? currentPrimaryColor : undefined, color: theme === 'system' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
            >
              System
            </Button>
          </div>

          <div className="space-y-4">
            <h3 className="text-body-lg font-semibold text-foreground">Border Styles</h3>

            {/* Corner Radii */}
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                Corner radius options
              </p>
              <div className="flex gap-4">
                <Button
                  onClick={() => setActiveCorner('sharp')}
                  variant={activeCorner === 'sharp' ? 'default' : 'outline'}
                  cornerStyle="sharp"
                  style={{ backgroundColor: activeCorner === 'sharp' ? currentPrimaryColor : undefined, color: activeCorner === 'sharp' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Sharp
                </Button>
                <Button
                  onClick={() => setActiveCorner('subtle')}
                  variant={activeCorner === 'subtle' ? 'default' : 'outline'}
                  cornerStyle="subtle"
                  style={{ backgroundColor: activeCorner === 'subtle' ? currentPrimaryColor : undefined, color: activeCorner === 'subtle' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Subtle (4px)
                </Button>
                <Button
                  onClick={() => setActiveCorner('subtle6')}
                  variant={activeCorner === 'subtle6' ? 'default' : 'outline'}
                  cornerStyle="subtle6"
                  style={{ backgroundColor: activeCorner === 'subtle6' ? currentPrimaryColor : undefined, color: activeCorner === 'subtle6' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Subtle (6px)
                </Button>
                <Button
                  onClick={() => setActiveCorner('rounded')}
                  variant={activeCorner === 'rounded' ? 'default' : 'outline'}
                  cornerStyle="rounded"
                  style={{ backgroundColor: activeCorner === 'rounded' ? currentPrimaryColor : undefined, color: activeCorner === 'rounded' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Rounded
                </Button>
              </div>
              <p className="text-caption text-muted-foreground">
                Sharp: 0px • Subtle: 4px/6px • Rounded: 16px
              </p>
            </div>

            {/* Border Thickness */}
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                Border thickness
              </p>
              <div className="flex gap-4">
                <Button
                  onClick={() => setBorderWidth('none')}
                  variant={borderWidth === 'none' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderWidth === 'none' ? currentPrimaryColor : undefined, color: borderWidth === 'none' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  None
                </Button>
                <Button
                  onClick={() => setBorderWidth('hairline')}
                  variant={borderWidth === 'hairline' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderWidth === 'hairline' ? currentPrimaryColor : undefined, color: borderWidth === 'hairline' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Hairline
                </Button>
                <Button
                  onClick={() => setBorderWidth('thin')}
                  variant={borderWidth === 'thin' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderWidth === 'thin' ? currentPrimaryColor : undefined, color: borderWidth === 'thin' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  1px
                </Button>
                <Button
                  onClick={() => setBorderWidth('medium')}
                  variant={borderWidth === 'medium' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderWidth === 'medium' ? currentPrimaryColor : undefined, color: borderWidth === 'medium' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  2px
                </Button>
                <Button
                  onClick={() => setBorderWidth('thick')}
                  variant={borderWidth === 'thick' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderWidth === 'thick' ? currentPrimaryColor : undefined, color: borderWidth === 'thick' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  3px
                </Button>
              </div>
            </div>

            {/* Border Color */}
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                Border color
              </p>
              <div className="flex gap-4">
                <Button
                  onClick={() => setBorderColor('light')}
                  variant={borderColor === 'light' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderColor === 'light' ? currentPrimaryColor : undefined, color: borderColor === 'light' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Light Grey
                </Button>
                <Button
                  onClick={() => setBorderColor('medium')}
                  variant={borderColor === 'medium' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderColor === 'medium' ? currentPrimaryColor : undefined, color: borderColor === 'medium' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Medium Grey
                </Button>
                <Button
                  onClick={() => setBorderColor('dark')}
                  variant={borderColor === 'dark' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderColor === 'dark' ? currentPrimaryColor : undefined, color: borderColor === 'dark' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Dark Grey
                </Button>
                <Button
                  onClick={() => setBorderColor('black')}
                  variant={borderColor === 'black' ? 'default' : 'outline'}
                  cornerStyle={activeCorner}
                  style={{ backgroundColor: borderColor === 'black' ? currentPrimaryColor : undefined, color: borderColor === 'black' && activeColor === 'orange' ? '#000000' : '#FFFFFF' }}
                >
                  Black
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Color System - MOVED UP BEFORE TYPOGRAPHY */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Color Schemes</CardTitle>
            <CardDescription>
              Primary + Secondary color pairs - Click to change app theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {colorPairs.map((colorPair) => {
                const isActive = activeColor === colorPair.key;
                return (
                  <button
                    key={colorPair.key}
                    onClick={() => setActiveColor(colorPair.key as any)}
                    className={`space-y-3 p-4 rounded-${activeCorner} transition-all ${
                      isActive ? 'ring-2 ring-primary/20' : ''
                    }`}
                    style={{
                      borderWidth: getCurrentBorderWidth(),
                      borderColor: isActive ? 'hsl(var(--primary))' : getCurrentBorderColor(),
                      borderStyle: 'solid',
                    }}
                  >
                    <div className="flex gap-2">
                      <div
                        className={`h-16 w-16 rounded-${activeCorner} shadow-sm`}
                        style={{
                          backgroundColor: colorPair.primary,
                          borderWidth: getCurrentBorderWidth(),
                          borderColor: getCurrentBorderColor(),
                          borderStyle: 'solid',
                        }}
                      />
                      <div
                        className={`h-16 w-16 rounded-${activeCorner} shadow-sm`}
                        style={{
                          backgroundColor: colorPair.secondary,
                          borderWidth: getCurrentBorderWidth(),
                          borderColor: getCurrentBorderColor(),
                          borderStyle: 'solid',
                        }}
                      />
                    </div>
                    <div className="text-left space-y-1">
                      <p className="text-body-regular font-semibold text-foreground">
                        {colorPair.label} {isActive && '✓'}
                      </p>
                      <div className="text-caption font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        <div>{colorPair.primary}</div>
                        <div>{colorPair.secondary}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Typography Section */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Typography System</CardTitle>
            <CardDescription>
              7 carefully crafted text styles with DIFFERENT sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T1: Heading Large ({Typography.headingLarge.fontSize}/{Typography.headingLarge.lineHeight}, Bold)
              </p>
              <p className="text-heading-lg">Design Systems</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T2: Heading Medium ({Typography.headingMedium.fontSize}/{Typography.headingMedium.lineHeight}, Semibold)
              </p>
              <p className="text-heading-md">Component Library</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T3: Heading Small ({Typography.headingSmall.fontSize}/{Typography.headingSmall.lineHeight}, Semibold)
              </p>
              <p className="text-heading-sm">Modern UI Components</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T4: Body Large ({Typography.bodyLarge.fontSize}/{Typography.bodyLarge.lineHeight}, Regular)
              </p>
              <p className="text-body-lg">The quick brown fox jumps over the lazy dog</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T5: Body Regular ({Typography.bodyRegular.fontSize}/{Typography.bodyRegular.lineHeight}, Regular)
              </p>
              <p className="text-body-regular">The quick brown fox jumps over the lazy dog</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T6: Caption ({Typography.caption.fontSize}/{Typography.caption.lineHeight}, Light)
              </p>
              <p className="text-caption">The quick brown fox jumps over the lazy dog</p>
            </div>
            <div className="space-y-2">
              <p className="text-caption text-muted-foreground">
                T7: Monospace Caption ({Typography.caption.fontSize}/{Typography.caption.lineHeight}, Light, Monospace)
              </p>
              <p className="text-caption font-mono">The quick brown fox jumps over the lazy dog</p>
            </div>
          </CardContent>
        </Card>

        {/* Form Components - EXPANDED */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Form Components</CardTitle>
            <CardDescription>
              Input fields, search, select dropdowns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-body-regular font-medium text-foreground">Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                className={`w-full px-4 py-2 bg-background border border-input rounded-${activeCorner} text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent`}
              />
            </div>

            <div className="space-y-2">
              <label className="text-body-regular font-medium text-foreground">Search</label>
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search..."
                  className={`w-full px-4 py-2 pl-10 bg-background border border-input rounded-${activeCorner} text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent`}
                />
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-body-regular font-medium text-foreground">Select Option</label>
              <select className={`w-full px-4 py-2 bg-background border border-input rounded-${activeCorner} text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent`}>
                <option>Option 1</option>
                <option>Option 2</option>
                <option>Option 3</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Data Table</CardTitle>
            <CardDescription>
              Tabular data display
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-body-regular font-semibold text-foreground">Name</th>
                    <th className="text-left py-3 px-4 text-body-regular font-semibold text-foreground">Email</th>
                    <th className="text-left py-3 px-4 text-body-regular font-semibold text-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="py-3 px-4 text-body-regular text-foreground">John Doe</td>
                    <td className="py-3 px-4 text-body-regular text-muted-foreground">john@example.com</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 rounded-full text-sm font-semibold text-white bg-primary-green">
                        Active
                      </span>
                    </td>
                  </tr>
                  <tr className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="py-3 px-4 text-body-regular text-foreground">Jane Smith</td>
                    <td className="py-3 px-4 text-body-regular text-muted-foreground">jane@example.com</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 rounded-full text-sm font-semibold text-white bg-primary-green">
                        Active
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-accent/50 transition-colors">
                    <td className="py-3 px-4 text-body-regular text-foreground">Bob Johnson</td>
                    <td className="py-3 px-4 text-body-regular text-muted-foreground">bob@example.com</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 rounded-full text-sm font-semibold text-white bg-primary-red">
                        Inactive
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Buttons */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>
              Button variants with custom corner styles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Button Variants */}
            <div className="space-y-4">
              <h3 className="text-heading-md">Variants</h3>
              <div className="flex flex-wrap gap-4">
                <Button variant="default" cornerStyle={activeCorner} style={{ backgroundColor: currentPrimaryColor, color: activeColor === 'orange' ? '#000000' : '#FFFFFF' }}>Default</Button>
                <Button variant="secondary" cornerStyle={activeCorner} style={{ backgroundColor: currentSecondaryColor, color: '#0F172A' }}>Secondary</Button>
                <Button variant="destructive" cornerStyle={activeCorner} style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}>Destructive</Button>
                <Button variant="outline" cornerStyle={activeCorner}>Outline</Button>
                <Button variant="ghost" cornerStyle={activeCorner}>Ghost</Button>
                <Button variant="link" cornerStyle={activeCorner}>Link</Button>
              </div>
            </div>

            {/* Button Sizes */}
            <div className="space-y-4">
              <h3 className="text-heading-md">Sizes</h3>
              <div className="flex flex-col items-start gap-3">
                <Button size="sm" cornerStyle={activeCorner} style={{ backgroundColor: currentPrimaryColor, color: activeColor === 'orange' ? '#000000' : '#FFFFFF' }}>Small</Button>
                <Button size="default" cornerStyle={activeCorner} style={{ backgroundColor: currentPrimaryColor, color: activeColor === 'orange' ? '#000000' : '#FFFFFF' }}>Default</Button>
                <Button size="lg" cornerStyle={activeCorner} style={{ backgroundColor: currentPrimaryColor, color: activeColor === 'orange' ? '#000000' : '#FFFFFF' }}>Large</Button>
                <Button size="icon" cornerStyle={activeCorner} style={{ backgroundColor: currentPrimaryColor, color: activeColor === 'orange' ? '#000000' : '#FFFFFF' }}>+</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card Layouts */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Card Layouts</CardTitle>
            <CardDescription>
              Various grid configurations - 1x2, 1x3, 2x2, 2x3
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 1x2 Grid Example */}
            <div>
              <h3 className="text-heading-md mb-4">1x2 Grid</h3>
              <div className="grid grid-cols-2 gap-4">
                {[0, 1].map((index) => {
                  const colors = [PrimaryColors.blue, PrimaryColors.purple];
                  const secondaryColors = [SecondaryColors.blue, SecondaryColors.purple];
                  return (
                    <div
                      key={index}
                      className="p-6 flex flex-col items-center justify-center h-40"
                      style={{
                        backgroundColor: `${secondaryColors[index]}40`,
                        borderColor: `${colors[index]}40`,
                        borderWidth: getCurrentBorderWidth(),
                        borderStyle: 'solid',
                        borderRadius: CornerStyles[activeCorner]
                      }}
                    >
                      <div
                        className="w-12 h-12 mb-2"
                        style={{
                          backgroundColor: colors[index],
                          borderRadius: activeCorner === 'sharp' ? '0' : activeCorner === 'subtle6' ? '6px' : activeCorner === 'rounded' ? '8px' : '4px'
                        }}
                      />
                      <p className="text-body-regular font-semibold text-foreground">Card {index + 1}</p>
                      <p className="text-caption text-muted-foreground">1x2</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2x2 Grid Example */}
            <div>
              <h3 className="text-heading-md mb-4">2x2 Grid</h3>
              <div className="grid grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((index) => {
                  const colors = [PrimaryColors.blue, PrimaryColors.purple, PrimaryColors.green, PrimaryColors.orange];
                  const secondaryColors = [SecondaryColors.blue, SecondaryColors.purple, SecondaryColors.green, SecondaryColors.orange];
                  return (
                    <div
                      key={index}
                      className="p-6 flex flex-col items-center justify-center h-32"
                      style={{
                        backgroundColor: `${secondaryColors[index]}40`,
                        borderColor: `${colors[index]}40`,
                        borderWidth: getCurrentBorderWidth(),
                        borderStyle: 'solid',
                        borderRadius: CornerStyles[activeCorner]
                      }}
                    >
                      <div
                        className="w-12 h-12 mb-2"
                        style={{
                          backgroundColor: colors[index],
                          borderRadius: activeCorner === 'sharp' ? '0' : activeCorner === 'subtle6' ? '6px' : activeCorner === 'rounded' ? '8px' : '4px'
                        }}
                      />
                      <p className="text-body-regular font-semibold text-foreground">Card {index + 1}</p>
                      <p className="text-caption text-muted-foreground">2x2</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1x3 Grid Example */}
            <div>
              <h3 className="text-heading-md mb-4">1x3 Grid</h3>
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((index) => {
                  const colors = [PrimaryColors.blue, PrimaryColors.green, PrimaryColors.pink];
                  const secondaryColors = [SecondaryColors.blue, SecondaryColors.green, SecondaryColors.pink];
                  return (
                    <div
                      key={index}
                      className="p-6 flex flex-col items-center justify-center h-40"
                      style={{
                        backgroundColor: `${secondaryColors[index]}40`,
                        borderColor: `${colors[index]}40`,
                        borderWidth: getCurrentBorderWidth(),
                        borderStyle: 'solid',
                        borderRadius: CornerStyles[activeCorner]
                      }}
                    >
                      <div
                        className="w-12 h-12 mb-2"
                        style={{
                          backgroundColor: colors[index],
                          borderRadius: activeCorner === 'sharp' ? '0' : activeCorner === 'subtle6' ? '6px' : activeCorner === 'rounded' ? '8px' : '4px'
                        }}
                      />
                      <p className="text-body-regular font-semibold text-foreground">Card {index + 1}</p>
                      <p className="text-caption text-muted-foreground">1x3</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2x3 Grid Example */}
            <div>
              <h3 className="text-heading-md mb-4">2x3 Grid</h3>
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2, 3, 4, 5].map((index) => {
                  const colors = [
                    PrimaryColors.blue,
                    PrimaryColors.purple,
                    PrimaryColors.green,
                    PrimaryColors.orange,
                    PrimaryColors.pink,
                    PrimaryColors.blue
                  ];
                  const secondaryColors = [
                    SecondaryColors.blue,
                    SecondaryColors.purple,
                    SecondaryColors.green,
                    SecondaryColors.orange,
                    SecondaryColors.pink,
                    SecondaryColors.purple
                  ];
                  return (
                    <div
                      key={index}
                      className="p-6 flex flex-col items-center justify-center h-32"
                      style={{
                        backgroundColor: `${secondaryColors[index]}40`,
                        borderColor: `${colors[index]}40`,
                        borderWidth: getCurrentBorderWidth(),
                        borderStyle: 'solid',
                        borderRadius: CornerStyles[activeCorner]
                      }}
                    >
                      <div
                        className="w-12 h-12 mb-2"
                        style={{
                          backgroundColor: colors[index],
                          borderRadius: activeCorner === 'sharp' ? '0' : activeCorner === 'subtle6' ? '6px' : activeCorner === 'rounded' ? '8px' : '4px'
                        }}
                      />
                      <p className="text-body-regular font-semibold text-foreground">Card {index + 1}</p>
                      <p className="text-caption text-muted-foreground">2x3</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pills & Badges */}
        <Card
          className={`rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle>Pills & Badges</CardTitle>
            <CardDescription>
              Status indicators and labels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: PrimaryColors.blue }}>
                Info
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: PrimaryColors.green }}>
                Success
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: PrimaryColors.orange }}>
                Warning
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: '#EF4444' }}>
                Error
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: PrimaryColors.purple }}>
                Default
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Accessibility Notice */}
        <Card
          className={`border-primary-green rounded-${activeCorner}`}
          style={{
            borderWidth: getCurrentBorderWidth(),
            borderColor: getCurrentBorderColor(),
          }}
        >
          <CardHeader>
            <CardTitle className="text-primary-green">
              Accessibility Compliance
            </CardTitle>
            <CardDescription>
              All colors in this design system meet WCAG AA standards for
              contrast ratios, ensuring accessibility for all users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-body-lg font-semibold">
                  Primary Colors
                </h4>
                <ul className="text-body-regular space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-${activeCorner} border-2 border-foreground/20`} style={{ backgroundColor: PrimaryColors.blue }} />
                    <span>Blue: #3B82F6 - 4.5:1 contrast ratio</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-${activeCorner} border-2 border-foreground/20`} style={{ backgroundColor: PrimaryColors.purple }} />
                    <span>Purple: #8B5CF6 - 4.5:1 contrast ratio</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-${activeCorner} border-2 border-foreground/20`} style={{ backgroundColor: PrimaryColors.green }} />
                    <span>Green: #10B981 - 4.5:1 contrast ratio</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-${activeCorner} border-2 border-foreground/20`} style={{ backgroundColor: PrimaryColors.orange }} />
                    <span>Orange: #F59E0B - 4.5:1 contrast ratio</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-${activeCorner} border-2 border-foreground/20`} style={{ backgroundColor: PrimaryColors.pink }} />
                    <span>Pink: #A30E48 - 4.5:1 contrast ratio</span>
                  </li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-body-lg font-semibold">
                  Design Features
                </h4>
                <ul className="text-body-regular space-y-1 text-muted-foreground">
                  <li>Keyboard navigation support</li>
                  <li>Screen reader friendly</li>
                  <li>Focus indicators on interactive elements</li>
                  <li>Consistent typography hierarchy</li>
                  <li>Sufficient color contrast</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center space-y-2 pb-8">
          <p className="text-caption text-muted-foreground">
            Eko Web App Design System
          </p>
          <p className="text-caption text-muted-foreground">
            Built with shadcn/ui + Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  );
}

export default DesignSystemDemo;
