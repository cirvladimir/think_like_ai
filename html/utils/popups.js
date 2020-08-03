export function showFatality() {
  fatalityDiv.style.display = 'block';
  new Audio('death.mp3').play();
  window.setTimeout(() => (fatalityDiv.style.display = 'none'), 3000);
}

export function showAchievement(txt, time = 3000) {
  achievoDiv.style.display = 'block';
  achievoDiv.innerHTML = txt;
  window.setTimeout(() => (achievoDiv.style.display = 'none'), time);
}
