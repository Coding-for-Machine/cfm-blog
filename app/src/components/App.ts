export function App(): HTMLElement {
  const div = document.createElement("div")

  const h1 = document.createElement("h1")
  h1.textContent = "Mini React App"

  div.append(h1)
  return div
}
