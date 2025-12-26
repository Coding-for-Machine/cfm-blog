let root: HTMLElement

export function render(component: () => HTMLElement, container: HTMLElement) {
  root = container
  root.innerHTML = ""
  root.append(component())
}
