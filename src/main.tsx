// จุดเริ่มของแอป (จาก template ของ Vite)
// CP2: สร้าง const queryClient = new QueryClient() นอก component
//      แล้วครอบ <App /> ด้วย <QueryClientProvider client={queryClient}>
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";


const queryClient = new QueryClient();

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  );
}
