import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { initMetaPixel, trackPixelPageView } from '../utils/metaPixel';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const pathname = usePathname();

  useEffect(() => {
    // Hide the splash screen after the app is ready
    SplashScreen.hideAsync();
    
    // Add web-specific meta tags
    if (Platform.OS === 'web') {
      // Brand webfonts: Clash Display + General Sans (Fontshare), IBM Plex Mono
      // + Tiro Devanagari Hindi (Google). Playfair/Poppins fall back until these
      // load. Injected once.
      if (!document.querySelector('link[data-snackua-fonts]')) {
        const fontshare = document.createElement('link');
        fontshare.href = 'https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=general-sans@400,500,600&display=swap';
        fontshare.rel = 'stylesheet';
        fontshare.setAttribute('data-snackua-fonts', '');
        document.head.appendChild(fontshare);

        const google = document.createElement('link');
        google.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Tiro+Devanagari+Hindi&display=swap';
        google.rel = 'stylesheet';
        document.head.appendChild(google);
      }

      // Title, description, Open Graph and Twitter tags used to be injected
      // here. They now live in app/+html.tsx instead, because link crawlers
      // do not run JavaScript and never saw them — every shared snackua.com
      // link previewed as a bare URL. Injecting them again from here would
      // only overwrite the static ones in real browsers.

      initMetaPixel();
    }
  }, []);

  // A separate effect keyed on the route: expo-router swaps screens without a
  // page load, so the pixel would otherwise only ever see the landing page.
  // Declared after the effect above so the base code is installed first.
  useEffect(() => {
    trackPixelPageView();
  }, [pathname]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="our-story" />
        <Stack.Screen name="ingredients" />
        <Stack.Screen name="products" />
        <Stack.Screen name="nutrition" />
        <Stack.Screen name="why-jaggery" />
        <Stack.Screen name="how-we-make" />
        <Stack.Screen name="faqs" />
        <Stack.Screen name="contact" />
        <Stack.Screen name="policies" />
      </Stack>
    </SafeAreaProvider>
  );
}
