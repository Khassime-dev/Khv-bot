// Compteurs de messages traités (affichés par .stats).
let total = 0;

export function compterMessage() {
  total++;
}

export function statsMessages() {
  return total;
}
