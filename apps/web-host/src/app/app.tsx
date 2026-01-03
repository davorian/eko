import { ThemeProvider } from '../components/theme-provider';
import DesignSystemDemo from './design-system-demo';

export function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="eko-ui-theme">
      <DesignSystemDemo />
    </ThemeProvider>
  );
}

export default App;


