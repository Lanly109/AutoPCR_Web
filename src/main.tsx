import './polyfills/structuredClone'
import './styles/phone-mode.css'
import App from './App.tsx'
import NiceModal from '@ebay/nice-modal-react';
import { Provider } from './components/ui/provider'
import ReactDOM from 'react-dom/client'
import { Toaster } from './components/ui/toaster'
import { PhoneBackdrop, PhoneModeProvider } from './components/phone/PhoneMode'

ReactDOM.createRoot(document.getElementById('root')!).render(
    // <React.StrictMode>
    <Provider>
        <PhoneModeProvider>
            <PhoneBackdrop />
            <NiceModal.Provider>
                <App />
                <Toaster />
            </NiceModal.Provider>
        </PhoneModeProvider>
    </Provider>
    // </React.StrictMode>,
)
