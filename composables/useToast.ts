// Bileşenlerin store'u bilmeden bildirim göstermesi için kısa yol.
export function useToast() {
  const ui = useUiStore()
  return {
    success: (msg: string) => ui.showToast(msg, 'success'),
    error: (msg: string) => ui.showToast(msg, 'error', 4500),
    info: (msg: string) => ui.showToast(msg, 'info')
  }
}
