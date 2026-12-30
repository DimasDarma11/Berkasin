import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { setupFileOpenListener } from './lib/utils/tauriHelper'

const app = mount(App, {
  target: document.getElementById('app')!,
})

// Setup Tauri file open listener (desktop only)
setupFileOpenListener().catch(console.error)

export default app
