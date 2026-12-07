// Verrouiller le groupe : seuls les admins peuvent écrire.
import { groupSettingAction } from "../lib/group.js";

export default {
  name: "lock",
  category: "Groupe",
  desc: "Fermer le groupe (seuls les admins écrivent)",
  run: groupSettingAction("announcement", "🔒 Groupe verrouillé : seuls les admins peuvent écrire."),
};
