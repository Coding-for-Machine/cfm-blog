import "./style.css"
import { render } from "./lib/render"
import { App } from "./components/App"

const root = document.querySelector<HTMLDivElement>("#app")

if (!root) {
  throw new Error("Root yo‘q")
}

render(App, root)
