import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

async function bootstrap() {
  const { worker } = await import("./mocks/browser");
  await worker.start({ onUnhandledRequest: "bypass" });

  ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
}

bootstrap();
