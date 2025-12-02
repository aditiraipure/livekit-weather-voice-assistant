// Imports React library and necessary components and styles.
import VoiceAssistant from "./components/VoiceAssistant";
import "./index.css";

// Renders the VoiceAssistant component centered on the screen. Uses Tailwind CSS classes for styling.
function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <VoiceAssistant />
    </div>
  );
}

// Exports the App component as the default export of the module.
export default App;
