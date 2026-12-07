// Déverrouiller le groupe : tout le monde peut écrire.
import { groupSettingAction } from "../lib/group.js";

export default {
  name: "unlock",
  category: "Groupe",
  desc: "Rouvrir le groupe (tout le monde peut écrire)",
  run: groupSettingAction("not_announcement", "🔓 Groupe déverrouillé : tout le monde peut écrire."),
};
