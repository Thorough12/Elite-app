import { BrowserRouter } from "react-router-dom";
import Router from "./routes";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "./stores/NotificationContext";

import 'react-datepicker/dist/react-datepicker.css';
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <Router />
        <Toaster />
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;
