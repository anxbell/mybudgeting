import { Stack } from 'expo-router';
import { BudgetProvider } from '../contexts/BudgetContext';

export default function RootLayout() {
  return (
    <BudgetProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen 
          name="add-transaction" 
          options={{
            presentation: 'modal',
          }}
        />
        <Stack.Screen 
          name="transactions" 
          options={{
            presentation: 'modal',
          }}
        />
      </Stack>
    </BudgetProvider>
  );
}