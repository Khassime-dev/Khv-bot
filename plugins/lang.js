import { langues, setLang, t } from "../lib/i18n.js";

export default {
  name: "lang",
  category: "Langues",
  desc: "Changer la langue du bot (.lang fr / .lang en)",
  run: async ({ jid, args }) => {
    const choix = (args[0] || "").toLowerCase();
    if (!langues.includes(choix)) {
      return t(jid, "lang_usage", { liste: langues.join(", ") });
    }
    setLang(jid, choix);
    return t(jid, "lang_ok");
  },
};
