export default {
  name: "calc",
  category: "Outils",
  desc: "Calculatrice (ex : .calc 12*(3+4))",
  run: async ({ args }) => {
    const expr = args.join(" ").replace(/,/g, ".").replace(/x/gi, "*").replace(/÷/g, "/");
    if (!expr) return "Usage : .calc 12*(3+4)";
    if (!/^[0-9+\-*/().%\s^]+$/.test(expr)) return "Expression invalide.";
    try {
      const val = Function(`"use strict"; return (${expr.replace(/\^/g, "**")})`)();
      if (!Number.isFinite(val)) return "Résultat invalide.";
      return `${expr} = *${val}*`;
    } catch {
      return "Expression invalide.";
    }
  },
};
