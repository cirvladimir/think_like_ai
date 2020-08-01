export function SwitchPage(page) {
  ['welcome', 'game', 'lobby', 'loading'].forEach(
    (p) => (document.querySelector(`#${p}Div`).style.display = p == page ? 'block' : 'none')
  );
}
