/** Feature route — only `@komerce/telemetry/client` (bind happens in entry.client). */
import { captureError, log } from "@komerce/telemetry/client";

export function Home() {
  return (
    <main>
      <h1>Home</h1>
      <button
        type="button"
        onClick={() => {
          log("info", "demo.button", { route: "home" });
          captureError(new Error("demo: home button"));
        }}
      >
        Report demo error
      </button>
    </main>
  );
}
