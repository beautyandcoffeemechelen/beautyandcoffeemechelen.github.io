/* ============================================================
   BEAUTY & COFFEE — French translations (FR)
   Loaded after i18n.js and data.js, before app.js.
   All French text lives in this one file. It is attached to the
   existing NL/EN data as an extra ".fr" value, so data.js and
   i18n.js keep working exactly as before.
   Register: formal "vous". To switch to informal "tu", edit the
   strings below.
   ============================================================ */
(function(){
  "use strict";
  const FR = {
 "i18n": {
  "welcome_eyebrow": "Bienvenue",
  "welcome_title": "Where Beauty Meets Coffee",
  "welcome_lede": "Vous hésitez sur le soin qui vous convient ? Répondez à quelques questions et découvrez votre soin sur mesure, avec une boisson assortie.",
  "start_button": "Découvrir mon match",
  "change_profile_link": "Ce n'est pas vous ? Modifier votre profil",
  "step_profile_eyebrow": "Étape 1 · Profil",
  "step_profile_title": "Pour qui est ce match ?",
  "step_age_eyebrow": "Étape 2 · Âge",
  "step_age_title": "Quel est votre âge ?",
  "step_sun_eyebrow": "Étape 3 · Contrôle solaire",
  "step_sun_title": "Partez-vous en vacances au soleil dans les 14 jours, ou avez-vous été exposé(e) à un soleil intense ces 14 derniers jours ?",
  "step_sun_hint": "Cela permet de garder l'épilation et les peelings profonds sans danger pour votre peau.",
  "sun_yes": "Oui, exposition au soleil",
  "sun_no": "Aucun soleil prévu",
  "sun_filtered_notice": "Nous écartons l'épilation et les peelings profonds et choisissons à la place des soins doux et hydratants.",
  "step_health_eyebrow": "Étape 4 · À savoir",
  "step_health_title": "Autre chose à nous signaler ?",
  "step_health_hint": "Entièrement facultatif — cela nous aide à choisir un match sûr pour vous.",
  "health_phlebitis": "Phlébite (inflammation des veines)",
  "health_contactLenses": "Je porte des lentilles de contact",
  "health_menstruation": "J'ai mes règles",
  "health_pregnant": "Je suis enceinte",
  "health_musclePain": "Douleurs musculaires / beaucoup de stress",
  "health_roaccutane": "Je prends du Roaccutane (ou j'ai arrêté il y a moins de 2 mois)",
  "roaccutane_filtered_notice": "Nous laissons de côté l'épilation à la cire : ce n'est pas conseillé pendant et jusqu'à 2 mois après le Roaccutane. Vous souhaitez tout de même une épilation ? Parlez-en d'abord avec Sandra.",
  "diet_title": "Faites-vous régulièrement du sport et/ou suivez-vous un régime ? (Vous pouvez cocher les deux)",
  "diet_opt_sport": "Je fais du sport régulièrement",
  "diet_opt_diet": "Je suis un régime",
  "diet_opt_none": "Ni l'un ni l'autre",
  "diet_yes": "Oui",
  "diet_no": "Non",
  "lens_warning_note": "Vous portez des lentilles ? Apportez des lunettes : les lentilles doivent être retirées pendant et après le soin.",
  "step1_eyebrow": "Étape 5 · Humeur",
  "step1_title": "Quelle est votre humeur du jour ?",
  "complaint_label": "Quelque chose que vous souhaitez partager sur ce qui vous gêne ou sur ce que vous aimeriez travailler ? (facultatif)",
  "complaint_placeholder": "Ex. : mon dos est complètement bloqué, ou j'ai vraiment besoin de me détendre…",
  "step2_eyebrow": "Étape 6 · Catégorie de boisson",
  "step2_title": "Choisissez votre boisson",
  "step_temp_eyebrow": "Étape 7 · Chaud ou glacé",
  "step_temp_title": "Chaud ou glacé ?",
  "temperature_tea_hint": "Le thé est toujours servi chaud. Envie de fraîcheur ? Choisissez un Iced Matcha Latte ou un café : Iced Coffee ou Iced Latte.",
  "step3_eyebrow": "Étape 8 · Caféine",
  "step3_title": "Avec ou sans coup de fouet ?",
  "step4_eyebrow": "Étape 9 · Personnalisation",
  "step4_title": "Faites-en votre boisson",
  "step4_hint": "Facultatif — choisissez-en autant que vous voulez.",
  "step_kidsdrink_eyebrow": "Étape 2 · Boisson",
  "step_kidsdrink_title": "Quelle boisson pour l'accompagner ?",
  "step_context_eyebrow": "Presque terminé",
  "step_context_title": "Où êtes-vous en ce moment ?",
  "context_salon": "Je suis au salon en ce moment",
  "context_salon_sub": "Prenez tout de suite une photo avec le cadre Beauty & Coffee.",
  "context_home": "Je le fais depuis chez moi",
  "context_home_sub": "Enregistrez votre match pour votre prochain rendez-vous ou partagez-le dès maintenant.",
  "step5_eyebrow": "Partagez votre moment",
  "step5_title": "Ajoutez une photo à votre moment partagé",
  "step5_hint": "Facultatif — ajoutez une photo de vous et de votre moment Beauty & Coffee. Tout reste sur votre appareil.",
  "milk_title": "Lait",
  "milk_tea_hint": "Ne concerne que le matcha : choisissez un lait et nous vous servirons un Matcha Latte.",
  "extras_title": "Édulcorants et extras",
  "back_button": "Retour",
  "continue_button": "Suivant",
  "camera_button": "📷 Ouvrir l'appareil photo",
  "upload_button": "📁 Importer une photo",
  "snap_button": "📸 Prendre la photo",
  "cancel_button": "Annuler",
  "retake_button": "🔄 Choisir une autre photo",
  "generate_button": "Générer mon match",
  "finish_photo_button": "Terminé",
  "add_photo_button": "📸 Ajouter une photo à votre moment",
  "filter_title": "Filtre",
  "skip_photo_button": "Passer cette étape",
  "photo_placeholder": "Aucune photo sélectionnée",
  "camera_starting": "Démarrage de l'appareil photo…",
  "camera_lens": "Caméra {n} sur {t}",
  "camera_denied_text": "Appareil photo indisponible. Choisissez une photo ci-dessous.",
  "upload_instead_button": "Ou importez plutôt une photo",
  "rotate_button": "Pivoter",
  "edit_photo_button": "Recadrer",
  "editor_hint": "Faites glisser pour repositionner, utilisez le curseur pour zoomer.",
  "editor_confirm_button": "Utiliser cette photo",
  "editor_cancel_button": "Annuler",
  "home_no_photo_text": "Pas de photo nécessaire — nous enregistrons votre match pour votre prochaine visite au salon.",
  "brewing_text": "Votre match personnel est en préparation…",
  "result_title": "Votre match Beauty & Coffee",
  "result_saved_title": "Votre match, gardé pour plus tard",
  "share_button": "Partager votre match",
  "download_button": "Télécharger l'image",
  "menu_cta": "Voir la carte et les tarifs",
  "home_actions_row": "✨ Offres",
  "home_more_row": "➕ Plus",
  "home_row_facts": "💡 Le saviez-vous ?",
  "home_row_reviews": "⭐ Avis",
  "home_row_blog": "☕ À lire & blog",
  "home_row_news": "💌 Newsletter",
  "home_row_info": "Bon à savoir",
  "home_row_bday": "Réduction anniversaire",
  "bd_intro": "C'est votre anniversaire ? Profitez de 15 % de réduction pendant 4 semaines sur un soin ou un produit de votre choix. Inscrivez-vous et je vous envoie un code personnel le jour J.",
  "bd_name": "Prénom et nom",
  "bd_email": "Adresse e-mail",
  "bd_day": "Jour",
  "bd_month": "Mois",
  "bd_consent": "J'accepte que Beauty & Coffee conserve mon nom, mon adresse e-mail et ma date d'anniversaire (jour et mois uniquement, sans l'année) pour m'envoyer chaque année un code de réduction. Je peux la faire supprimer à tout moment par e-mail.",
  "bd_submit": "S'inscrire (ouvre votre e-mail)",
  "bd_note": "Votre application e-mail s'ouvre avec un message prêt à envoyer : vous l'envoyez vous-même. Vous recevrez une confirmation.",
  "bd_terms_title": "Conditions",
  "bd_terms1": "15 % de réduction sur un soin ou un produit de votre choix, lors d'un seul rendez-vous ou achat.",
  "bd_terms2": "Votre code est valable 4 semaines à partir de votre anniversaire (la date de fin figure dans votre e-mail) et utilisable une seule fois.",
  "bd_terms3": "Le code est personnel et non transmissible. Les initiales du code doivent correspondre à votre nom.",
  "bd_terms4": "Non cumulable avec d'autres offres, réductions ou bons : vous choisissez la plus avantageuse. Non valable pour l'achat de bons cadeaux.",
  "bd_terms5": "Non échangeable contre de l'argent. Un code expiré ou utilisé n'est ni prolongé ni remplacé.",
  "bd_terms6": "Inscrivez-vous avant votre anniversaire, depuis l'adresse e-mail indiquée. Si votre anniversaire est déjà passé cette année, vous recevrez votre premier code l'an prochain.",
  "bd_terms7": "Plus d'e-mails ? Répondez à un e-mail d'anniversaire avec STOP en première ligne et j'effacerai vos données.",
  "home_g_offer": "Offre",
  "home_g_practical": "Pratique",
  "pricelist_button": "Voir les tarifs",
  "search_button": "🔍 Rechercher dans l’appli",
  "pricelist_title": "Tarifs",
  "pricelist_intro": "Tarifs jusqu'au 31/12/2026 inclus. Prix finaux, exonérés de TVA. Soins uniquement sur rendez-vous. De nouveaux tarifs s'appliquent à partir du 1/01/2027.",
  "pricelist_search": "Rechercher un soin…",
  "pricelist_empty": "Aucun résultat. Essayez un autre mot.",
  "pricelist_contact_title": "Prendre rendez-vous ?",
  "pricelist_wa_button": "💬 Envoyer un WhatsApp",
  "pricelist_mail_button": "📩 Envoyer un e-mail",
  "pricelist_wa_text": "Bonjour Sandra ! Je voudrais prendre rendez-vous. Mes jour et heure préférés sont :",
  "pricelist_mail_subject": "Rendez-vous Beauty & Coffee",
  "pricelist_mail_body": "Bonjour Sandra,\n\nJe voudrais prendre rendez-vous pour :\n\nMes jour et heure préférés :\n\nCordialement,",
  "pricelist_website_link": "Toutes les infos sur le site web",
  "another_match_button": "🔄 Autre match",
  "fav_add": "♡ Ajouter aux favoris",
  "fav_saved": "♥ Favori",
  "fav_added_toast": "Ajouté à vos favoris.",
  "fav_removed_toast": "Retiré de vos favoris.",
  "fav_title": "♥ Mes favoris",
  "fav_book": "Réserver via WhatsApp",
  "fav_remove": "Retirer",
  "fav_book_text": "Bonjour Sandra ! Je voudrais réserver un rendez-vous pour ✨ {treatment} avec ☕ {drink}. Mes jour et heure préférés sont :",
  "slots_title": "📅 Quand cela vous convient-il ? (dans votre message)",
  "slots_hint": "Vous pouvez choisir plusieurs moments. Je travaille uniquement le week-end, et de temps en temps en soirée ou un jour férié. Je confirme moi-même votre rendez-vous. Vous voulez voir tout de suite quand je suis libre ? Réservez en ligne.",
  "stamp_pin_prompt": "Réservé à Beauty & Coffee : entrez le code du salon.",
  "stamp_pin_wrong": "Code incorrect. Demandez à Sandra d'ajouter un tampon.",
  "stamp_backup_tip": "Astuce : faites une capture d’écran de votre carte comme sauvegarde, et ouvrez toujours l’app de la même façon (même téléphone et navigateur). Sur iPhone, ajoutez l’app à l’écran d’accueil : sinon Safari peut effacer vos tampons si vous n’ouvrez pas l’app pendant une semaine.",
  "stamp_scan_title": "Scannez le code du tampon",
  "stamp_scan_hint": "Dirigez votre caméra vers le code QR sur le téléphone de Sandra.",
  "stamp_manual_label": "Le scan ne fonctionne pas ? Tapez les 6 chiffres sous le code QR :",
  "stamp_manual_button": "Confirmer",
  "stamp_invalid": "Ce code est invalide ou expiré. Utilisez le code affiché en ce moment.",
  "stamp_added_toast": "☕ Tampon ajouté — merci pour votre visite !",
  "stamp_already_today": "Vous avez déjà reçu un tampon aujourd'hui. À la prochaine !",
  "stamp_camera_error": "Caméra indisponible. Autorisez l'accès à la caméra (dans les réglages de votre navigateur) et réessayez.",
  "stamp_unsupported": "Ce navigateur ne peut pas vérifier le code du tampon. Essayez une version récente de Chrome ou Safari.",
  "stamp_close": "Fermer",
  "adv_title": "Calendrier de l'Avent",
  "adv_tagline": "🎁 Décembre, c’est le mois des cadeaux chez Beauty &amp; Coffee : une surprise chaque jour — réductions, extras offerts et petits cadeaux.",
  "adv_intro": "Du 1er au 25 décembre, une porte s'ouvre chaque jour — mais uniquement ce jour-là. Un jour manqué reste fermé. Derrière chaque porte : un petit cadeau, un extra offert avec votre soin ou un bon de réduction. Montrez-le au salon : Sandra scanne le code QR (valable une fois). Dans la limite des stocks disponibles.",
  "adv_card_teaser": "Dès le 1er décembre : chaque jour une porte avec un petit cadeau, un extra offert ou un bon de réduction. Ouvrez-la le jour même — jour manqué, cadeau envolé !",
  "adv_card_peek_btn": "Voir le calendrier",
  "adv_card_today": "La porte {n} vous attend aujourd'hui !",
  "adv_card_done": "La porte {n} est ouverte ✓ — une nouvelle demain.",
  "adv_card_open_btn": "🎄 Ouvrir le calendrier de l'Avent",
  "adv_mine_title": "Mes cadeaux de l'Avent",
  "adv_card_after": "Vous avez ouvert {n} porte(s). N'oubliez pas d'échanger vos cadeaux au salon !",
  "adv_card_mine_btn": "🎁 Voir mes cadeaux",
  "adv_test_banner": "Mode test : l'application fait comme si nous étions le {d}. Rien n'est enregistré.",
  "adv_test_code": "Bon de test — ne fonctionne que sur un téléphone du salon en aperçu.",
  "adv_test_salon": "Aperçu : seuls les bons de test (T…) sont acceptés et rien n'est enregistré.",
  "adv_note_teaser": "Les portes s'ouvrent dès le 1er décembre. Revenez chaque jour !",
  "adv_note_over": "Le calendrier de l'Avent est terminé. Vos cadeaux ouverts sont ci-dessous.",
  "adv_state_missed": "manqué",
  "adv_state_today": "aujourd'hui !",
  "adv_door_label": "Porte {n}",
  "adv_legend": "🟫 encore fermée · ✨ aujourd'hui · 🎁 ouverte · ✕ manquée",
  "adv_missed_toast": "Ce jour est passé — une porte manquée reste fermée.",
  "adv_future_toast": "Encore un peu de patience ! Cette porte s'ouvre le {n} décembre.",
  "adv_side_gift": "CADEAU DE L'AVENT",
  "adv_side_discount": "BON CADEAU",
  "adv_valid_until": "VALABLE JUSQU'AU :",
  "adv_code_nr": "CODE N° :",
  "adv_book_by": "Réservez votre rendez-vous au plus tard le {d}",
  "adv_show_hint": "Montrez ce bon au salon. Sandra scanne le code QR — il ne fonctionne qu'une fois.",
  "adv_rules_title": "Conditions",
  "adv_rules_gift": "<ul><li><b>Réservez votre rendez-vous au plus tard le {book}</b> (3 semaines après l'ouverture) en mentionnant ce code.</li><li>Le rendez-vous a lieu au plus tard le {until} (6 semaines).</li><li>Uniquement avec {cond}.</li><li><b>Si vous déplacez ou annulez votre rendez-vous, le cadeau expire.</b></li><li>Dans la limite des stocks ; scannable une seule fois ; non échangeable contre de l'argent.</li></ul>",
  "adv_rules_discount": "<ul><li><b>Réservez votre {treat} au plus tard le {book}</b> (3 semaines après l'ouverture) en mentionnant ce code.</li><li>Le rendez-vous a lieu au plus tard le {until} (6 semaines).</li><li>Uniquement sur un {treat} d'au moins {dmin} €.</li><li><b>Si vous déplacez ou annulez votre rendez-vous, la réduction expire.</b></li><li>Non cumulable avec d'autres actions, réductions ou promotions.</li><li>Non échangeable contre de l'argent ; scannable une seule fois ; pas de remplacement en cas de perte.</li></ul>",
  "salon_mode_advent": "🎄 Avent",
  "salon_mode_hint_advent": "Scannez le bon de l'Avent de la cliente. Chaque bon ne fonctionne qu'une fois — ce téléphone retient tout ce que vous scannez.",
  "salon_adv_scan_btn": "Scanner un bon de l'Avent",
  "salon_adv_total": "{n} bon(s) scanné(s) sur ce téléphone.",
  "salon_adv_stats_title": "Aperçu par porte",
  "salon_adv_reset_btn": "Remettre le compteur à zéro",
  "salon_adv_reset_confirm": "Effacer tous les bons de l'Avent scannés ? Chaque bon pourra alors être scanné à nouveau. À faire uniquement après les tests.",
  "salon_adv_reset_done": "Le compteur est remis à zéro.",
  "adv_scan_title": "Scanner un bon de l'Avent",
  "adv_scan_hint": "Pointez la caméra vers le code QR sur le téléphone de la cliente.",
  "adv_manual_label": "Le scan ne fonctionne pas ? Tapez le code sous le code QR :",
  "adv_res_ok_gift": "Valable ! Remettez ce cadeau :",
  "adv_res_ok_discount": "Valable ! Vous pouvez accorder cette réduction :",
  "adv_res_count": "N° {x} remis pour cette porte.",
  "adv_res_count_of": "{x} sur {y} remis pour cette porte.",
  "adv_res_bookby": "Le rendez-vous devait être réservé au plus tard le {d}.",
  "adv_res_discount_note": "Uniquement sur un {treat} d'au moins {dmin} € ; non cumulable.",
  "adv_rules_shop": "<ul><li><b>Valable dans le coin boutique du salon, pour tout paiement jusqu'au {until}.</b> Montrez ce code au salon.</li><li>Uniquement sur les produits du coin boutique ; non cumulable avec d'autres réductions.</li><li>Passé cette date, la réduction expire.</li></ul>",
  "adv_dates_shop": "🛍️ <b>Valable pour tout paiement jusqu'au {until}</b> · uniquement sur le coin boutique du salon",
  "adv_res_shop_note": "Uniquement sur le coin boutique du salon, pour tout paiement jusqu'au {until} ; non cumulable.",
  "adv_res_invalid": "Ce n'est pas un bon de l'Avent valable.",
  "adv_res_didyoumean": "Vouliez-vous dire :",
  "adv_res_test": "C'est un bon de test (T…). Il n'est pas valable.",
  "adv_res_real_in_test": "Vrai bon scanné en aperçu — non enregistré. Ouvrez #salon sans le lien d'aperçu.",
  "adv_res_used": "Déjà utilisé ! Ce bon a été scanné le {d}.",
  "adv_res_future": "La porte {n} n'est pas encore ouverte aujourd'hui. La date du téléphone de la cliente est-elle correcte ?",
  "adv_res_expired": "Expiré — ce bon était valable jusqu'au {d}.",
  "adv_res_soldout": "Épuisé ! Le maximum de {y} pour cette porte est atteint.",
  "adv_res_storage": "Impossible d'enregistrer sur ce téléphone (stockage plein ou fenêtre privée). Non remis.",
  "adv_res_next": "Scanner le suivant",
  "season_next_fact": "Une autre anecdote",
  "season_did_you_know": "Le saviez-vous ?",
  "salon_key_paste": "Sandra : collez ici votre clé du salon (ou le lien complet) :",
  "adv_cond_default": "un soin d'au moins {gmin} €",
  "salon_key_bad": "Cette clé du salon n'est pas valable. Rien n'a été modifié.",
  "salon_key_ok": "🔑 Clé du salon installée : ce téléphone est maintenant votre téléphone du salon.",
  "salon_nokey_text": "Ce téléphone ne contient pas la clé du salon. Seul le téléphone de Sandra peut créer des codes. Sandra : ouvrez une fois votre lien personnel (voir votre PDF secret).",
  "salon_nokey_title": "Pas un téléphone du salon",
  "stamp_qr_only": "🔒 Pour votre sécurité, un tampon ne fonctionne qu'en scannant le code QR.",
  "adv_allergy_ask": "Allergique ou sensible ? Demandez la liste complète des ingrédients au salon.",
  "adv_info_good": "Que contient-il et à quoi sert-il ?",
  "adv_res_booked_hint": "Scannez à nouveau le bon le jour du rendez-vous pour l'échanger. Déplacé ou annulé ? Touchez-le dans la liste « Réservé » et choisissez « Expire ».",
  "adv_res_booked_ok": "Réservé pour le rendez-vous du {d}.",
  "adv_res_voided": "Expiré. Ce bon ne peut plus être utilisé.",
  "adv_void_confirm": "Rendez-vous déplacé ou annulé ? Ce bon expire alors définitivement.",
  "adv_appt_too_late": "Trop tard : le rendez-vous doit avoir lieu au plus tard le {d}.",
  "adv_appt_need": "Choisissez d'abord la date du rendez-vous.",
  "adv_btn_book": "Rendez-vous réservé → réserver",
  "adv_btn_redeem_now": "Échanger maintenant (rendez-vous aujourd'hui)",
  "adv_appt_date": "Date du rendez-vous réservé :",
  "adv_res_rule_homemade": "Fait maison : rendez-vous au plus tard le {until}.",
  "adv_res_rule_book": "Réserver au plus tard le {book}, rendez-vous au plus tard le {until}.",
  "adv_res_valid_choose": "Bon valable ! Que voulez-vous faire ?",
  "adv_btn_void": "Expire : déplacé/annulé",
  "adv_btn_redeem": "Échanger maintenant",
  "adv_res_booked_for": "Rendez-vous le {d}",
  "adv_res_booked": "Réservé — ce bon est lié à un rendez-vous réservé.",
  "adv_res_void": "Expiré le {d} (rendez-vous déplacé ou annulé).",
  "adv_res_late": "Trop tard : il fallait réserver au plus tard le {d}.",
  "salon_adv_total2": "{u} échangé(s) · {b} réservé(s) sur ce téléphone.",
  "salon_adv_booked_title": "Réservé (touchez pour échanger ou annuler)",
  "adv_copied": "Code copié — collez-le dans votre message.",
  "adv_copy_code": "Copier le code",
  "adv_book_wa_text": "Bonjour Sandra, je voudrais réserver un rendez-vous avec mon bon de l'Avent : {gift} (code {code}). Réservation possible jusqu'au {book}.",
  "adv_book_wa": "Réserver via WhatsApp",
  "adv_ingredients_card": "Vous recevez aussi une carte avec les ingrédients.",
  "adv_info_used": "Quel produit j'utilise ?",
  "adv_rule_max": "<b>{max} cadeau par cliente</b> pour tout le calendrier de l'Avent.",
  "adv_rules_homemade": "<ul><li><b>Fait maison, courte conservation :</b> votre rendez-vous doit avoir lieu au plus tard le {until} (3 semaines après l'ouverture).</li><li>Uniquement lors d'un soin d'au moins {gmin} €.</li><li>Si vous déplacez votre rendez-vous après cette date ou l'annulez, le cadeau expire.</li><li>Dans la limite des stocks ; scannable une seule fois ; non échangeable contre de l'argent.</li></ul>",
  "adv_late_note": "Pas encore réservé ? Ce bon a alors expiré le {book}.",
  "adv_dates_homemade": "🎁 <b>Rendez-vous au plus tard le {until}</b> (3 semaines — fait maison, courte conservation) · lors d'un soin à partir de {gmin} €",
  "adv_reveal_btn": "Voir votre bon",
  "adv_reveal_title": "Votre porte est ouverte !",
  "adv_ingr_all_hint": "Allergique ou sensible ? Voici les ingrédients des cadeaux que vous avez déjà ouverts. Un doute ? Demandez au salon.",
  "adv_ingr_all": "Ingrédients de vos cadeaux",
  "adv_reveal_later": "Voir plus tard",
  "adv_book_short": " · réserver au plus tard le {book}",
  "adv_not_yet": "Le calendrier de l'Avent n'est pas encore disponible.",
  "adv_pv_wiped": "Données de test effacées.",
  "adv_pv_wipe": "Tout recommencer",
  "ingr_title": "Ingrédients & allergies",
  "ingr_intro": "Recherchez une allergie et voyez tout de suite quels produits éviter ou remplacer, par soin.",
  "ingr_open_btn": "🧾 Ingrédients & allergies",
  "ingr_tab_search": "🔎 Chercher une allergie",
  "ingr_tab_treat": "📋 Par soin",
  "ingr_tab_todo": "✏️ À compléter",
  "ingr_tab_order": "🔁 Ordre d'utilisation",
  "reminder_q": "Quand vous offrez-vous un prochain moment ?",
  "reminder_in_weeks": "Dans {n} semaines",
  "reminder_ics_desc": "Un moment pour vous : réservez votre prochain soin chez Beauty & Coffee via WhatsApp ou au +32 499 22 19 01.",
  "ingr_tab_open": "📅 Dates d’ouverture",
  "tht_btn": "Péremption & dates d’ouverture",
  "tht_search": "Chercher un produit…",
  "tht_all": "Tout",
  "tht_other": "Autres",
  "tht_diy": "Savon & fait maison",
  "ingr_tab_own": "➕ Mes produits",
  "own_intro": "Un nouvel achat ? Ajoute-le ici. Il apparaît aussitôt dans la recherche d’allergies, avec les soins choisis et dans l’onglet DLUO. Recopie les ingrédients de l’étiquette (ou colle-les depuis le site), séparés par des virgules.",
  "own_new_title": "Nouveau produit",
  "own_edit_title": "Modifier le produit",
  "own_name": "Marque et nom",
  "own_name_ph": "p. ex. Janssen – Vitaforce C Skin Complex (50 ml)",
  "own_inci": "Ingrédients (INCI)",
  "own_inci_ph": "Aqua, Glycerin, Parfum, …",
  "own_groups": "Pour quels soins ? (cocher un groupe les sélectionne tous)",
  "own_treats": "Ou choisis-les un par un (Ctrl/appui long pour plusieurs)",
  "own_slot": "Type de produit (pour la « seconde vie » et les alternatives)",
  "own_tht": "DLUO",
  "own_pao": "Mois après ouverture",
  "own_opened": "Utilisé depuis",
  "own_note": "À quoi ça sert (visible par les clientes)",
  "own_note_ph": "p. ex. Crème apaisante pour peau sensible.",
  "own_priv": "Note uniquement pour toi",
  "own_save": "Enregistrer le produit",
  "own_cancel": "Annuler",
  "own_saved": "« {p} » est dans l’app",
  "own_err_name": "Indique un nom.",
  "own_list": "Mes propres produits",
  "own_none": "Pas encore de produits.",
  "own_del_confirm": "Supprimer « {p} » de l’app ?",
  "own_publish": "Publier maintenant",
  "own_pub_auto": "Avec ta clé GitHub (bons cadeaux), chaque produit est publié tout de suite : les clientes le voient aussi dans la recherche d’allergies.",
  "own_pub_local": "Sans clé GitHub, le produit reste sur ce téléphone (les clientes ne le voient pas encore).",
  "own_pub_nokey": "Saisis d’abord ta clé GitHub dans Bons cadeaux.",
  "own_pub_ok": "Produits publiés ✓",
  "own_pub_fail": "Non publié ({e}) ; enregistré sur ce téléphone.",
  "tips_title": "Utilisation · associations · recettes",
  "gift_live": "Solde en direct",
  "gift_terms": "Non échangeable contre de l’argent · le solde reste sur le bon · prix finaux (exonéré de TVA)",
  "gift_terms_full": "Bon à savoir : un bon cadeau n’est jamais remboursé, même pas le solde. Ce que tu n’utilises pas reste sur le bon jusqu’à son expiration. Le montant est le montant final : je suis exonérée de TVA. Le bon est transmissible : la personne qui le reçoit peut l’utiliser.",
  "gift_book_online": "Réserver en ligne",
  "gift_tap_copy": "touche pour copier",
  "gift_bank_amount": "Montant :",
  "gift_epc_hint": "Scanne ce QR code avec ton app bancaire : montant, compte et communication sont remplis.",
  "gift_live_norepo": "Le solde en direct ne fonctionne que sur le vrai site.",
  "gift_live_ok": "Solde en direct mis à jour ✓",
  "gift_live_fail": "Solde en direct NON mis à jour ({e}). Réessaie avec « Mettre à jour le solde maintenant ».",
  "gift_live_last": "Solde en direct mis à jour le {d}",
  "gift_live_last_fail": "Dernière mise à jour échouée ({e}).",
  "gift_live_never": "Solde en direct pas encore publié.",
  "gift_live_publish": "Mettre à jour le solde maintenant",
  "gift_live_off": "Le solde en direct est désactivé : les clientes voient alors le solde de ton dernier lien. Active-le avec ta clé GitHub (voir le PDF).",
  "gift_live_token_btn": "Saisir la clé GitHub",
  "gift_live_token_prompt": "Colle ta clé GitHub (commence par github_pat_). Elle reste uniquement sur ce téléphone.",
  "gift_live_token_bad": "Cela ne ressemble pas à une clé GitHub.",
  "gift_live_token_del": "Supprimer la clé",
  "gift_live_token_del_confirm": "Supprimer la clé GitHub de ce téléphone ? Le solde en direct ne sera plus mis à jour.",
  "adv_book_online": "Réserver en ligne",
  "adv_book_online_hint": "Réservé en ligne ? Montre ce bon à ton rendez-vous : je le scanne au salon au moment de payer.",
  "specials_book_online": "Réserver en ligne ›",
  "gift_button": "🎁 Bon cadeau",
  "gift_title": "Bon cadeau",
  "gift_intro": "Vois combien il reste sur ton bon cadeau, ou offre un bon à quelqu’un.",
  "gift_mine_title": "Mes bons cadeaux",
  "gift_mine_none": "Pas encore de bon cadeau sur ce téléphone. Tu as reçu un lien ou un QR code de Beauty & Coffee ? Ouvre-le ou scanne-le et ton bon apparaît ici.",
  "gift_nr": "N°",
  "gift_balance": "Solde",
  "gift_of": "sur {a}",
  "gift_valid_until": "Valable jusqu’au {d}",
  "gift_st_used": "Entièrement utilisé",
  "gift_st_expired": "Expiré le {d}",
  "gift_stand": "Solde au {d}",
  "gift_ask_btn": "Demande ton solde actuel",
  "gift_ask_text": "Bonjour Sandra, combien reste-t-il sur le bon cadeau {n} ?",
  "gift_code_label": "Tu as un bon cadeau (papier ou lien) ?",
  "gift_code_ph": "Numéro du bon ou le lien",
  "gift_check_btn": "Vérifier",
  "gift_paper_info": "Le bon {n} est un bon papier : je garde le solde au salon. Demande-le et je t’envoie une version numérique avec le solde.",
  "gift_bad_code": "Ce code n’est pas valable. Vérifie que tu as le lien complet.",
  "gift_saved": "Ton bon cadeau est dans l’app 🎁",
  "gift_older": "Tu as déjà une version plus récente de ce bon.",
  "gift_buy_title": "Offrir un bon cadeau",
  "gift_buy_intro": "Choisis un montant. Le bon est valable {m} mois et peut être utilisé en plusieurs fois. Tu reçois un bon numérique (un lien) à transférer ou imprimer.",
  "gift_own_amount": "Autre montant (dès {min} €)",
  "gift_for_ph": "Pour qui ? (nom, facultatif)",
  "gift_from_ph": "De la part de ? (ton nom)",
  "gift_note_ph": "Vœu ou message (facultatif)",
  "gift_pay_transfer": "Virement",
  "gift_pay_salon": "Payer au salon",
  "gift_pay_salon_info": "Tu paies lors de ta prochaine visite ou on fixe un moment pour venir chercher le bon.",
  "gift_bank_title": "Payer par virement",
  "gift_bank_to": "À :",
  "gift_bank_msg": "Communication :",
  "gift_bank_ask": "Envoie ta demande et je t’envoie les coordonnées bancaires.",
  "gift_ref": "Bon cadeau",
  "gift_send_wa": "Demander via WhatsApp",
  "gift_send_mail": "Ou par e-mail",
  "gift_how": "Comment ça marche : envoie ta demande et paie. Dès réception du paiement, je t’envoie le bon numérique (un lien). La personne qui le reçoit voit toujours le solde actuel dans cette app. Il s’utilise uniquement au salon : je le scanne au moment de payer.",
  "gift_wa_text": "Bonjour Sandra, je voudrais un bon cadeau de {a} pour {for}, de la part de {from}. Paiement : {pay}.",
  "gift_note_line": "Message sur le bon :",
  "gift_mail_subject": "Bon cadeau Beauty & Coffee",
  "gift_err_min": "Choisis un montant d’au moins {min} €.",
  "gift_copied": "Copié",
  "gift_salon_btn": "Bons cadeaux",
  "gift_salon_title": "Bons cadeaux – uniquement pour toi",
  "gift_salon_sum": "{n} bons ouverts · {t} encore dus",
  "gift_salon_soon": "{n} expirent dans le mois",
  "gift_backup_never": "Pas encore de sauvegarde. Le registre est uniquement sur ce téléphone : fais une sauvegarde et garde le fichier dans ton Drive ou tes mails.",
  "gift_backup_old": "Dernière sauvegarde : {d}. Fais-en une nouvelle.",
  "gift_find_ph": "Chercher par numéro ou nom",
  "gift_st_open_short": "jusqu’au",
  "gift_st_expired_short": "expiré",
  "gift_st_used_short": "utilisé",
  "gift_new_title": "Nouveau bon cadeau (ou ajouter un bon papier)",
  "gift_new_nr": "Numéro",
  "gift_new_amt": "Montant (€)",
  "gift_new_date": "Vendu le (valable {m} mois à partir de ce jour)",
  "gift_new_buyer": "De la part de (imprimé sur le bon)",
  "gift_new_to": "Pour (imprimé sur le bon)",
  "gift_new_note": "Message sur le bon (facultatif, le destinataire le voit avec le solde)",
  "gift_d_note": "Message :",
  "gift_note_edit_btn": "✏️ Modifier le message",
  "gift_note_prompt": "Message sur le bon (max. 200 caractères, vide = effacer) :",
  "gift_card_msg": "Message",
  "gift_paid_cash": "Payé : espèces",
  "gift_paid_transfer": "Payé : virement",
  "gift_paid_payconiq": "Payé : Payconiq",
  "gift_paid_card": "Payé : carte",
  "gift_new_paper": "Bon papier",
  "gift_new_save": "Créer le bon",
  "gift_created": "Bon {n} créé",
  "gift_err_nr": "Indique un numéro valable (chiffres uniquement).",
  "gift_err_exists": "Le bon {n} existe déjà.",
  "gift_err_amt": "Indique un montant valable.",
  "gift_err_over": "Il n’y a que {b} sur ce bon.",
  "gift_d_issued": "Vendu",
  "gift_d_valid": "valable jusqu’au",
  "gift_d_buyer": "De la part de :",
  "gift_d_to": "Pour :",
  "gift_print_btn": "📄 Bon en pdf (recto + verso, avec QR)",
  "gift_print_busy": "Création du bon…",
  "gift_print_fail": "Le bon n'a pas pu être créé.",
  "gift_d_nouse": "Rien d’utilisé pour l’instant.",
  "gift_use_amt": "Montant utilisé (reste {b})",
  "gift_use_what": "Pour quel soin ? (facultatif)",
  "gift_use_btn": "Déduire du bon",
  "gift_use_confirm": "Déduire {a} du bon {n} ? Il restera {b}.",
  "gift_used_ok": "Déduit. Reste : {b}. Le solde en direct de la cliente est mis à jour.",
  "gift_undo_confirm": "Annuler cette utilisation ?",
  "gift_d_expired_note": "Ce bon est expiré. Tu veux quand même l’accepter par geste commercial ? Prolonge-le.",
  "gift_extend_btn": "Prolonger la validité",
  "gift_extend_prompt": "Nouvelle date de fin (AAAA-MM-JJ) :",
  "gift_share_btn": "Envoyer le bon numérique / nouveau solde",
  "gift_share_hint": "La cliente scanne ce QR avec l’appareil photo, ou tu envoies le lien toi-même :",
  "gift_share_text": "🎁 Ton bon cadeau Beauty & Coffee (n° {n}) : il reste {b}, valable jusqu’au {d}. Ouvre le lien pour le garder dans l’app :",
  "gift_mail_subject_salon": "Ton bon cadeau Beauty & Coffee n° {n}",
  "gift_copy_link": "Copier le lien",
  "gift_delete_btn": "Supprimer le bon",
  "gift_delete_confirm": "Supprimer définitivement le bon {n} de ton registre ?",
  "gift_backup_btn": "Télécharger la sauvegarde",
  "gift_restore_btn": "Restaurer la sauvegarde",
  "gift_restored": "{n} bons restaurés",
  "gift_restore_bad": "Ce fichier n’est pas une sauvegarde des bons cadeaux.",
  "tht_filled": "Remplis",
  "tht_count": "{n} sur {t} produits",
  "ingr_open_tht": "Date de péremption",
  "ingr_open_tht_only": "À l’unité, par emballage ou en poudre : seule la date de péremption compte.",
  "ingr_open_incomplete": "Choisissez la durée après ouverture ou indiquez la date de péremption.",
  "ingr_open_by_tht": "péremption",
  "ingr_open_by_pao": "après ouverture",
  "ingr_open_cal_text_tht": "Date de péremption : {t}. Encore une semaine : finir ou remplacer.",
  "ingr_open_intro": "Vous seule voyez ceci. Indiquez pour chaque produit la <b>date de péremption</b> de l’emballage. Pour un pot ou un tube que vous ouvrez, indiquez aussi la date d’ouverture et la durée après ouverture (le symbole du pot ouvert, p. ex. 6M) ; l’appli retient la date la plus proche. Pour les masques en sachet, ampoules, échantillons, kits et poudres, seule la date de péremption compte. Ce qui périme en premier est en haut. Une semaine avant, un message apparaît à l’ouverture de l’appli, et <b>Agenda</b> ajoute un rappel à votre Google Agenda. Tout reste enregistré sur ce téléphone.",
  "ingr_open_date": "Ouvert le",
  "ingr_open_months": "À utiliser dans les",
  "ingr_open_m": "{n} mois",
  "ingr_open_left": "encore {n} jours · jusqu’au {d}",
  "ingr_open_soon": "⏰ périme dans {n} jours ({d})",
  "ingr_open_expired": "⚠️ périmé depuis le {d} : ne plus utiliser",
  "ingr_open_none": "pas encore rempli",
  "ingr_open_cal": "Agenda",
  "ingr_open_clear": "Effacer",
  "ingr_open_cal_title": "Beauty & Coffee : {p} périme le {d}",
  "ingr_open_cal_text": "Ouvert le {o}, à utiliser dans les {m} mois. Encore une semaine : finir ou remplacer.",
  "ingr_open_toast": "⏰ {n} produit(s) périme(nt) dans les 7 jours — voir Ingrédients → Dates d’ouverture.",
  "ingr_tab_useup": "À écouler",
  "useup_intro": "Vous seule voyez ceci. Les produits avec une date reçoivent ici une action d’environ 2 mois, qui se termine une semaine avant cette date. Les actions sont espacées d’au moins 3 semaines, jamais tout en même temps. Rappel une semaine avant chaque début. Les textes ne disent jamais qu’un produit périme.",
  "useup_none": "Aucune action nécessaire pour l’instant. Indiquez les dates sous Dates d’ouverture et les propositions apparaîtront ici.",
  "useup_dates": "Action du {s} au {e} ({w} semaines) · date produit {x}",
  "useup_short": "action courte : à préparer de préférence aujourd’hui",
  "useup_line_disc": "{t} : {new} au lieu de {old} (10 % de réduction)",
  "useup_line_disc_noprice": "{t} : 10 % de réduction",
  "useup_line_extra": "{t} : avec un masque offert en extra",
  "useup_offer_disc": "10 % de réduction sur {t}",
  "useup_offer_extra": "Offert : {p} avec votre soin du visage",
  "useup_period": "Valable du {s} au {e} inclus.",
  "useup_terms": "Sur rendez-vous, dans la limite des stocks, non cumulable avec d’autres actions.",
  "useup_terms_short": "Dans la limite des stocks.",
  "useup_cta": "Réservez votre moment via l’app ou envoyez-moi un message. Au plaisir de vous chouchouter à Malines.",
  "useup_cta_social": "Réservez via le lien en bio ou envoyez-moi un message.",
  "useup_news_intro": "Ces semaines, je mets volontiers {p} à l’honneur.",
  "useup_social_intro": "À l’honneur : {p}.",
  "useup_hashtags": "#beautyandcoffee #malines #institutdebeaute #selfcare #promo",
  "useup_news_head": "Newsletter / WordPress (avec SEO)",
  "useup_social_head": "Instagram et Facebook",
  "useup_news_title_lbl": "Titre :",
  "useup_seo_title_lbl": "Titre SEO :",
  "useup_seo_meta_lbl": "Méta-description :",
  "useup_seo_slug_lbl": "Slug :",
  "useup_seo_kw_lbl": "Mots-clés :",
  "useup_kw_extra": "institut de beauté Malines",
  "useup_seo_meta_tail": "Beauty & Coffee, Barbarastraat 25, Malines.",
  "useup_mail": "M’envoyer par e-mail",
  "useup_mail_subject": "Préparer l’action : {o}",
  "useup_cal_title": "Préparer l’action : {p}",
  "useup_cal_text": "Action du {s} au {e}. Les textes sont dans l’app : Ingrédients → À écouler.",
  "useup_done": "Terminé",
  "useup_done_count": "{n} action(s) cochée(s).",
  "useup_reset": "Réafficher",
  "useup_toast": "Il est temps de préparer une action : {p}. Voir Ingrédients → À écouler.",
  "ingr_open_pending": "Enregistré sur ce téléphone. Aussi dans les fichiers de l’appli (p. ex. pour un nouveau téléphone) ? Envoyez cette ligne à Claude :",
  "ingr_order_intro": "Vous seule voyez ceci. Par groupe : ce qui est fini d'abord et ce qui reste. Touchez <b>Fini</b> quand un produit est épuisé. Il disparaît alors de la recherche d'allergies, aussi comme alternative. La phase verte est celle que vous utilisez maintenant.",
  "ingr_order_now": "en cours",
  "ingr_order_none": "Pas encore de produits dans la liste. Envoyez des photos des étiquettes.",
  "ingr_order_none_last": "Pas encore de produits dans la liste. Envoyez des photos des étiquettes dès que vous les avez.",
  "ingr_op_mark": "Fini",
  "ingr_op_back": "↩ De nouveau utilisé",
  "ingr_op_done": "fini (dans l'appli)",
  "ingr_op_in_file": "Ce produit est marqué fini dans ingredients.js. Retirez-le là pour le remettre.",
  "ingr_op_pending": "Marqué fini sur ce téléphone uniquement. Pour que les clientes le voient aussi : envoyez cette ligne à Claude, ou mettez-la dans ingredients.js et téléversez le fichier.",
  "ingr_op_copy": "Copier",
  "ingr_op_copied": "Copié",
  "season_and": "et",
  "closed_note": "Fermé le {dates} : aucun rendez-vous possible.",
  "closed_xmas": "Noël",
  "closed_nye": "Saint-Sylvestre",
  "closed_ny": "Nouvel An",
  "closed_cny": "premier jour du Nouvel An chinois",
  "closed_aug15": "fête des Mères",
  "closed_until": "au",
  "ingr_search_label": "Allergie ou ingrédient",
  "ingr_search_ph": "p. ex. noix, parfum, peau sèche, acné",
  "ingr_search_hint": "Tapez au moins 2 lettres, ou touchez un groupe ci-dessus. Cherchez aussi un type de peau ou un souci (p. ex. peau sèche, peau mature, acné, rougeurs) pour voir quel produit utiliser.",
  "ingr_search_groups": "Recherche :",
  "ingr_none_found": "Introuvable dans les produits dont nous connaissons les ingrédients.",
  "ingr_fit_found": "{n} produits correspondant à votre recherche (type de peau, souci ou usage)",
  "ingr_per_treat": "À éviter ou remplacer, par soin",
  "ingr_skip": "à éviter ou remplacer :",
  "ingr_alt": "alternative :",
  "ingr_check_too": "À vérifier aussi (ingrédients inconnus) :",
  "ingr_products_found": "Produits qui en contiennent ({n})",
  "ingr_contains": "Contient :",
  "ingr_used_in": "Utilisé pour :",
  "ingr_full_list": "Liste complète des ingrédients",
  "ingr_inci_missing": "Pas encore complétée.",
  "ingr_incomplete": "Attention : nous ne connaissons pas encore les ingrédients de {p} produit(s), et les produits de {t} soin(s) ne sont pas encore indiqués (voir « À compléter »).",
  "ingr_choose_treat": "Choisissez un soin",
  "ingr_no_products": "Les produits de ce soin ne sont pas encore indiqués.",
  "ingr_todo_intro": "Ce qui manque encore pour compléter la liste. Envoyez une photo de l'étiquette pour l'ajouter.",
  "ingr_todo_noinci": "Produits sans liste d'ingrédients",
  "ingr_todo_noprod": "Soins sans produits",
  "ingr_disclaimer": "Les listes proviennent des emballages et sont en cours de complétion. Signalez toujours votre allergie avant votre soin.",
  "ingr_use_advent": "Cadeau à emporter (calendrier de l'Avent)",
  "ingr_use_extra_facial": "Extra avec un soin du visage (calendrier de l'Avent)",
  "ingr_extra_short": "extra",
  "pv_bar_title": "Aperçu",
  "pv_bar_text": "vous seule voyez ceci. Choisissez une date pour voir l'appli comme ce jour-là (thèmes, calendrier de l'Avent…).",
  "pv_bar_date": "Date :",
  "pv_bar_today": "Revenir à aujourd'hui",
  "salon_mode_stock": "📦 Stock",
  "salon_mode_hint_stock": "Touchez − quand vous utilisez un masque (p. ex. lors d'un soin en promo). Les bons de l'Avent sont comptés automatiquement.",
  "stock_intro": "Stock sur ce téléphone : stock de départ + réassort − utilisé par vous − bons de l'Avent (réservés ou échangés).",
  "stock_row_detail": "Avent {adv} · utilisé {used} · total {tot}",
  "stock_left_aria": "reste en stock",
  "stock_btn_use": "utilisé",
  "stock_btn_add": "réassort",
  "stock_saved": "Enregistré : {item} — encore {n}.",
  "stock_left_short": "encore {n} en stock",
  "stock_last_one": "Attention : plus qu'un(e) seul(e) {item}.",
  "stock_out_title": "{item} est épuisé !",
  "stock_out_alts": "Encore en stock : {alts}.",
  "stock_out_noalts": "Plus aucun masque de remplacement en stock.",
  "stock_out_todo": "À faire : mettre <i>soldOut: true</i> dans data.js (les clientes le voient alors sur leur bon), recommander et prévenir vos clientes par une newsletter.",
  "stock_mail_sent": "Un e-mail vous a été envoyé via Make.",
  "stock_mail_btn": "Préparer l'e-mail + exemple de newsletter",
  "stock_test_note": "Aperçu : le stock n'est pas enregistré ici.",
  "stock_log_title": "Dernières modifications",
  "stock_hook_title": "E-mail via Make en cas de rupture",
  "stock_hook_on": "Activé : quand un masque est épuisé, Make vous envoie un e-mail avec un exemple de newsletter.",
  "stock_hook_off": "Pas encore configuré sur ce téléphone. Ouvrez une fois votre lien privé d'alerte stock (voir votre PDF SECRET). Le bouton « Préparer l'e-mail » fonctionne aussi sans.",
  "stock_hook_test": "Envoyer un e-mail test",
  "stock_hook_del": "Supprimer de ce téléphone",
  "stock_hook_tested": "Test envoyé à Make.",
  "stock_hook_installed": "Alerte stock configurée sur ce téléphone ✓",
  "stock_hook_bad": "Ce lien d'alerte stock n'est pas valide.",
  "stock_res_out": "{item} est épuisé — choisissez un remplacement",
  "stock_res_choose": "Choisissez un masque encore en stock. Ensuite, la cliente scanne le nouveau QR pour que son bon affiche le nouveau masque.",
  "stock_btn_force": "Continuer quand même (sans remplacement)",
  "adv_repl_show": "La cliente scanne ce QR dans son appli (bon → « Scanner le bon de remplacement », ou Carte de fidélité → scanner). Son bon affiche alors le nouveau masque.",
  "adv_repl_scan_btn": "Scanner le bon de remplacement",
  "adv_repl_ok": "Votre bon a été mis à jour : {item} ✓",
  "adv_repl_not_yours": "Ce remplacement appartient à un autre bon ou téléphone.",
  "adv_repl_note": "Remplacé au salon (à l'origine : {item}).",
  "ingr_todo_unlinked": "Produits pas encore liés à un soin",
  "ingr_not_yet": "Cette page n'est pas encore disponible.",
  "ingr_pv_title": "Phase de test",
  "ingr_pv_text": "vous seule voyez cette page. En ligne pour les clientes à partir du {d}.",
  "ingr_none_config": "La liste des ingrédients n'est pas chargée.",
  "adv_pv_day": "Faire comme si nous étions le :",
  "adv_pv_hidden": "vous seule voyez ceci ; le public le verra à partir du {d}.",
  "adv_pv_live": "le calendrier est déjà EN LIGNE pour tous.",
  "adv_pv_title": "Aperçu",
  "adv_pv_teaser": "20 nov (annonce)",
  "adv_pv_after": "calendrier fini",
  "adv_ingredients_pack": "Les ingrédients figurent sur l'emballage d'origine.",
  "adv_res_count_item": "{x} sur {y} remis (au total).",
  "salon_adv_total_item": "au total",
  "adv_res_soldout_item": "Épuisé ! Les {y} exemplaire(s) de ce cadeau ont déjà été remis.",
  "adv_res_soldout_flag": "Épuisé ! Marqué comme épuisé dans data.js (soldOut).",
  "adv_res_extra_note": "Offert lors d'un rendez-vous (soin : {with}) ; 1 extra par soin.",
  "adv_res_ok_extra": "Valable ! Offrez cet extra :",
  "adv_soldout_banner": "Épuisé entre-temps. Pas d'inquiétude : vous recevrez au salon une alternative équivalente.",
  "adv_limited": "✨ Stock limité : {n} au total — premier arrivé, premier servi !",
  "adv_rules_extra": "<ul><li><b>Réservez votre {with} au plus tard le {book}</b> (3 semaines après l'ouverture) en mentionnant ce code.</li><li>Le rendez-vous a lieu au plus tard le {until} (6 semaines).</li><li><b>Si vous déplacez ou annulez votre rendez-vous, l'extra expire.</b></li><li>1 extra par soin ; non cumulable avec d'autres actions.</li><li>Dans la limite des stocks ; scannable une seule fois ; non échangeable contre de l'argent.</li></ul>",
  "adv_dates_extra": "📅 <b>Réservez au plus tard le {book}</b> avec ce code · rendez-vous au plus tard le {until} · offert avec votre {with}",
  "adv_free": "OFFERT",
  "adv_res_gift_note": "Uniquement avec {cond}.",
  "adv_res_client_discount": "Cette cliente a déjà utilisé une réduction de l'Avent (porte {n}, le {d}).",
  "adv_res_client_gift": "Cette cliente a déjà reçu un cadeau de l'Avent (porte {n}, le {d}). Max. 1 cadeau par cliente.",
  "adv_rules_gift_nomax": "<ul><li><b>À retirer jusqu'au {until} inclus</b> — 3 semaines après l'ouverture.</li><li>Uniquement lors d'un soin d'au moins {gmin} €.</li><li>Dans la limite des stocks disponibles.</li><li>Scannable une seule fois ; non échangeable contre de l'argent.</li></ul>",
  "adv_ingredients_label": "Ingrédients et conservation : voir l'étiquette de votre cadeau.",
  "adv_ingredients": "Ingrédients :",
  "adv_info_title": "Qu'est-ce que c'est ?",
  "adv_mine_note": "Vous pouvez échanger {max} cadeau au total (lors d'un soin à partir de {gmin} €) — choisissez votre préféré ! Les bons de réduction s'y ajoutent.",
  "adv_until_short": " · jusqu'au {d}",
  "adv_expired_short": " · expiré",
  "adv_expired_long": "Expiré — ce bon était valable jusqu'au {d}.",
  "adv_dates_discount": "📅 <b>Réservez au plus tard le {book}</b> avec ce code · rendez-vous au plus tard le {until} · {treat} à partir de {dmin} €",
  "adv_dates_gift": "📅 <b>Réservez au plus tard le {book}</b> avec ce code · rendez-vous au plus tard le {until} · avec {cond}",
  "appt_button": "Ajouter mon rendez-vous",
  "appt_card_title_many": "Vos rendez-vous chez Beauty & Coffee",
  "appt_add_to": "Ajouter à votre agenda :",
  "appt_other_calendar": "Autre agenda",
  "appt_add_more": "Ajouter un autre rendez-vous",
  "appt_ics_toast": "Fichier d'agenda téléchargé. Ouvrez-le pour ajouter le rendez-vous à votre agenda (iPhone : directement ; Android : touchez le téléchargement).",
  "appt_hint": "Un aide-mémoire rien que pour vous : je ne le reçois pas. Notez ici un rendez-vous déjà pris (en ligne, par WhatsApp ou par téléphone). Vous le verrez sur l’écran d’accueil et pourrez l’ajouter à votre agenda en un geste.",
  "appt_title": "Mon rendez-vous",
  "appt_date": "Date",
  "appt_time": "Heure",
  "appt_treatment": "Quel soin ou atelier ?",
  "appt_save": "Enregistrer mon rendez-vous",
  "appt_delete": "Supprimer le rendez-vous",
  "appt_card_title": "Votre rendez-vous chez Beauty & Coffee",
  "appt_to_calendar": "Ajouter à l'agenda",
  "appt_route": "Itinéraire",
  "appt_edit": "Modifier",
  "appt_after_title": "Comment était votre moment ? Partagez une photo !",
  "appt_need_datetime": "Indiquez la date et l'heure.",
  "appt_saved_toast": "📅 Rendez-vous enregistré !",
  "appt_deleted_toast": "Rendez-vous supprimé.",
  "stamp_correct_hint": "Un tampon de trop par erreur ? Sandra affiche le code « Retirer un tampon » ; scannez-le ici avec le même bouton.",
  "pm_drink": {"coffee": "Café noir", "milkcoffee": "Café au lait", "tea": "Thé", "matcha": "Matcha", "choco": "Chocolat chaud", "iced": "Boisson fraîche", "none": "Aucune"},
  "pm_text_placeholder_t": "Lequel exactement ? (facultatif, p. ex. hot stone)",
  "pm_text_placeholder_d": "Laquelle exactement ? (facultatif, p. ex. latte)",
  "pm_pick_first": "Choisissez d'abord votre soin.",
  "avoid_title": "Plutôt pas ? (facultatif)",
  "avoid_hint": "Touchez ce que vous ne voulez PAS, nous ne le proposerons pas. Mémorisé sur cet appareil.",
  "avoid": {"feet": "Pédicure", "hands": "Manucure", "massage": "Massage", "waxing": "Épilation", "face": "Soins du visage", "makeup": "Maquillage", "browlash": "Sourcils & cils", "workshop": "Ateliers"},
  "pricelist_all": "Tout",
  "pm_button": "Moment photo",
  "pm_title": "Moment photo",
  "pm_hint": "Choisissez votre soin (et votre boisson si vous voulez), prenez une photo et partagez votre moment sur Instagram, Facebook ou WhatsApp. Sans questionnaire.",
  "pm_treatment_label": "Quel soin avez-vous reçu ?",
  "pm_drink_label": "Et quelle boisson ? (facultatif)",
  "pm_choose_treatment": "— Choisissez votre soin —",
  "pm_no_drink": "— Pas de boisson —",
  "pm_next": "Vers la photo",
  "pm_share_title": "Votre moment Beauty & Coffee",
  "pm_share_hint": "Prêt pour votre story (9:16). Identifiez @beauty_and_coffee_mechelen !",
  "pm_share_button": "Partager (Instagram, WhatsApp…)",
  "pm_download_button": "Enregistrer la photo",
  "overlay_moment_title": "Mon moment Beauty & Coffee ☕✨",
  "repeat_last_button": "Revivre mon dernier moment",
  "why_title": "Pourquoi ce match ?",
  "why_mood_relax": "Vous avez choisi la détente et un moment pour vous, d'où un soin où vous pouvez vraiment vous relaxer : {treatment}.",
  "why_mood_energetic": "Vous vouliez un look frais et plein d'énergie : {treatment} vous donne un vrai coup de boost.",
  "why_mood_focus": "Vous avez choisi un soin en profondeur : {treatment} répond à ce dont votre peau ou votre corps a besoin.",
  "why_mood_luxury": "Vous vouliez vous faire chouchouter : {treatment} est un vrai moment de luxe.",
  "why_mood_group": "Vous cherchiez quelque chose à vivre et à apprendre ensemble : {treatment}.",
  "why_complaint": "Nous avons aussi tenu compte de ce que vous avez écrit sous « Qu'est-ce qui vous gêne ? ».",
  "why_sun": "Comme vous avez été au soleil récemment, nous avons choisi un soin sûr pour votre peau en ce moment.",
  "why_drink_coffee": "Accompagné d'un {drink}.",
  "why_drink_coffee_notes": "Accompagné d'un {drink}, aux notes de {notes}.",
  "drink_beans_note": "Notre café de spécialité change : vous recevez les grains disponibles à ce moment-là.",
  "why_drink_decaf": "Vous avez choisi sans caféine, pour savourer en douceur : {drink}.",
  "why_drink_tea": "Vous avez choisi un thé qui donne un petit coup de pouce : {drink}.",
  "why_drink_tea_decaf": "Vous avez choisi sans caféine, donc quelque chose de doux et apaisant : {drink}.",
  "why_drink_matcha": "Et un matcha latte pour une énergie douce et calme.",
  "why_drink_iced": "Vous aviez envie de fraîcheur : {drink}.",
  "stamp_undone_toast": "↩️ Un tampon retiré.",
  "stamp_nothing_to_undo": "Il n'y a aucun tampon sur cette carte.",
  "reward_redeemed_toast": "🎁 Récompense utilisée — profitez-en ! Votre nouvelle carte commence maintenant.",
  "reward_not_full": "Votre carte n'est pas encore pleine (10 tampons nécessaires).",
  "salon_mode_stamp": "Donner un tampon",
  "salon_mode_redeem": "Utiliser la récompense",
  "salon_mode_undo": "Retirer un tampon",
  "salon_mode_extra": "Tampon manqué",
  "salon_mode_hint_extra": "Un tampon perdu ou oublié ? La cliente scanne ce code pour 1 tampon en plus, même si elle en a déjà reçu un aujourd’hui. Chaque code ne fonctionne qu’une fois : pour 2 tampons manqués, faites scanner 2 fois, à 30 secondes d’intervalle.",
  "stamp_extra_toast": "☕ Tampon manqué ajouté.",
  "stamp_extra_used": "Ce code a déjà été utilisé. Attendez le code suivant (30 secondes).",
  "salon_mode_hint_stamp": "La cliente scanne ce code pour 1 tampon (max. 1 par jour).",
  "salon_mode_hint_redeem": "Carte pleine : la cliente scanne ce code pour utiliser sa récompense. Une seule fois ; ensuite une nouvelle carte commence.",
  "salon_mode_hint_undo": "Un tampon de trop par erreur ? La cliente scanne ce code et 1 tampon est retiré.",
  "reward_teaser": "Carte pleine (10 tampons) = {reward}, valable {months} mois.",
  "reward_voucher_title": "Votre carte est pleine !",
  "reward_valid_until": "Valable jusqu'au {date}.",
  "reward_expired": "Cette récompense a expiré le {date}.",
  "reward_how": "Montrez ceci au salon : Sandra vous fera scanner un code pour utiliser votre récompense.",
  "stamp_card_full_toast": "🎉 Carte pleine ! Votre récompense vous attend sur votre carte de fidélité.",
  "stampcard_button": "Ma carte de fidélité",
  "stampcard_title": "Ma carte de fidélité",
  "stampcard_intro": "Au salon, scannez le code QR sur le téléphone de Sandra pour recevoir un tampon. Vous pouvez toujours le faire ici, sans refaire de match.",
  "drink_pop_replay": "Touchez pour rejouer",
  "edit_answers_button": "✏️ Modifier mes réponses",
  "social_follow": "Suivez Beauty & Coffee",
  "social_tag_hint": "Vous partagez votre match sur Instagram ou Facebook ? Identifiez-nous avec {handle}, pour que nous le voyions aussi ! 💛",
  "app_version_label": "Version",
  "update_banner_text": "Une nouvelle version de l'app est disponible (p. ex. nouveaux prix).",
  "update_banner_button": "Actualiser",
  "salon_title": "Mode salon · code du tampon",
  "salon_hint": "Laissez la cliente scanner ce code QR dans l'app. Le code change toutes les 30 secondes.",
  "salon_pin_prompt": "Mode salon : entrez votre PIN du salon.",
  "salon_pin_wrong": "PIN incorrect.",
  "privacy_title": "Confidentialité en bref",
  "privacy_p1": "Vos photos et vos réponses au contrôle de santé restent sur votre appareil. Elles ne sont envoyées ni à Beauty & Coffee ni à un serveur.",
  "privacy_p2": "Si vous envoyez un message de réservation par e-mail ou WhatsApp, il contient uniquement le soin, la boisson et les disponibilités choisis, ainsi que ce que vous y ajoutez vous-même.",
  "privacy_p3": "Les tampons, favoris et découvertes sont conservés uniquement sur cet appareil. Si vous effacez les données de votre navigateur, ils disparaissent. Vous pouvez aussi les effacer vous-même avec le bouton ci-dessous.",
  "privacy_p4": "Le contrôle de santé sert uniquement à vous proposer un match sûr et ne constitue pas un avis médical.",
  "privacy_p5": "Pour améliorer l'app, nous comptons de façon anonyme sa fréquence d'utilisation (p. ex. nombre de visites et de matchs) via GoatCounter. Sans cookies et sans données permettant de vous identifier.",
  "houserules_button": "Consulter le règlement du salon",
  "houserules_title": "Règlement du salon",
  "houserules_intro": "Pour que votre rendez-vous se déroule de façon agréable et professionnelle.",
  "houserules_teaser_title": "📋 À savoir avant votre rendez-vous",
  "houserules_teaser_1": "Annulation ou report possible jusqu'à 1 heure à l'avance. Ensuite, 50 % du soin est facturé.",
  "houserules_teaser_2": "Venez à l'heure, propre et sans parfum. En cas de plus de 15 minutes de retard, le soin peut être raccourci.",
  "houserules_teaser_3": "Venez seul(e), sauf si vous êtes mineur(e).",
  "houserules_teaser_more": "Lire tout le règlement →",
  "houserules_cancel_title": "Annuler ou reporter ?",
  "houserules_cancel_text": "Appelez ou envoyez un SMS au plus tard 1 heure avant votre rendez-vous :",
  "houserules_thanks": "Merci pour votre compréhension et votre collaboration ! Grâce à ces règles, Beauty & Coffee veille à ce que chaque client soit accueilli dans un environnement hygiénique, détendu et professionnel.",
  "skinfact_title": "💡 Le saviez-vous : peau, cheveux et pieds",
  "skinfact_more": "🔄 Un autre fait",
  "skinfact_disclaimer": "Information éducative, pas un avis médical. En cas de doute, consultez votre médecin ou un dermatologue.",
  "install_banner_title": "Installez Beauty & Coffee",
  "install_banner_sub": "Ajoutez l'app à votre écran d'accueil — pas besoin d'App Store.",
  "install_banner_ios_sub": "Appuyez sur ⬆️ Partager, puis « Sur l'écran d'accueil ».",
  "install_banner_button": "Installer",
  "news_title": "☕ À lire & blog",
  "specials_title": "Offres en cours",
  "specials_more": "infos",
  "specials_book": "Réserver via WhatsApp ›",
  "specials_wa_text_any": "Bonjour Sandra, une de vos offres en cours m’intéresse. Quand puis-je passer ?",
  "specials_instead": "{new} au lieu de {old}",
  "specials_left_short": "encore {n} places",
  "specials_from": "dès {p}",
  "news_read_more": "Lire la suite",
  "news_all": "Tous les articles sur le site",
  "news_offline": "Vous êtes hors ligne — voici les articles de votre dernière visite.",
  "privacy_p6": "La rubrique actualités charge les derniers articles du blog depuis WordPress.com, qui héberge mon site. Comme tout site web, WordPress.com voit votre adresse IP. Aucune de vos réponses ni photo n'est envoyée.",
  "newsletter_title": "Restez informé·e",
  "newsletter_sub": "Nouveaux soins, promotions comme le tonneau à surprises, et dates d'ateliers — un e-mail de temps en temps, jamais de spam.",
  "newsletter_placeholder": "vous@exemple.be",
  "newsletter_button": "S'inscrire",
  "newsletter_note": "Ouvre votre application e-mail avec un message prêt à l'emploi — vous l'envoyez vous-même.",
  "newsletter_web_button": "S'inscrire via mon site",
  "newsletter_web_note": "Vous vous inscrivez sur mon site et confirmez d'un clic dans votre boîte mail. Désinscription possible à tout moment en bas de chaque e-mail.",
  "newsletter_mail_subject": "Inscription newsletter Beauty & Coffee",
  "newsletter_mail_body": "Bonjour Sandra,\n\nJe voudrais rester informé(e) des nouveaux soins et promotions chez Beauty & Coffee.\n\nMon adresse e-mail : {email}\n\nCordialement,",
  "newsletter_sent_toast": "Presque fini — envoyez l'e-mail qui vient de s'ouvrir.",
  "practical_info_title": "📍 Bon à savoir",
  "practical_info_hours": "Actuellement disponible uniquement le week-end, et de temps en temps en soirée ou un jour férié — pas de rendez-vous en semaine et (temporairement) pas de visites à domicile, en raison de cours du soir.",
  "practical_info_parking": "🚗 En voiture ? Garez-vous sur la Jubellaan ou sur les places à l'entrée de la Barbarastraat, avant de tourner vers les maisons — pas jusqu'aux maisons, il n'y a pas de place pour les visiteurs. De là, 2 minutes à pied (depuis la Jubellaan, environ 5 minutes). Vélo ou vélo cargo ? Attachez-le avec les vélos.",
  "practical_info_route": "🗺️ Itinéraire dans Google Maps",
  "route_map_title": "📍 Comment me trouver",
  "findme_button": "Accès & stationnement",
  "findme_title": "Comment me trouver",
  "collection_show": "Voir lesquels",
  "collection_none": "Rien découvert pour l'instant — faites votre premier match !",
  "reviews_title": "⭐ Ce que disent les clients",
  "reviews_summary": "{rating} sur 5 sur Google · {count} avis",
  "reviews_all": "Tous les avis sur Google",
  "reviews_write": "Laisser un avis",
  "book_online_button": "📅 Choisissez votre moment (réserver en ligne)",
  "appt_review_text": "⭐ Satisfait(e) de votre {t} ? Un avis Google aide énormément Beauty &amp; Coffee — cela ne prend qu’une minute.",
  "appt_review_later": "Pas maintenant",
  "hub_title": "📅 Rendez-vous",
  "hub_online": "📅 Réserver en ligne : voyez tout de suite quand je suis libre",
  "hub_note": "📝 Noter un rendez-vous dans mon appli",
  "hub_note_hint": "Noter, c’est un aide-mémoire rien que pour vous : je ne le reçois pas.",
  "book_box_title": "📅 Prendre ce rendez-vous",
  "book_alt_summary": "💬 Plutôt par WhatsApp ou e-mail ?",
  "appt_book_online": "Pas encore de rendez-vous ? Réservez en ligne →",
  "online_gmail_hint": "Avec Gmail, votre rendez-vous arrive directement dans votre agenda.",
  "copy_name_hint": "Vous réservez en ligne ? Copiez le nom de votre soin et collez-le lors de la réservation : je saurai tout de suite ce que vous avez choisi. Par WhatsApp ou e-mail, le nom est déjà dans votre message.",
  "copy_name_last": "Votre dernier match : copiez le nom et collez-le lors de la réservation en ligne.",
  "copy_name_btn": "📋 Copier",
  "ingr_open_reuse": "Seconde vie :",
  "scent_title": "Quel parfum souhaitez-vous ?",
  "scent_hint": "J’ajoute une goutte d’huile essentielle au soin. Choisissez celle que vous préférez, de saison.",
  "scent_usual": "mon parfum habituel",
  "scent_none": "Plutôt sans parfum",
  "scent_fragrance": "Vous avez indiqué une allergie au parfum : je travaille donc sans parfum.",
  "book_scent_line": "Parfum : {s}.",
  "actions_now_label": "En ce moment au salon",
  "appt_prep_title": "À ne pas oublier pour votre rendez-vous",
  "preg_q": "Où en êtes-vous ? (facultatif)",
  "preg_1_3": "0 à 3 mois",
  "preg_4_6": "4 à 6 mois",
  "preg_7_9": "7 à 9 mois",
  "preg_unknown": "stade non précisé",
  "preg_note_late": "Les 3 derniers mois, un massage ordinaire est déconseillé ; un massage spécial grossesse est préférable. Je ne le propose pas moi-même : adressez-vous à un(e) thérapeute qui propose le massage prénatal. Vous êtes la bienvenue ici pour un soin du visage, une manucure ou une pédicure.",
  "book_preg_line": "Enceinte : {s}.",
  "preg_sandra": "Pas de pierres chaudes, cupping, minceur ni enveloppement ; pas de romarin, menthe poivrée, lemongrass ni badiane. Mandarine seulement à partir de 7 mois. Pas de massage prénatal chez toi : réorienter.",
  "oil_use_title": "Comment utiliser cette huile",
  "oil_steam_1": "Vapozone : oui, 1 goutte dans l’un des 2 bacs à arômes (à l’arrière de la tête près de la sortie de vapeur, ou au-dessus du bocal d’eau déminéralisée), jamais dans l’eau elle-même ; yeux fermés. Compresse : 1 goutte dans l’eau de la compresse.",
  "oil_steam_0": "Vapozone ou compresse : non, trop irritante pour le visage et les yeux.",
  "oil_steam_2": "Vapozone : non, ton choix : uniquement pour les pieds.",
  "oil_massage": "Massage : {d} gouttes pour 10 ml d’huile ou de crème de massage, jamais pure sur la peau.",
  "oil_sun": "Phototoxique : pas de soleil ni de banc solaire sur cette peau pendant 12 heures.",
  "oil_foot_1": "Bain de pieds : oui, 2 à 4 gouttes, d’abord mélangées à une cuillère d’huile de base ou de lait de bain (l’huile ne se dissout pas dans l’eau).",
  "oil_foot_2": "Bain de pieds : oui, mais 2 gouttes maximum, d’abord mélangées à une cuillère d’huile de base ou de lait de bain.",
  "oil_foot_0": "Bain de pieds : non, trop irritante dans l’eau chaude.",
  "oil_diffuser": "Diffuseur et pot-pourri : oui.",
  "scent_need_q": "Un souci ? Touchez ce qui vous correspond et je vous conseille le bon parfum.",
  "scent_need_note": "Un parfum détend et prend soin ; il ne remplace pas les soins médicaux.",
  "scent_need_nofit": "Pour {n}, je n’ai pas de parfum adapté à ce soin ; je choisis alors quelque chose de doux.",
  "scent_rec": "conseillé pour",
  "pricelist_actions": "🎁 Offres du moment",
  "inv_action_count": "{n} des {m} produits suivis de cette offre sont épuisés.",
  "inv_action_done": "Les {m} produits suivis de cette offre sont épuisés. Il est temps de l’arrêter : mets soldOut:true pour cette offre dans data.js (ou demande-moi), elle disparaît partout : accueil, tarifs et match.",
  "copy_name_toast": "Copié : collez le nom lors de la réservation.",
  "focus_eyebrow": "Étape 3 · Que cherchez-vous ?",
  "focus_title": "Savez-vous à peu près ce que vous voulez ?",
  "focus_hint": "Choisissez un type de soin et répondez à quelques questions. Je trouverai le soin qui correspond le mieux à vos envies, à votre âge et à la période de l’année.",
  "focus_surprise_title": "Surprenez-moi",
  "focus_surprise_sub": "Je choisis selon mon humeur du jour",
  "focuswish_eyebrow": "Étape 3 · Vos envies",
  "focus_optional": "(facultatif)",
  "focus_need": "Répondez d’abord à la première question.",
  "focus_colours": "Des couleurs dans l’esprit {family} : par exemple {names}. Je vous montre les nuanciers au salon.",
  "focus_fallback": "Le soin qui correspond le mieux à votre envie ne vous convient pas pour l’instant (soleil, âge, allergie ou point de santé). Voici donc un soin sûr pour vous.",
  "acne_derm_note": "Avez-vous une acné douloureuse (boutons profonds, inflammatoires ou nodules) ? Faites-la d’abord examiner par votre médecin généraliste ou un dermatologue : un soin du visage n’est alors pas la bonne première étape.",
  "acne_purple_note": "Pour une peau à imperfections, je travaille avec la ligne violette de Janssen Cosmetics, dans le soin du visage Signature.",

  "why_focus": "Vous avez choisi {cat}, avec comme envie : {answers}. C’est pourquoi {treatment} vous convient le mieux.",
  "focus_advice_title": "Adapté à vos envies",
  "ingr_tab_stock": "📦 Stock",
  "inv_tracked": "Configurés",
  "ingr_tab_protocol": "📋 Protocoles",
  "proto_intro": "Vos propres protocoles : produit et matériel par étape. Vous seule voyez ceci.",
  "proto_for": "Pour :",
  "proto_unlinked": "Appris à l’école, pas (encore) proposé.",
  "proto_result_title": "Uniquement pour toi : protocole",
  "focus_none": "Aucun soin du type choisi ne vous convient pour l’instant (point de santé ou allergie). Voici donc une autre suggestion. Parlons ensemble de ce qui est possible.",
  "inv_btn": "Stock & ventes",
  "inv_intro": "Pour chaque produit, indiquez le nombre d’emballages non ouverts et le nombre d’utilisations par emballage (une estimation est déjà remplie). Touchez « −1 utilisé » après chaque usage, ou enregistrez tout un soin. À ±3 utilisations restantes, un rappel : entamez le suivant ou recommandez. Tout reste sur ce téléphone : faites une sauvegarde de temps en temps.",
  "inv_reorder_title": "À recommander",
  "inv_low_title": "Presque fini dans l’emballage ouvert",
  "inv_nothing": "rien",
  "inv_left_short": "encore ±{n} fois, {u} non ouvert(s) en stock",
  "inv_sales_title": "Ventes ce mois-ci",
  "inv_sales_line": "{n} vendu(s) · {e} €",
  "inv_quick_title": "Soin terminé ? Enregistrez tout d’un coup",
  "inv_quick_choose": "Choisissez le soin…",
  "inv_quick_hint": "Cochez ce que vous avez utilisé. L’appli s’en souvient pour la prochaine fois.",
  "inv_quick_btn": "Enregistrer",
  "inv_quick_done": "✅ {n} produit(s) mis à jour.",
  "inv_untracked": "Pas encore configuré : touchez ⚙️ Modifier.",
  "inv_untracked_short": "pas configuré",
  "inv_status": "📦 {u} non ouvert(s) · emballage ouvert : encore ±{l} sur {p}",
  "inv_sold_n": "{n} vendu(s)",
  "inv_use": "utilisé",
  "inv_sale": "Vendu",
  "inv_in": "reçu",
  "inv_edit": "Modifier",
  "inv_n": "Non ouverts en stock",
  "inv_per": "Utilisations par emballage",
  "inv_left": "Restant dans l’emballage ouvert",
  "inv_price": "Prix de vente",
  "inv_sell_flag": "Je vends aussi ce produit (affiche « Vendu » et un prix de vente)",
  "act_manage": "Gérer les offres (vous seule)",
  "act_manage_intro": "Masquez une offre pour tout le monde, ou réaffichez-la. Elle est mise en ligne aussitôt.",
  "act_hide": "Masquer",
  "act_show": "Afficher",
  "act_hidden": "masquée",
  "act_off_season": "hors saison",
  "act_pub_ok": "✅ Offres mises à jour pour tout le monde.",
  "act_pub_fail": "Mise en ligne impossible ({e}). Votre choix est enregistré sur ce téléphone.",
  "act_pub_nokey": "Saisissez d’abord votre clé GitHub sous Bons cadeaux.",
  "bh_manage": "Gérer les tarifs et offres (vous seule)",
  "bh_done": "Terminé",
  "bh_price": "Prix",
  "bh_time": "Durée",
  "bh_desc": "Description",
  "bh_title": "Titre",
  "bh_delete": "Supprimer",
  "bh_restore": "Rétablir",
  "bh_reset": "Original",
  "bh_new_title": "Nouvelle ligne dans les tarifs",
  "bh_name": "Nom du soin",
  "bh_add": "Ajouter",
  "bh_hidden_title": "Retiré des tarifs",
  "bh_acts_title": "Offres personnelles",
  "bh_act_title": "Titre de l’offre",
  "bh_act_text": "Texte (avec prix ou réduction)",
  "bh_act_until": "Jusqu’au",
  "bh_act_add": "Ajouter l’offre",
  "bh_pub_nokey": "Enregistré sur ce téléphone. Saisissez d’abord votre clé GitHub sous Bons cadeaux pour que vos clients voient le changement.",
  "bh_intro": "Modifiez le prix, la durée ou la description puis quittez le champ : c’est enregistré pour tout le monde. Si vous supprimez une ligne, le match ne propose plus ce soin. Un soin lié à une ligne de tarif reçoit aussi le nouveau prix dans le résultat.",
  "bh_inactive": "Pas actif maintenant (vous seule voyez ceci)",
  "bh_confirm_del": "Retirer « {p} » des tarifs ? Le match ne le proposera plus et les matchs enregistrés indiqueront qu’il n’est plus disponible. Vous pourrez le rétablir.",
  "bh_err": "Indiquez au moins un nom (ou titre) et un prix.",
  "bh_from": "à partir du",
  "pop_title": "Popularité",
  "pop_cat_beh": "Soins",
  "pop_cat_mas": "Massages",
  "pop_cat_gel": "Couleurs de gel",
  "pop_cat_drink": "Boissons",
  "pop_cat_ov": "Autre",
  "pop_p_all": "Tout",
  "pop_p_year": "Cette année",
  "pop_p_90": "90 derniers jours",
  "pop_p_month": "Ce mois-ci",
  "pop_total": "Total sur cette période : {n}",
  "pop_none": "Rien de compté. Touchez ＋1 ci-dessous ou ajoutez un nombre.",
  "pop_more": "{n} autres",
  "pop_log_title": "Compter quelque chose ({n} encore à 0)",
  "pop_backfill": "Ajouter un nombre passé",
  "pop_add": "Ajouter",
  "pop_new_gel": "Nouvelle couleur de gel (nom ou numéro)",
  "pop_new_drink": "Autre boisson",
  "pop_new_ov": "Nouvel élément (p. ex. look maquillage, atelier)",
  "pop_new_btn": "Ajouter à la liste",
  "pop_copy": "Copier le classement",
  "pop_backup": "Copier la sauvegarde",
  "pop_restore": "Restaurer la sauvegarde",
  "pop_restore_file": "Sauvegarde depuis un fichier",
  "pop_seeded": "Chiffres de départ chargés : vos rendez-vous de novembre 2024 à octobre 2026 depuis votre agenda.",
  "pop_seed_prompt": "Collez votre clé d’aperçu (commence par BC-) pour ouvrir les chiffres de départ de votre agenda :",
  "pop_seed_bad": "Cette clé est incorrecte, les chiffres de départ restent fermés.",
  "pop_restore_ask2": "Cela remplace vos compteurs actuels par le contenu du fichier. Continuer ?",
  "pop_note": "Ces compteurs ne sont que sur ce téléphone et ne sont pas publiés. Faites une sauvegarde de temps en temps.",
  "pop_copied": "Copié",
  "pop_copy_manual": "Copiez ce texte :",
  "pop_restore_ask": "Collez votre sauvegarde ici (cela remplace les compteurs actuels) :",
  "pop_restored": "Sauvegarde restaurée",
  "pop_restore_bad": "Ce n’est pas une sauvegarde valide.",
  "pop_save_fail": "L’enregistrement sur ce téléphone a échoué.",
  "pop_empty": "Rien de compté.",
  "ingr_src": "Source de la liste :",
  "ingr_pick_list": "Ou choisissez une allergie dans la liste ({n})",
  "bh_gone": "Plus disponible",
  "bh_gone_hint": "Nous ne proposons plus ce soin. Refaites le match pour autre chose.",
  "ingr_ans_found": "{g} se trouve dans {n} produits",
  "ingr_ans_none": "{g} : introuvable dans les {n} produits avec liste d’ingrédients.",
  "ingr_ans_unknown": "Nous ne connaissons pas encore les ingrédients de {n} produits ; ils ne sont pas vérifiés.",
  "ingr_sum_no": "{n} soin(s) non adapté(s)",
  "ingr_sum_skip": "{n} avec une étape à sauter",
  "ingr_sum_swap": "{n} avec un produit à remplacer",
  "ingr_verdict_no": "Non adapté",
  "ingr_verdict_skip": "Sauter une étape",
  "ingr_verdict_swap": "Remplacer un produit",
  "ingr_replace": "remplacer par :",
  "ingr_skip_step": "sautez cette étape",
  "ingr_core_hint": "pas d’alternative pour un produit essentiel : ne pas faire ce soin",
  "ingr_all_products": "Tous les produits qui en contiennent ({n})",
  "ingr_did_you_mean": "Vouliez-vous dire {g} ? Recherché ainsi.",
  "ingr_unknown_term": "« {q} » n’est pas un groupe d’allergie connu et figure dans aucune liste. Choisissez un groupe ci-dessus ou cherchez le nom international (INCI). Cela ne veut pas dire que c’est sûr.",
  "bh_unused": "je ne l’utilise pas ici",
  "bh_unused_list": "Produits que je n’utilise pas ici ({n})",
  "bh_unused_back": "Rétablir",
  "ingr_open_all": "Tout ouvrir",
  "ingr_close_all": "fermer",
  "ingr_treat_count": "{n} produits · touchez pour ouvrir.",
  "inv_guess": "Estimation : ±{n} utilisations ({d} par usage, d’après vos cours et protocoles). Modifiez librement.",
  "inv_save": "Enregistrer",
  "inv_backup_hint": "Votre stock, vos ventes et dates d’ouverture sont uniquement sur ce téléphone. Téléchargez une sauvegarde de temps en temps (p. ex. sur kDrive) et restaurez-la sur un nouveau téléphone.",
  "inv_backup": "Télécharger la sauvegarde",
  "inv_restore": "Restaurer la sauvegarde",
  "inv_restored": "✅ Sauvegarde restaurée.",
  "inv_bad": "Ce n’est pas une sauvegarde de cette appli.",
  "inv_toast_setup": "Configurez d’abord ce produit via ⚙️ Modifier.",
  "inv_toast_empty": "{p} : plus de stock. Touchez « ＋1 reçu » à la réception.",
  "inv_toast_low_next": "⚠️ {p} : encore ±{n} fois dans cet emballage. Le suivant est prêt.",
  "inv_toast_low_order": "🛒 {p} : encore ±{n} fois et plus d’emballage neuf. Il est temps de recommander !",
  "inv_toast_nosale": "Plus d’emballage non ouvert en stock.",
  "inv_toast_sold": "💶 Vendu : {p}",
  "inv_toast_in": "📦 Reçu : {p}",
  "inv_toast_saved": "Enregistré.",
  "inv_toast_nosave": "Impossible d’enregistrer (stockage plein ou navigation privée ?).",
  "inv_daily": "🛒 {n} produit(s) à recommander : voir 📦 Stock.",
  "allergy_title": "Avez-vous une allergie ? (facultatif)",
  "allergy_hint": "J’en tiendrai compte pour le choix de votre soin et des produits.",
  "allergy_other": "Une autre allergie ? Mentionnez-la lors de la réservation.",
  "allergy_client": "Vous avez indiqué une allergie ({a}). J’en tiens compte et je choisis des produits adaptés.",
  "allergy_swap_title": "Uniquement pour toi : remplacements pour allergie ({a})",
  "allergy_swap_none": "Aucun produit de ce soin ne contient cet allergène.",
  "allergy_use": "prendre",
  "allergy_other": "d’un autre soin, exceptionnellement à cause de l’allergie",
  "allergy_noalt": "pas de remplaçant : passer l’étape ou en parler avant",
  "allergy_unknown": "ingrédients inconnus, vérifier l’étiquette",
  "book_allergy_line": "Allergie : {a}.",
  "price_index_note": "De nouveaux tarifs s'appliquent à partir du 1/01/2027.",
  "online_take_q": "Réservé en ligne ? Ajoutez aussi votre rendez-vous dans l’appli",
  "online_take_btn": "✅ Réservé ? Reprenez votre rendez-vous dans l’appli",
  "online_take_no": "Pas réservé",
  "online_take_hint": "Votre soin est déjà rempli. Recopiez simplement le jour et l’heure de l’e-mail de confirmation de Google. Le rendez-vous est déjà dans votre agenda, inutile de l’ajouter à nouveau.",
  "appt_online_incal": "Déjà dans votre agenda (invitation Google)",
  "reviews_original_lang": "Les avis sont affichés dans la langue dans laquelle ils ont été écrits (néerlandais).",
  "reviews_selection": "Une sélection de mes avis Google, reprise mot pour mot. Tous les avis sont sur Google.",
  "migrate_done": "☕ Bienvenue à la nouvelle adresse ! Votre carte de fidélité a déménagé avec vous.",
  "contact_title": "Des questions ou un retard en route ?",
  "contact_hint": "N'hésitez pas à me contacter — par téléphone, WhatsApp ou e-mail.",
  "footer_ai": "Infos pour assistants IA et lecteurs d’écran",
  "voice_title": "Plutôt à la voix ou avec un assistant IA ?",
  "voice_text": "Enregistrez d’abord mon contact sur votre téléphone. Votre assistant (Google Gemini, Siri, …) pourra ensuite m’appeler ou m’envoyer un message. Par exemple :",
  "voice_ex1": "« Hey Google, envoie un WhatsApp à Beauty & Coffee : je voudrais un rendez-vous pour une pédicure, samedi matin. »",
  "voice_ex2": "« Dis Siri, appelle Beauty & Coffee. »",
  "voice_ex3": "Après ma confirmation : « Ajoute Beauty & Coffee à mon agenda samedi à 10 h. »",
  "voice_save": "Enregistrer mon contact",
  "voice_ai_link": "Toutes les infos pour assistants IA",
  "contact_call": "📞 Appeler",
  "contact_whatsapp": "💬 WhatsApp",
  "contact_mail": "✉️ E-mail",
  "contact_wa_text": "Bonjour Sandra, j'ai une question concernant mon rendez-vous chez Beauty & Coffee :",
  "contact_mail_subject": "Question concernant mon rendez-vous chez Beauty & Coffee",
  "route_map_caption": "🅿️ Garez-vous sur la Jubellaan ou à l'entrée de la Barbarastraat, pas près des maisons (en rouge). Touchez la carte pour l'itinéraire dans Google Maps.",
  "restart_button": "Recommencer",
  "footer_privacy": "Vos photos restent toujours sur votre appareil — 100 % privé.",
  "footer_reset_button": "Effacer mes données locales",
  "footer_legal": "Beauty &amp; Coffee · Barbarastraat 25, 2800 Malines<br>0499 22 19 01 · beautyandcoffeemechelen@gmail.com<br>Numéro d’entreprise 1033.711.875 · exonérée de TVA : les prix sont des prix finaux",
  "reminder_button": "Ajouter un rappel à mon agenda",
  "book_email_button": "📩 Réserver ce rendez-vous par e-mail",
  "book_email_subject": "Réservation - Beauty & Coffee",
  "book_email_body": "Bonjour Sandra,\n\nJe voudrais réserver un rendez-vous pour :\n✨ Soin : {treatment}\n☕ Boisson : {drink}\n\nMes jour et heure préférés : {slots}\n\nCordialement,",
  "book_whatsapp_button": "💬 Réserver ce rendez-vous via WhatsApp",
  "book_whatsapp_text": "Bonjour Sandra ! Je voudrais réserver un rendez-vous pour ✨ {treatment} avec ☕ {drink}. Mes jour et heure préférés sont : {slots}",
  "reminder_ics_title": "Beauty & Coffee — prochain moment",
  "reminder_weeks_label": "Dans combien de semaines souhaitez-vous un rappel ?",
  "reminder_saved_toast": "Rappel téléchargé — ouvrez le fichier pour l'ajouter à votre agenda.",
  "welcome_back_title": "Bon retour ☕ — voici ce que vous avez découvert jusqu'ici :",
  "review_prompt_text": "❤️ Nous espérons que votre moment Beauty & Coffee vous a fait du bien ! Voulez-vous le partager avec d'autres via un avis Google ?",
  "review_prompt_button": "⭐ Écrire un avis",
  "review_prompt_dismiss": "Pas maintenant",
  "stamps_label": "tampons",
  "treatments_discovered_label": "soins découverts",
  "drinks_discovered_label": "boissons découvertes",
  "stamp_card_title": "Ma carte de fidélité",
  "stamp_card_hint": "Au salon, scannez le code QR sur le téléphone de Sandra pour recevoir un tampon.",
  "stamp_mail_used": "Ce code a déjà été utilisé ou est trop ancien.",
  "stamp_mail_invalid": "Ce code n’est pas valable. Vérifiez que vous avez copié le code en entier.",
  "stamp_mail_title": "Code reçu par e-mail ou message ?",
  "stamp_mail_hint": "Saisissez ici une seule fois le code de Sandra, ou ouvrez le lien. Vous recevez 1 tampon.",
  "stamp_mail_ph": "Collez votre code ici",
  "stamp_mail_btn": "Utiliser le code",
  "reward_code_intro": "Donnez ce code de réduction à Sandra (lors de votre rendez-vous ou par message). Il ne fonctionne qu’une fois.",
  "reward_code_copy": "Copier le code",
  "reward_restart_btn": "Remise reçue ? Commencer une nouvelle carte",
  "reward_restart_confirm": "Ne le faites qu'après que Sandra a appliqué votre remise. Votre carte repart de zéro (10 tampons sont retirés) et ce code de remise ne fonctionne plus. Continuer ?",
  "reward_restart_confirm_expired": "Cette récompense a expiré. Votre carte repart de zéro (10 tampons sont retirés). Continuer ?",
  "reward_restart_toast": "Votre carte repart de zéro. Bons tampons !",
  "stamp_card_button": "📷 Scanner le QR du tampon",
  "stamp_confirm_text": "Ajouter un tampon pour cette visite ? Idéalement à faire avec Beauty & Coffee au salon.",
  "collection_title": "Mes découvertes",
  "loyalty_privacy_note": "Ces données sont conservées uniquement sur cet appareil.",
  "reset_confirm_text": "Voulez-vous vraiment effacer tous vos tampons, favoris et découvertes locaux ? Cette action est irréversible.",
  "reset_done_toast": "Vos données locales ont été effacées.",
  "drink_label": "Boisson",
  "treatment_label": "Soin / atelier",
  "with_label": "Avec",
  "block_benefits": "Les bienfaits",
  "block_funfact": "Le saviez-vous ?",
  "block_aftercare": "Consignes précises après le soin",
  "block_homecare": "Soins à domicile recommandés",
  "block_caution": "À noter",
  "block_price": "Tarif au salon",
  "homecare_generic_tip": "Cette catégorie est actuellement épuisée dans notre boutique — n'hésitez pas à demander une alternative adaptée au salon.",
  "homecare_soap_tip_label": "🧼 Savon assorti :",
  "overlay_title": "Mon match Beauty & Coffee ☕✨",
  "overlay_drink_prefix": "Boisson : ",
  "overlay_treatment_prefix": "Soin : ",
  "overlay_tagline": "Where Beauty Meets Coffee",
  "share_text": "Découvrez mon match Beauty & Coffee !",
  "toast_downloaded": "Image téléchargée",
  "toast_share_unsupported": "Le partage n'est pas pris en charge sur cet appareil — l'image a été téléchargée à la place.",
  "toast_camera_denied": "Appareil photo indisponible. Essayez plutôt d'importer une photo.",
  "toast_saved_home": "Match enregistré — à bientôt au salon !",
  "moods": {
   "relax": {
    "title": "Détente et moment pour soi",
    "sub": "Calme, chaleur, vous-même."
   },
   "energetic": {
    "title": "Énergie et mine fraîche",
    "sub": "Net, frais, prêt pour la journée."
   },
   "focus": {
    "title": "Concentration et soin profond",
    "sub": "Du calme pour la peau, du temps pour vous."
   },
   "luxury": {
    "title": "Chouchoutage de luxe et éclat",
    "sub": "Le moment de bien-être complet."
   },
   "group": {
    "title": "En groupe et pédagogique (ateliers)",
    "sub": "Apprendre, déguster, partager."
   }
  },
  "categories": {
   "coffee": {
    "title": "Café",
    "sub": "Origines et mélanges"
   },
   "tea": {
    "title": "Thé et infusions",
    "sub": "En vrac ou en sachet"
   },
   "matcha": {
    "title": "Matcha",
    "sub": "Matcha latte : chaud (aussi au chocolat blanc) ou glacé"
   }
  },
  "temperature": {
   "hot": {
    "title": "Chaud",
    "sub": "Préparé de façon classique"
   },
   "iced": {
    "title": "Glacé",
    "sub": "Frais et rafraîchissant"
   }
  },
  "caffeine": {
   "caff": {
    "title": "Avec caféine",
    "sub": "À pleine puissance"
   },
   "decaf": {
    "title": "Décaféiné / sans caféine",
    "sub": "En douceur"
   }
  },
  "profiles": {
   "kind": {
    "title": "Enfant (jusqu'à 15 ans)",
    "sub": "Manucure enfant + boisson enfant"
   },
   "man": {
    "title": "Homme (16+)",
    "sub": "Soins du visage, des mains, des pieds et épilation"
   },
   "vrouw": {
    "title": "Femme (16+)",
    "sub": "Toute la carte Beauty & Coffee"
   }
  },
  "age": {
   "16-29": "16 – 29 ans",
   "30-44": "30 – 44 ans",
   "45plus": "45 ans et plus"
  },
  "milk": {
   "none": "Sans lait",
   "whole": "Lait entier",
   "oat": "Lait d'avoine",
   "extra": "Lait supplémentaire"
  },
  "extras": {
   "honey": "Miel d'acacia",
   "sugar": "Sucre",
   "cream": "Chantilly",
   "icecream": "Boule de glace à la vanille",
   "biscoff": "Miettes de Biscoff",
   "pumpkin": "Sirop d'épices à la citrouille"
  },
  "kidsdrinks": {
   "water": "Eau plate",
   "chocolate": "Chocolat chaud (Nesquik)"
  },
  "filters": {
   "none": "Aucun",
   "glow": "Éclat",
   "warm": "Chaud",
   "bw": "Noir et blanc",
   "vintage": "Vintage",
   "cartoon": "Manga",
   "mangacolor": "Manga couleur"
  }
 },
 "treatments": {
  "expressuseup": {
   "benefits": "Le même coup d’éclat rapide et complet que l’Express (nettoyage, nettoyage en profondeur, masque et crème de jour) à prix doux, avec des produits de qualité de ma gamme précédente : Bio Balance, Guinot, Dr. Renaud et Safety4You. Jusqu’à épuisement du stock.",
   "funfact": "Même un soin court aide : une peau propre absorbe mieux les actifs d’un masque et d’une crème de jour.",
   "aftercare": "Utilisez un SPF chaque jour pendant les prochains jours, buvez suffisamment d’eau et laissez votre peau se reposer pendant les 24 premières heures, sans maquillage lourd."
  },
  "expressfacial": {
   "benefits": "Un rafraîchissement rapide mais complet : nettoyage, nettoyage en profondeur, masque crème et crème de jour — idéal quand vous manquez de temps mais voulez une peau fraîche.",
   "funfact": "Même un soin court aide : une peau propre absorbe mieux les actifs d'un masque et d'une crème de jour.",
   "aftercare": "Utilisez un SPF chaque jour pendant les prochains jours, buvez suffisamment d'eau et laissez votre peau se reposer autant que possible pendant les 24 premières heures, sans maquillage lourd."
  },
  "bridaltrial": {
   "benefits": "Une séance d'essai détendue pour créer ensemble votre look de mariée : nous testons les couleurs, la tenue et le style, pour être sûre du résultat le grand jour.",
   "funfact": "Il vaut mieux prévoir l'essai quelques semaines avant le mariage — vous pouvez ainsi voir le look en photo et à la lumière du jour.",
   "aftercare": "Démaquillez-vous soigneusement le soir avec un nettoyant doux, puis appliquez une crème hydratante."
  },
  "bridalpackage": {
   "benefits": "Le forfait complet : une séance d'essai pour créer votre look et le maquillage le jour même du mariage, pour que chaque détail soit parfait.",
   "funfact": "Le maquillage minéral est léger et respirant, il reste donc confortable même pendant une longue journée de mariage.",
   "aftercare": "Démaquillez-vous soigneusement le soir avec un nettoyant doux, puis appliquez une crème hydratante."
  },
  "weddingguest": {
   "benefits": "Un maquillage soigné pour la maman, le témoin, la demoiselle d'honneur ou l'invitée le jour du mariage — harmonisé avec le look de la mariée.",
   "funfact": "Pour un petit groupe le même jour, nous faisons un planning pour que chacune soit prête à temps et détendue.",
   "aftercare": "Démaquillez-vous soigneusement le soir avec un nettoyant doux, puis appliquez une crème hydratante."
  },
  "browtint": {
   "benefits": "La coloration des poils de sourcils pour un regard plus fourni et mieux défini — sans crayon tous les jours.",
   "funfact": "Les poils de sourcils clairs ou gris deviennent visibles grâce à la teinture, ce qui donne des sourcils plus fournis.",
   "aftercare": "Ne mouillez pas vos sourcils pendant les 24 premières heures, évitez sauna et vapeur, et n'utilisez pas de gommage sur cette zone.",
   "caution": "Pour une première coloration, il est préférable de faire un test cutané 48 heures avant pour exclure une réaction allergique."
  },
  "browshaping": {
   "benefits": "Nous mesurons vos sourcils selon votre visage (mapping), puis nous les mettons joliment en forme par épilation.",
   "funfact": "Avec le brow mapping, nous déterminons le début, le point le plus haut et la fin du sourcil à partir du nez, de la pupille et du coin de l'œil.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "lashtint": {
   "benefits": "La teinture des cils pour un regard plus intense, même sans mascara — pratique en vacances, pour le sport ou une semaine chargée.",
   "funfact": "Les pointes des cils sont souvent plus claires que la base ; la teinture les fait paraître soudain plus longs.",
   "aftercare": "Ne mouillez pas vos cils pendant les 24 premières heures, ne vous frottez pas les yeux et évitez sauna et vapeur.",
   "caution": "Pour une première coloration, il est préférable de faire un test cutané 48 heures avant pour exclure une réaction allergique."
  },
  "manicureexpress": {
   "benefits": "Des mains soignées en peu de temps : coupe, limage, soin des cuticules et crème nourrissante pour les mains.",
   "funfact": "Un ongle pousse en moyenne d'environ 3 millimètres par mois — le renouvellement complet d'un ongle prend donc plusieurs mois.",
   "aftercare": "Hydratez vos mains et vos cuticules chaque jour et portez des gants pour la vaisselle ou le ménage."
  },
  "kin": {
   "benefits": "Un menton lisse, rapidement et proprement — sans rasoir ni pince.",
   "funfact": "Les poils du menton peuvent devenir plus visibles avec les variations hormonales ; une épilation régulière permet de les maîtriser.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "bovenlip": {
   "benefits": "Une lèvre supérieure lisse avec un résultat qui dure des semaines.",
   "funfact": "La peau au-dessus de la lèvre est fine et sensible ; c'est pourquoi nous utilisons ici une cire douce ou le threading.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "wenkbrauwontharing": {
   "benefits": "Votre forme de sourcils actuelle nettoyée avec soin — pour un regard soigné sans changer la forme.",
   "funfact": "Le threading est une technique d'épilation ancestrale avec un fil de coton torsadé, sans cire sur la peau.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "schouders": {
   "benefits": "Des épaules lisses et soignées — pratique en combinaison avec une épilation du dos.",
   "funfact": "Après des séances répétées, les poils des épaules repoussent souvent plus fins.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "borstbuik": {
   "benefits": "Le torse et le ventre lisses et soignés en une seule séance, avec un résultat qui dure des semaines.",
   "funfact": "Traiter les deux ensemble revient moins cher que séparément, et votre peau n'a besoin de récupérer qu'une seule fois.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "volledigebenen": {
   "benefits": "Des jambes lisses pendant des semaines, de la cheville à la cuisse.",
   "funfact": "Après plusieurs séances d'épilation, les poils repoussent souvent plus fins et plus clairsemés.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "harmonizingback": {
   "benefits": "Un court moment de soin pour votre dos : un gommage et un massage pour une peau douce et lisse et des muscles détendus.",
   "funfact": "Le dos est une zone difficile à atteindre soi-même — c'est pourquoi la peau y reçoit souvent le moins de soins.",
   "aftercare": "Buvez suffisamment d'eau et appliquez une lotion nourrissante sur votre dos les jours suivants."
  },
  "teambeauty": {
   "benefits": "Un forfait exclusif pour votre équipe ou groupe d'amis : un atelier approfondi au choix (soin du visage avec retouche maquillage, maquillage beauté ou threading), un bar à specialty coffee, une boisson de bienvenue, des bouchées sucrées et salées, un affogato et une attention luxueuse pour chacun.",
   "funfact": "Affogato signifie « noyé » en italien : une boule de glace vanille arrosée d'un espresso chaud — ou chez nous aussi de matcha.",
   "aftercare": "Inscrivez-vous au moins 1 semaine à l'avance. Après un soin du visage, utilisez de préférence un SPF chaque jour."
  },
  "teamcoffee": {
   "benefits": "Un forfait exclusif autour du café : un atelier café approfondi au choix (Dégustation Specialty Coffee Base ou Approfondie), un bar à specialty coffee, une boisson de bienvenue, des bouchées sucrées et salées et un affogato.",
   "funfact": "Le specialty coffee est un café noté au moins 80 sur 100 par des dégustateurs certifiés.",
   "aftercare": "Inscrivez-vous au moins 1 semaine à l'avance. Ensuite, notez votre café et votre méthode préférés pour la maison."
  },
  "cateye": {
   "benefits": "Apprenez à créer vous-même un superbe effet magnétique « Cat Eye » sur vos ongles, avec tous les vernis professionnels, aimants et lampes UV/LED — ainsi que specialty coffee/thé et douceurs maison. Choisissez parmi 9 teintes magnétiques : les Pink Gellac Galactic Gemstones (Sunstone Gold, Majestic Amethyst, Starlit Silver, Ethereal Topaz, Divine Quartz — sans HEMA) et la gamme Cobra Galaxy (Apollo, Galileo, Comet, Cupid).",
   "funfact": "Le vernis gel cat eye contient de fines particules métalliques ; un aimant les aligne, ce qui crée ce reflet lumineux typique.",
   "aftercare": "Appliquez chaque jour de l'huile pour cuticules et faites toujours retirer le vernis gel par un professionnel (soak-off) — ne l'arrachez jamais.",
   "caution": "Max. 2 participantes. Vos ongles doivent être totalement libres de vernis, vernis gel ou ongles en gel au début."
  },
  "hotstone": {
   "benefits": "Un massage du corps profondément relaxant avec des pierres chaudes qui glissent sur la peau, combiné à des techniques de massage manuelles — un moment pour vous relâcher complètement.",
   "funfact": "Les pierres sont généralement en basalte, une roche volcanique qui garde longtemps la chaleur — c'est pourquoi le massage reste agréablement chaud.",
   "aftercare": "Buvez davantage d'eau pendant les premières 24 heures, évitez une douche chaude ou le sauna juste après, et prenez le temps de vous reposer."
  },
  "cupping": {
   "benefits": "Un massage intensif où des ventouses sont utilisées localement en combinaison avec des techniques de massage manuelles, par exemple sur le dos, les épaules, les bras ou les jambes. Aussi agréable en cas de grippe ou de rhume léger ou débutant (sans fièvre) : les ventouses sur le haut du dos et la poitrine soutiennent la respiration et procurent une sensation de chaleur.",
   "funfact": "Les célèbres « marques de ventouses » sont dues à l'aspiration que les ventouses exercent sur la peau — plus la marque est foncée, plus la réaction locale a été intense. C'est pourquoi nous traitons toujours des zones ciblées, jamais le corps entier en une seule fois.",
   "caution": "Les ventouses ne conviennent pas en cas de fièvre, de maladie de peau contagieuse, d'ulcère à l'estomac ou à l'intestin, de maladie cardiaque ou d'insuffisance pondérale — prévenez-nous à l'avance si l'un de ces cas vous concerne. L'exposition au soleil est possible après un massage aux ventouses localisé.",
   "aftercare": "Certaines personnes se sentent assez fatiguées et un peu sensibles après les ventouses — comme après un entraînement intense. Il vaut mieux ne rien prévoir ensuite : rentrez directement chez vous, évitez le travail et les courses, et accordez-vous du repos. N'exposez pas non plus tout de suite la peau traitée à une douche ou un bain chaud ou froid. Buvez suffisamment d'eau, utilisez éventuellement de l'huile d'arnica contre les bleus, et sachez que les marques peuvent rester visibles environ 7 jours — bon à savoir avant un moment en maillot de bain, un mariage ou une séance photo. Pour un entretien durable, une séance toutes les 3 à 6 semaines est recommandée."
  },
  "cuppingpeeling": {
   "benefits": "Un soin complet pour une zone du corps choisie : un peeling corporel et un Thermo Body Pack, suivis d'un massage intensif aux ventouses. Peel → Wrap → Cup → Coffee.",
   "funfact": "Comme les ventouses constituent un soin intensif, le corps entier n'est pas traité en une seule séance. Une autre zone du corps peut, si cela convient, être traitée lors d'un rendez-vous ultérieur — le choix de la zone et du parcours est discuté lors de l'entretien préalable.",
   "caution": "Les ventouses ne conviennent pas en cas de fièvre, de maladie de peau contagieuse, d'ulcère à l'estomac ou à l'intestin, de maladie cardiaque ou d'insuffisance pondérale — prévenez-nous à l'avance si l'un de ces cas vous concerne. Vous prévoyez une exposition au soleil après ce soin ? Nous vous déconseillons alors le peeling en raison de la sensibilité accrue de la peau.",
   "aftercare": "Certaines personnes se sentent assez fatiguées et un peu sensibles après les ventouses — comme après un entraînement intense. Il vaut mieux ne rien prévoir ensuite : rentrez directement chez vous, évitez le travail et les courses, et accordez-vous du repos. N'exposez pas non plus tout de suite la peau traitée à une douche ou un bain chaud ou froid. Évitez en outre, pendant les 24 à 48 premières heures, le soleil direct, les bancs solaires et les saunas sur la zone traitée — utilisez ensuite un SPF élevé. Buvez suffisamment d'eau, utilisez éventuellement de l'huile d'arnica contre les bleus, et sachez que les marques peuvent rester visibles environ 7 jours — bon à savoir avant un moment en maillot de bain, un mariage ou une séance photo."
  },
  "swedish": {
   "benefits": "Un massage complet et relaxant de tout le corps, avec de l'attention pour chaque zone — l'intensité s'adapte à votre préférence.",
   "funfact": "Le massage suédois combine cinq mouvements classiques et constitue la base de la plupart des techniques de massage occidentales.",
   "aftercare": "Buvez beaucoup d'eau pendant les premières 24 heures, évitez les repas copieux juste après le massage et prévoyez des moments de repos."
  },
  "swedishbackneck": {
   "benefits": "Un massage relaxant avec une attention particulière pour le dos, la nuque et les épaules — idéal dès que vous avez besoin d'un moment de calme.",
   "funfact": "Ce massage plus court se concentre volontairement sur les zones où s'accumulent le plus de tensions — idéal quand un massage complet n'est pas (encore) envisageable, par exemple pendant la grossesse.",
   "aftercare": "Buvez suffisamment d'eau après le massage et prenez le temps de bouger doucement ensuite."
  },
  "swedishlegs": {
   "benefits": "Un massage relaxant pour des jambes et des pieds fatigués ou lourds.",
   "funfact": "Rester longtemps debout ou assis favorise l'accumulation de liquide dans le bas des jambes — un massage ciblé aide à relancer la circulation.",
   "aftercare": "Si possible, gardez les jambes légèrement surélevées un moment après le massage et buvez suffisamment d'eau."
  },
  "backwrap": {
   "benefits": "Un enveloppement du dos soignant avec un peeling rafraîchissant, un enveloppement aux algues revitalisant et un massage.",
   "funfact": "Un enveloppement corporel associe la chaleur à des actifs, ce qui aide la peau à mieux les absorber.",
   "aftercare": "Vous pouvez vous doucher normalement une fois de retour chez vous — buvez simplement assez d'eau et hydratez la peau chaque jour."
  },
  "manipedispa": {
   "benefits": "Des mains et des pieds soignés en une seule séance, avec une touche SPA extra relaxante.",
   "funfact": "Des manucures et pédicures régulières améliorent non seulement l'aspect, mais aussi la santé des ongles à long terme.",
   "aftercare": "Vous choisissez un vernis gel ou du gel de construction (BIAB) ? Vos ongles sont secs et à l'épreuve des traces immédiatement ! Pour un vernis classique, comptez 2 heures (mains) ou 4 heures (pieds dans des chaussures fermées) de séchage complet. Appliquez chaque jour de l'huile pour cuticules pour un résultat optimal."
  },
  "browlift": {
   "benefits": "Un regard ouvert et éveillé sans coiffage quotidien — les poils des sourcils restent en place pendant des semaines.",
   "funfact": "Un brow lift utilise la même technique qu'un lash lift, mais appliquée aux sourcils.",
   "aftercare": "Gardez les sourcils secs pendant 24 heures et évitez les démaquillants à base d'huile sur la zone des sourcils pendant les 48 premières heures.",
   "caution": "Pour un premier brow lift, il est préférable de faire un test cutané 48 heures avant. Pas dans les 3 jours après un henné, sur peau irritée, ni pendant la grossesse ou l’allaitement."
  },
  "hennabrows": {
   "benefits": "Des sourcils à l'aspect plus fourni, avec une intensité de couleur naturelle qui dure des semaines.",
   "funfact": "Le henné colore non seulement les poils, mais aussi la peau en dessous, pour un effet encore plus dense.",
   "aftercare": "Gardez les sourcils secs pendant 24 heures et évitez les gommages ou peelings autour des sourcils pendant 3 jours.",
   "caution": "Pour un premier henné, il est préférable de faire un test cutané 48 heures avant pour exclure une réaction allergique."
  },
  "lashlift": {
   "benefits": "Des cils recourbés et plus foncés sans mascara — un gain de temps dans votre routine matinale.",
   "funfact": "L'effet d'un lash lift dure en moyenne un cycle complet de pousse des cils, soit environ 6 à 8 semaines.",
   "aftercare": "Gardez les cils complètement secs pendant les 24 premières heures et évitez le démaquillant à base d'huile.",
   "caution": "Pour un premier rehaussement de cils, il est préférable de faire un test cutané 48 heures avant. Les lentilles sont retirées pendant le soin."
  },
  "glammakeup": {
   "benefits": "Un look prêt pour les photos et la fête, adapté à votre occasion et à votre type de peau.",
   "funfact": "Le maquillage glamour professionnel utilise des techniques de superposition pour que le look tienne toute la soirée.",
   "aftercare": "Démaquillez-vous soigneusement le soir avec un nettoyant doux et hydratez la peau avant de dormir."
  },
  "hydrapeel": {
   "benefits": "Un peeling soignant pour un teint terne ou fatigué et un teint irrégulier.",
   "funfact": "Votre peau a une véritable fonction de barrière : elle limite au minimum la perte d'humidité et empêche les substances nocives de pénétrer.",
   "aftercare": "Utilisez un SPF 50 chaque jour pendant 7 jours, évitez l'exposition au soleil pendant 14 jours et n'utilisez pas de gommage pendant 48 heures."
  },
  "signaturefacial": {
   "benefits": "Un soin du visage complet, avec attention pour le nettoyage, l'état de la peau, les soins et la détente.",
   "funfact": "Saviez-vous que votre peau se renouvelle en permanence ? Environ toutes les 4 semaines, vous avez un épiderme entièrement neuf.",
   "aftercare": "Utilisez un SPF 50 chaque jour pendant 7 jours et buvez suffisamment d'eau pour soutenir l'effet purifiant."
  },
  "fillme": {
   "benefits": "Apporte l'acide hyaluronique en profondeur dans la peau pour un effet repulpant et rajeunissant.",
   "funfact": "Le soin utilise des micro-aiguilles plus fines qu'un cheveu pour administrer le sérum efficacement.",
   "aftercare": "Évitez de vous maquiller pendant les 24 premières heures et restez à l'écart du soleil et du sauna pendant 48 heures. L'application quotidienne d'une crème solaire SPF 50 est essentielle pour bien protéger votre peau tout juste rafraîchie."
  },
  "equilibrepurete": {
   "benefits": "Un soin du visage purifiant pour les peaux à imperfections, points noirs, pores dilatés ou boutons : un exfoliant chauffant, un masque purifiant à l’argile et un sérum crème qui matifie et unifie le teint.",
   "funfact": "Frotter stimule la production de sébum : nettoyez une peau à imperfections en douceur et séchez-la en tamponnant.",
   "aftercare": "Utilisez chaque jour un SPF 50 pendant 7 jours, ne pressez rien et évitez les gommages pendant 48 heures."
  },
  "fruitacid": {
   "benefits": "Un peeling professionnel aux acides de fruits, visant un teint plus frais et plus uniforme.",
   "funfact": "L'épiderme se compose de pas moins de 4 à 5 fines sous-couches — les zones très sollicitées, comme la paume des mains, ont même une couche supplémentaire.",
   "aftercare": "Utilisez un SPF 50 chaque jour pendant 7 jours, évitez l'exposition au soleil pendant 14 jours et n'utilisez pas de produits actifs pendant 48 heures."
  },
  "liftsummere": {
   "benefits": "Un soin complet pour une peau présentant des signes visibles de vieillissement et une perte de fermeté.",
   "funfact": "Sous votre peau se trouve l'hypoderme, qui agit comme un véritable « amortisseur » — cette couche de graisse absorbe les chocs extérieurs et donne de la structure.",
   "aftercare": "Utilisez un SPF chaque jour, buvez suffisamment d'eau et évitez un maquillage épais pendant les 24 premières heures."
  },
  "detoxback": {
   "benefits": "Un soin complet du dos avec nettoyage en profondeur, soin des imperfections, un enveloppement nourrissant et un massage relaxant.",
   "funfact": "Le dos est l'une des zones les plus difficiles à soigner soi-même — une raison de plus pour un soin en salon.",
   "aftercare": "Portez de préférence des vêtements amples pendant les 24 premières heures. Vous pouvez vous doucher normalement une fois de retour chez vous."
  },
  "antiagefacial": {
   "benefits": "Un soin botanique complet du visage pour une peau présentant des signes visibles de vieillissement.",
   "funfact": "La couche basale contient aussi des mélanocytes — les cellules pigmentaires qui déterminent la couleur de votre peau et jouent un rôle dans son évolution au fil du temps.",
   "aftercare": "Utilisez un SPF 50 chaque jour pendant 7 jours et démaquillez-vous soigneusement le soir."
  },
  "harmonizingbody": {
   "benefits": "Un soin du corps soignant avec peeling et massage pour une peau rugueuse, sèche ou irrégulière — également agréable comme soin supplémentaire après l'épilation.",
   "funfact": "Ce soin combine exfoliation, massage et masque en une seule séance continue.",
   "aftercare": "Buvez beaucoup d'eau pendant les premières 24 heures et hydratez la peau chaque jour avec une lotion pour le corps."
  },
  "fullbodywrap": {
   "benefits": "Un rituel complet pour le corps avec un peeling rafraîchissant, un enveloppement aux algues revitalisant et un massage — un moment pour ralentir complètement.",
   "funfact": "Un enveloppement corps entier est souvent combiné à de la chaleur pour aider les actifs à pénétrer plus profondément.",
   "aftercare": "Vous pouvez vous doucher normalement une fois de retour chez vous — buvez simplement davantage d'eau le premier jour."
  },
  "makeupworkshop": {
   "benefits": "Un atelier privé amusant où vous apprenez à vous maquiller joliment et pratiquement — avec un copieux assortiment de douceurs fraîches Beauty & Coffee et, pour finir, un affogato à la glace vanille.",
   "funfact": "Les participants repartent avec une liste de produits personnelle adaptée à leur type de peau.",
   "aftercare": "Aucun soin particulier nécessaire — nettoyez la peau comme d'habitude en fin de journée."
  },
  "facialworkshop": {
   "benefits": "Découvrez une routine de soin simple et apprenez à finaliser ensuite votre look avec une jolie retouche maquillage.",
   "funfact": "Vous repartez avec l'ordre exact des produits qui convient le mieux à votre peau, et des conseils personnalisés pour commencer tout de suite votre nouvelle routine à la maison.",
   "aftercare": "Utilisez un SPF chaque jour après un soin du visage et hydratez bien votre peau le soir."
  },
  "tastingbasic": {
   "benefits": "Apprenez les bases de la dégustation de café : reconnaître l'arôme, l'acidité et l'arrière-goût.",
   "funfact": "Nos grains de spécialité changent régulièrement : vous dégustez ceux que nous avons en stock.",
   "aftercare": "Aucun soin nécessaire — n'hésitez pas à savourer une autre tasse ensuite."
  },
  "tastingadvanced": {
   "benefits": "Plongez plus profondément dans la comparaison des origines et les méthodes d'extraction, comme un vrai barista.",
   "funfact": "Vous goûterez les mêmes grains préparés en V60, en French Press et à la cafetière moka pour sentir la différence.",
   "aftercare": "Aucun soin nécessaire — notez votre méthode d'extraction préférée pour chez vous."
  },
  "baristaworkshop": {
   "benefits": "Apprenez à préparer de délicieux espressos, boissons à base d'espresso et cafés lents à la maison, avec notamment un V60, une French Press, un Phin et une cafetière moka.",
   "funfact": "Un latte art parfait commence par un lait vapeur à la texture de microfoam exacte.",
   "aftercare": "Aucun soin nécessaire — n'hésitez pas à vous entraîner chez vous sur votre propre machine à espresso."
  },
  "manicure": {
   "benefits": "Coupe, limage, soin des cuticules, polissage, soin du pourtour des ongles et massage des mains.",
   "funfact": "Un soin régulier des cuticules prévient à terme les envies et les cuticules sèches.",
   "aftercare": "Vous choisissez un vernis gel ou du gel de construction (BIAB) ? Vos ongles sont secs et à l'épreuve des traces immédiatement ! Pour un vernis classique, comptez 2 heures (mains) de séchage complet. Appliquez chaque jour de l'huile pour cuticules pour un résultat optimal."
  },
  "pedicureexpress": {
   "benefits": "Une pédicure de base pour des ongles et un pourtour d'ongles soignés — coupe, limage, nettoyage du pourtour des ongles et crème pour les pieds.",
   "funfact": "Cette version omet volontairement l'élimination des callosités et le massage — idéale quand vous voulez des pieds présentables rapidement, sans soin complet.",
   "aftercare": "Hydratez régulièrement vos pieds et vos cuticules, surtout que cette version ne comprend pas le traitement des callosités."
  },
  "pedicure": {
   "benefits": "Une pédicure complète avec attention pour les ongles, le pourtour des ongles, les cuticules, les callosités et la détente.",
   "funfact": "Éliminer les callosités n'est pas qu'esthétique — cela prévient aussi les points de pression en marchant.",
   "aftercare": "Vous choisissez un vernis gel ou du gel de construction (BIAB) ? Vos ongles sont secs et à l'épreuve des traces immédiatement ! Pour un vernis classique, comptez 4 heures (pieds dans des chaussures fermées) de séchage complet. Appliquez chaque jour de l'huile pour cuticules pour un résultat optimal."
  },
  "slimmassage": {
   "benefits": "Un massage ferme du corps qui travaille d'abord autour des zones ganglionnaires puis applique des techniques de massage plus profondes sur les zones du corps souhaitées — axé sur le soin de la peau et les contours du corps dans le cadre du protocole de massage enseigné.",
   "funfact": "Cette technique de massage combine des prises fermes et des directions de mouvement spécifiques pour un effet raffermissant.",
   "aftercare": "Buvez davantage d'eau pendant les premières 24 heures pour favoriser l'élimination des déchets."
  },
  "oksel": {
   "benefits": "Des semaines d'aisselles douces et lisses sans rasage quotidien.",
   "funfact": "La cire arrache le poil à la racine : la repousse est donc plus lente et plus douce qu'avec le rasage.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, le déodorant, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "been": {
   "benefits": "Des semaines de jambes lisses, avec une repousse plus fine et plus lente qu'avec le rasage.",
   "funfact": "Après plusieurs séances d'épilation à la cire, les poils repoussent souvent plus fins et plus clairsemés.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "rug": {
   "benefits": "Un dos lisse et soigné, sans la corvée de raser soi-même une zone difficile d'accès.",
   "funfact": "Le dos est l'une des zones d'épilation à la cire les plus demandées par les hommes avant l'été.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "buik": {
   "benefits": "Un ventre lisse aux résultats durables et à la repousse plus fine.",
   "funfact": "La peau du ventre est plus sensible, c'est pourquoi nous utilisons ici une cire extra douce.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  },
  "borst": {
   "benefits": "Un torse soigné et lisse, avec des résultats qui durent des semaines.",
   "funfact": "Comme pour le dos, les poils repoussent souvent plus fins après des soins répétés.",
   "aftercare": "Évitez l'exposition directe au soleil, les bancs solaires, les vêtements serrés, les douches chaudes et les saunas pendant les 24 à 48 premières heures. Appliquez toujours une crème solaire à haute protection (SPF 50) sur les zones exposées pour prévenir les rougeurs et l'hyperpigmentation."
  }
 },
 "kid": {
  "benefits": "Un soin sûr et adapté aux enfants pour les petites mains, accompagné d'une boisson.",
  "funfact": "Nous utilisons un vernis peel-off spécialement conçu pour les enfants — après quelques jours, ils peuvent retirer eux-mêmes la couche d'un seul morceau.",
  "aftercare": "Pas besoin d'acétone ni de dissolvant — laissez d'abord bien sécher le vernis, ensuite il se retire simplement à la main."
 },
 "sunTip": "<br><br>⚠️ <strong>Conseil solaire :</strong> évitez le soleil direct ou le solarium pendant 24 heures après l'épilation, puis utilisez un SPF élevé pour prévenir les rougeurs et les taches pigmentaires.",
 "products": {
  "facial": {
   "label": "Soins du visage",
   "usage": {
    "cleanser": "Matin et soir, répartissez sur le visage, le cou et le décolleté. Massez et rincez à l'eau tiède.",
    "tonic": "Après le nettoyage, appliquez sur un disque de coton et passez sur le visage, le cou et le décolleté. Ne pas rincer.",
    "facerub": "1 à 2 fois par semaine, massez sur une peau propre et humide (en évitant le contour des yeux) puis rincez.",
    "serum": "Matin et/ou soir, appliquez quelques gouttes sous votre crème de jour ou de nuit.",
    "hydracream": "Matin et/ou soir, appliquez sur le visage, le cou et le décolleté après le sérum.",
    "mask": "1 à 2 fois par semaine, appliquez généreusement, laissez poser 10 à 15 minutes puis rincez.",
    "fillme": "Une fois toutes les 2 semaines. Remplissez l'applicateur à micro-aiguilles avec l'ampoule d'acide hyaluronique et tamponnez délicatement sur le visage.",
    "hyalift": "Chaque jour, matin et/ou soir, appliquez quelques gouttes avant votre crème de jour ou de nuit."
   }
  },
  "eye": {
   "label": "Soins des yeux",
   "usage": {
    "eyegel": "Matin et soir, tapotez délicatement une petite quantité autour du contour des yeux avec l'annulaire."
   }
  },
  "body": {
   "label": "Soins du corps",
   "usage": {
    "bodymoist": "Chaque jour après la douche, appliquez sur le corps et massez.",
    "bust": "Chaque jour, appliquez sur la poitrine et le décolleté avec des mouvements circulaires vers le haut."
   }
  },
  "hand": {
   "label": "Mains et ongles",
   "usage": {
    "handcream": "Plusieurs fois par jour, surtout après le lavage, massez — également sur les cuticules.",
    "gerlasan": "Appliquez chaque jour et après chaque contact avec l'eau, en faisant bien pénétrer."
   }
  },
  "foot": {
   "label": "Soins des pieds",
   "usage": {
    "gehwol": "1 à 2 fois par jour, massez les pieds et entre les orteils, idéalement après un bain de pieds."
   }
  },
  "sun": {
   "label": "Protection solaire",
   "usage": {
    "spf50": "Appliquez généreusement sur le visage et la peau exposée 20 minutes avant l'exposition au soleil. Renouvelez régulièrement."
   }
  },
  "soap": {
   "label": "Savons artisanaux",
   "usage": {
    "geitenmelk": "Savon nourrissant pour peau sèche — à utiliser chaque jour sous la douche ou pour la toilette.",
    "aloevera": "Savon apaisant, idéal après l'épilation ou pour les peaux sensibles.",
    "syndet": "Variante sans savon et sans parfum, spécialement formulée pour les peaux sensibles.",
    "komkommer": "Rafraîchissant et apaisant, parfait pour la peau après l'exposition au soleil ou l'épilation.",
    "amandelmelk": "Savon nourrissant qui adoucit la peau sèche — convient à un usage quotidien.",
    "paleale": "Savon nettoyant artisanal aux antioxydants issus des ingrédients de brassage de la bière.",
    "koffie": "Savon légèrement exfoliant — un accord parfait avec votre moment Beauty & Coffee.",
    "matcha": "Gommage exfoliant qui illumine la peau — à utiliser 1 à 2 fois par semaine."
   }
  }
 },
 "kidsDrinks": {
  "water": "Eau plate",
  "chocolate": "Chocolat chaud (Nesquik)"
 },
 "slots": {
  "za-vm": "Samedi matin",
  "za-nm": "Samedi après-midi",
  "za-av": "Samedi soir",
  "zo-vm": "Dimanche matin",
  "zo-nm": "Dimanche après-midi",
  "zo-av": "Dimanche soir"
 },
 "actions": {
  "grabbelton": {
   "title": "Tonneau à surprises",
   "text": "Vous dépensez 75 € ou plus lors du même rendez-vous ? Vous pouvez alors piocher une fois dans le tonneau à surprises. Dans la limite des stocks disponibles."
  }
 },
 "price": {
  "facial": {
   "title": "Soins du visage",
   "items": [
    [
     "Express gelaatsverzorging",
     "Soin du visage express",
     "Nettoyage, nettoyage en profondeur, masque crème & crème de jour.",
     null
    ],
    [
     "Express gelaatsverzorging – opgebruikactie",
     "Soin du visage express – offre spéciale",
     "Comme l’Express, avec des produits Bio Balance, Guinot, Dr. Renaud ou Safety4You. Jusqu’à épuisement du stock.",
     null
    ],
    [
     "Signature gelaatsverzorging",
     "Soin du visage Signature",
     "Soin complet avec massage ; convient aussi aux peaux sensibles.",
     null
    ],
    [
     "Fill Me Micro Infusie Treatment",
     "Fill Me Micro Infusion Treatment",
     "Nettoyant, tonique, Fill Me Serum, masque, masque LED & protection UV.",
     null
    ],
    [
     "Guinot Équilibre Pureté",
     "Guinot Équilibre Pureté",
     "Soin purifiant pour les imperfections, points noirs et pores dilatés.",
     null
    ],
    [
     "Fruitzurenpeeling 4/26 Dr. Renaud",
     "Peeling aux acides de fruits 4/26 Dr. Renaud",
     "Pour un teint plus uniforme. Uniquement de septembre à mars.",
     null
    ],
    [
     "Huidvernieuwende Hydra Peeling pH",
     "Hydra Peeling pH régénérant",
     "Pour un teint éclatant et plus uniforme.",
     null
    ],
    [
     "Lift Summum",
     "Lift Summum",
     "Pour une peau à l'aspect plus ferme, avec massage et masque visage.",
     null
    ],
    [
     "Anti-Age",
     "Anti-âge",
     "Soin anti-âge avec ampoule, massage et masque.",
     null
    ]
   ]
  },
  "facial-extra": {
   "title": "Suppléments pour votre soin du visage",
   "items": [
    [
     "Handpeeling & -massage",
     "Gommage & massage des mains",
     null,
     null
    ],
    [
     "LED-therapie",
     "Thérapie LED",
     null,
     null
    ],
    [
     "Ontharing wenkbrauwen",
     "Épilation des sourcils",
     null,
     null
    ],
    [
     "Ampul / serum",
     "Ampoule / sérum",
     null,
     null
    ],
    [
     "Peel-off masker",
     "Masque peel-off",
     null,
     null
    ],
    [
     "Collageenvliesmasker",
     "Masque en tissu au collagène",
     null,
     null
    ],
    [
     "Anti-aging paraffinemasker",
     "Masque à la paraffine anti-âge",
     null,
     null
    ],
    [
     "Hot Stone gelaatsmassage",
     "Massage du visage aux pierres chaudes",
     null,
     null
    ],
    [
     "Touch-up dagmake-up na gelaatsverzorging",
     "Retouche maquillage de jour après soin du visage",
     null,
     null
    ]
   ]
  },
  "makeup": {
   "title": "Maquillage (minéral / HD)",
   "items": [
    [
     "Touch-up dagmake-up na gelaatsverzorging",
     "Retouche maquillage de jour après soin du visage",
     null,
     null
    ],
    [
     "Avondmake-up / Party / Glam",
     "Maquillage de soirée / Party / Glam",
     null,
     "Faux cils ? Apportez vos propres cils et colle à cils ; je les pose."
    ],
    [
     "Bridal proefmake-up",
     "Essai maquillage de mariée",
     null,
     null
    ],
    [
     "Bridal proefmake-up & bruidsmake-up",
     "Essai & maquillage de mariée",
     null,
     null
    ],
    [
     "Huwelijksdag make-up, per persoon",
     "Maquillage du jour J, par personne",
     null,
     null
    ]
   ]
  },
  "brows": {
   "title": "Sourcils",
   "items": [
    [
     "Brow Tinting (kleuren haar)",
     "Teinture des sourcils (coloration des poils)",
     null,
     null
    ],
    [
     "Shaping (mappen en ontharen)",
     "Shaping (cartographie & épilation)",
     null,
     null
    ],
    [
     "Henna Brows",
     "Henna Brows",
     "Cartographie, mise en forme, coloration des poils et de la peau ; jusqu'à 6 semaines.",
     null
    ],
    [
     "Brow Lift",
     "Brow Lift",
     "Cartographie, mise en forme, laminage, coloration des poils et de la peau ; jusqu'à 6 semaines.",
     null
    ]
   ]
  },
  "lashes": {
   "title": "Cils",
   "items": [
    [
     "Lash Tinting (kleuren wimpers)",
     "Teinture des cils",
     null,
     null
    ],
    [
     "Lash Lift met kleuring",
     "Lash Lift avec teinture",
     null,
     "Jusqu'à 6 semaines."
    ]
   ]
  },
  "manicure": {
   "title": "Manucure",
   "items": [
    [
     "Express manicure",
     "Manucure express",
     "Coupe, limage, cuticules & crème mains nourrissante.",
     null
    ],
    [
     "Uitgebreide manicure",
     "Manucure complète",
     "Coupe, limage, cuticules, polissage, callosités & massage.",
     null
    ],
    [
     "Kindermanicure",
     "Manucure enfant",
     "Limage et vernis pour enfants ou peel-off.",
     null
    ],
    [
     "Supplement SPA manicure",
     "Supplément : manucure SPA",
     "Peeling, masque, enveloppement, massage & soin.",
     null
    ],
    [
     "Supplement verwijderen nagellak / gellak / BIAB",
     "Supplément : dépose vernis / gel / BIAB",
     null,
     null
    ],
    [
     "Supplement nagellak",
     "Supplément : vernis",
     null,
     null
    ],
    [
     "Supplement gellak (soak-off)",
     "Supplément : vernis gel (dépose)",
     null,
     null
    ],
    [
     "Supplement BIAB (soak-off)",
     "Supplément : BIAB (dépose)",
     null,
     null
    ]
   ]
  },
  "pedicure": {
   "title": "Pédicure",
   "items": [
    [
     "Express pedicure",
     "Pédicure express",
     "Coupe, limage, nettoyage du pourtour des ongles & crème pieds (sans élimination des callosités, sans massage).",
     null
    ],
    [
     "Uitgebreide pedicure",
     "Pédicure complète",
     "Coupe, limage, nettoyage du pourtour des ongles, cuticules, élimination standard des callosités & court massage des pieds.",
     "+ €10 par tranche de 15′ supplémentaire en cas de traitement important des callosités. Une fois mon diplôme de spécialiste en soins des pieds obtenu, la pédicure complète passera à 50 €."
    ],
    [
     "Supplement ingegroeide nagel / copoline, per nagel",
     "Supplément : ongle incarné / copoline, par ongle",
     "Pose d'un bandage copoline dans le pourtour de l'ongle.",
     null
    ],
    [
     "Supplement drukvrij leggen / foambescherming, per teen",
     "Supplément : protection anti-pression / mousse, par orteil",
     "Un petit tube de protection en mousse pour soulager la friction et la pression de la chaussure.",
     null
    ],
    [
     "Supplement SPA pedicure",
     "Supplément : pédicure SPA",
     "Peeling, masque, enveloppement, massage prolongé.",
     null
    ],
    [
     "Supplement nagellak",
     "Supplément : vernis",
     null,
     null
    ],
    [
     "Supplement gellak (soak-off)",
     "Supplément : vernis gel (dépose)",
     null,
     null
    ],
    [
     "Supplement verwijderen nagellak / gellak",
     "Supplément : dépose vernis / gel",
     null,
     null
    ]
   ]
  },
  "waxing": {
   "title": "Épilation (cire / fil / pince)",
   "items": [
    [
     "Kin",
     "Menton",
     null,
     null
    ],
    [
     "Bovenlip",
     "Lèvre supérieure",
     null,
     null
    ],
    [
     "Wenkbrauwen (zonder mapping / opschonen)",
     "Sourcils (sans cartographie / nettoyage)",
     null,
     null
    ],
    [
     "Oksels",
     "Aisselles",
     null,
     null
    ],
    [
     "Schouders",
     "Épaules",
     null,
     null
    ],
    [
     "Buik",
     "Ventre",
     null,
     null
    ],
    [
     "Borst",
     "Torse",
     null,
     null
    ],
    [
     "Onderbenen",
     "Bas des jambes",
     null,
     null
    ],
    [
     "Onderbenen & knieën",
     "Bas des jambes & genoux",
     null,
     null
    ],
    [
     "Rug",
     "Dos",
     null,
     null
    ],
    [
     "Borst & buik",
     "Torse & ventre",
     null,
     null
    ],
    [
     "Volledige benen",
     "Jambes complètes",
     null,
     null
    ]
   ]
  },
  "body": {
   "title": "Soins du corps & massages",
   "items": [
    [
     "Cuppingmassage",
     "Massage aux ventouses (cupping)",
     "Massage ciblé aux ventouses sur des zones spécifiques.",
     null
    ],
    [
     "Cupping Body Renewal",
     "Cupping Body Renewal",
     "Peeling, Thermo Body Pack et ventouses pour une zone du corps par séance.",
     null
    ],
    [
     "Zweedse full body massage",
     "Massage suédois corps entier",
     "Relaxant et assouplissant pour les muscles.",
     null
    ],
    [
     "Zweedse rug-nek-schouder massage",
     "Massage suédois dos-nuque-épaules",
     "En cas de stress et de muscles tendus.",
     null
    ],
    [
     "Zweedse benen-voeten massage",
     "Massage suédois jambes-pieds",
     "Pour des jambes fatiguées.",
     null
    ],
    [
     "Hot Stone Massage",
     "Massage aux pierres chaudes (Hot Stone)",
     "Relaxation profonde avec des pierres chaudes.",
     null
    ],
    [
     "Afslankingsmassage",
     "Massage minceur",
     (typeof slimTxt === "function" ? slimTxt().fr : "Massage stimulant, complémentaire à une alimentation saine et à l'activité physique (hommes bienvenus aussi)."),
     null
    ],
    [
     "Zuiverende rugbehandeling",
     "Soin purifiant du dos",
     "Nettoyage en profondeur, enveloppement et massage anti-stress.",
     null
    ],
    [
     "Harmoniserende verzorging rug",
     "Soin harmonisant du dos",
     "Peeling et massage pour une peau douce et lisse.",
     null
    ],
    [
     "Harmoniserende verzorging full body",
     "Soin harmonisant corps entier",
     "Peeling et massage pour une peau douce et lisse.",
     null
    ],
    [
     "Energetische rugpakking",
     "Enveloppement énergisant du dos",
     "Peeling rafraîchissant, enveloppement aux algues et massage.",
     null
    ],
    [
     "Energetische lichaamspakking full body",
     "Enveloppement énergisant corps entier",
     "Peeling rafraîchissant, enveloppement aux algues et massage.",
     null
    ]
   ]
  },
  "workshops": {
   "title": "Ateliers Beauty & Café",
   "note": "Inscription au moins 1 semaine à l'avance. Utilisation de tout le matériel professionnel, specialty coffee/thé/matcha & douceurs fraîches incluses.",
   "items": [
    [
     "Teambuilding Beauty & Pamper Experience",
     "Team building Beauty & Pamper Experience",
     "Atelier approfondi au choix (soin du visage avec retouche maquillage, maquillage beauté ou threading), bar à specialty coffee, boisson de bienvenue, bouchées sucrées et salées, affogato (glace vanille avec espresso ou matcha) et une attention luxueuse pour chaque participant.",
     "Par groupe, max. 4 participants"
    ],
    [
     "Teambuilding Specialty Coffee Experience",
     "Team building Specialty Coffee Experience",
     "Atelier café approfondi au choix (Dégustation Specialty Coffee Base ou Approfondie), bar à specialty coffee, boisson de bienvenue, bouchées sucrées et salées et affogato (glace vanille avec espresso ou matcha).",
     "Par groupe, max. 4 participants"
    ],
    [
     "Beauty & Skincare Workshop",
     "Atelier Beauty & Skincare",
     "Soin du visage, maquillage beauté ou threading. Découvrez les techniques et produits qui font rayonner votre peau, avec conseils personnalisés, tout le matériel, specialty coffee, thé et douceurs.",
     "Privé 1 à 1 : €75 · Duo : €65 p.p. · 3–4 personnes : €55 p.p."
    ],
    [
     "Cat Eye & Magnetische Gellak Manicure Workshop",
     "Atelier manucure Cat Eye & vernis gel magnétique",
     "Apprenez à créer vous-même un superbe effet magnétique « Cat Eye » sur vos ongles. Tous les vernis professionnels, aimants et lampes UV/LED inclus, ainsi que specialty coffee/thé et douceurs maison. Choisissez parmi 9 teintes magnétiques : les Pink Gellac Galactic Gemstones (Sunstone Gold, Majestic Amethyst, Starlit Silver, Ethereal Topaz, Divine Quartz — sans HEMA) et la gamme Cobra Galaxy (Apollo, Galileo, Comet, Cupid).",
     "Privé 1 à 1 : €85 · Duo : €75 p.p. · Max. 2 participants. Vos ongles doivent être totalement libres de vernis, vernis gel ou ongles en gel au début."
    ],
    [
     "Koffieproeverij Basis",
     "Dégustation de café – Base",
     "Découvrez les arômes du café, l'histoire de la graine au specialty coffee, et comparez et évaluez plusieurs cafés. Café/thé ou eau inclus.",
     "Duo : €85 p.p. · 3–4 personnes : €60 p.p."
    ],
    [
     "Koffieproeverij Verdiepend",
     "Dégustation de café – Approfondie",
     "En savoir plus sur les procédés de traitement, les variétés, les facteurs environnementaux, les profils de torréfaction et les saveurs. Café/thé ou eau inclus.",
     "Duo : €95 p.p. · 3–4 personnes : €65 p.p."
    ],
    [
     "Barista Privéworkshop",
     "Atelier privé barista",
     "Préparez chez vous espressos, boissons à base d'espresso et cafés lents avec un V60, French Press, Phin ou cafetière moka. Café/thé ou eau et une petite attention inclus.",
     "Privé 1 à 1"
    ]
   ]
  }
 },
 "houseRules": {
  "parking": {
   "title": "Accès et stationnement",
   "intro": null,
   "outro": null,
   "groups": [
    {
     "title": null,
     "items": [
      "Vous venez en voiture ? Garez-vous sur la Jubellaan ou sur les places à l'entrée de la Barbarastraat, avant de tourner vers les maisons.",
      "Merci de ne pas rouler jusqu'aux maisons : il n'y a pas de stationnement pour les visiteurs dans ce cul-de-sac.",
      "Depuis le parking de la Barbarastraat, il n'y a que 2 minutes à pied jusqu'à chez moi ; depuis la Jubellaan, environ 5 minutes.",
      "Vous venez à vélo ou en vélo cargo ? Vous pouvez l'attacher avec les vélos.",
      "Besoin de l'itinéraire ? Touchez la carte ci-dessous : Google Maps s'ouvre avec l'itinéraire jusqu'à chez moi."
     ]
    }
   ]
  },
  "appointments": {
   "title": "Rendez-vous et annulations",
   "intro": null,
   "outro": null,
   "groups": [
    {
     "title": null,
     "items": [
      "Les rendez-vous se prennent uniquement par téléphone, en personne ou par e-mail.",
      "Annulation ou report possible jusqu'à 1 heure à l'avance au 0499 22 19 01.",
      "En cas d'annulation moins d'1 heure à l'avance, 50 % du soin est facturé, sauf en cas de maladie (voir ci-dessous).",
      "Après 3 rendez-vous manqués, il n'est plus possible de prendre rendez-vous chez Beauty & Coffee.",
      "En cas de maladie : prévenez le plus vite possible. Si vous annulez au moins 1 heure avant le rendez-vous, aucun frais n'est facturé. En cas d'annulation tardive, la règle des 50 % s'applique.",
      "Soyez à l'heure. En retard ? Prévenez immédiatement par téléphone ou SMS. En cas de plus de 15 minutes de retard, le soin peut être raccourci ou annulé aux conditions d'annulation.",
      "En cas de non-paiement, il n'est plus possible de prendre rendez-vous chez Beauty & Coffee.",
        "La cabine se trouve au 1er étage (escalier). On retire ses chaussures à l’entrée : mettez de préférence des chaussettes ou apportez des pantoufles ou des chaussures d’intérieur."
      ]
    }
   ]
  },
  "promise": {
   "title": "Ma promesse d’hygiène",
   "intro": "Votre santé et votre confort passent avant tout. Voici comment je travaille :",
   "outro": null,
   "groups": [
    {
     "title": null,
     "items": [
      "Je désinfecte mes mains au début de chaque soin. Les tables de travail et les bols sont soigneusement désinfectés.",
      "Les instruments que j’utilise sont désinfectés avant et après usage.",
      "Après chaque personne, mes instruments suivent un ordre précis : nettoyage, bain à ultrasons, bain d’alcool d’au moins 10 minutes et enfin le stérilisateur à billes.",
      "Pour chaque personne, j’utilise du papier neuf et propre (plastifié) ou des dental towels.",
      "Le matériel jetable est jeté immédiatement après usage. Limes et polissoirs sont personnels : je les utilise uniquement pour vous.",
      "Les serviettes, les cotons réutilisables et les bandeaux sont toujours lavés à 90 °C.",
      "Pour l’épilation à la spatule en bois, chaque côté ne va qu’une seule fois dans le pot ; ensuite je prends une nouvelle spatule. Pour les jambes, j’utilise une spatule en métal, soigneusement nettoyée et désinfectée après chaque personne.",
      "Tous mes produits sont bien fermés et dans leur durée de conservation, et je note la date d’ouverture sur les pots et les tubes."
     ]
    }
   ]
  },
  "hygiene": {
   "title": "Hygiène et soins",
   "intro": "Pour que nous profitions ensemble d’un moment soigné et détendu :",
   "outro": null,
   "groups": [
    {
     "title": "Mains",
     "items": [
      "Venez avec des mains fraîchement lavées, nous pourrons commencer tout de suite.",
      "De préférence pas de crème ni d’huile juste avant la manucure : le vernis tient mieux.",
      "Vous avez une inflammation ou une petite plaie ? Dites-le-moi à l’avance. Il vaut parfois mieux déplacer le rendez-vous pour qu’elle guérisse tranquillement."
     ]
    },
    {
     "title": "Pieds (pour les soins des pieds)",
     "items": [
      "Venez de préférence avec des pieds fraîchement lavés, nous pourrons en profiter tout de suite.",
      "Astuce : un spray rafraîchissant pour les pieds après la douche fait des merveilles.",
      "Portez des chaussures confortables, pour que vos pieds respirent après le soin.",
      "Apportez des tongs si vous souhaitez un vernis ou un vernis gel lors de la pédicure.",
      "Vous avez une inflammation ou une petite plaie ? Dites-le-moi à l’avance. Il vaut parfois mieux déplacer le rendez-vous pour qu’elle guérisse tranquillement.",
      "Vous avez une affection aux pieds, comme une mycose ? Signalez-le à l’avance, j’adapterai le soin et mes mesures d’hygiène."
     ]
    },
    {
     "title": "Soins du corps (épilation et massage)",
     "items": [
      "Venez fraîchement lavé·e à votre soin, vous vous sentirez tout de suite à l’aise.",
      "Une douche chaude avant rend la peau souple, idéal pour l’épilation ou le massage.",
      "Pour garantir à chacun un soin soigné, je ne peux malheureusement pas réaliser le soin en cas d’hygiène insuffisante. Le rendez-vous compte alors comme une annulation.",
      "Portez des vêtements amples et confortables pour l’épilation du corps.",
      "Vous avez une inflammation ou une petite plaie ? Dites-le-moi avant le massage du corps."
     ]
    },
    {
     "title": "Un espace calme et frais",
     "items": [
      "De préférence ne pas fumer juste avant votre soin : l’espace reste frais pour tous.",
      "Une forte odeur de tabac ou de cannabis dérange lors d’un soin de près. Dans ce cas, je ne peux malheureusement pas réaliser le soin.",
      "Laissez le parfum et les crèmes très parfumées à la maison ce jour-là : vous profiterez pleinement des senteurs du soin.",
      "Nez sensible ou allergie aux parfums ? Dites-le-moi, je travaillerai avec des produits sans parfum."
     ]
    },
    {
     "title": "Soin du visage, lash lift et brow styling",
     "items": [
      "Venez de préférence sans maquillage.",
      "N'utilisez pas de crème pour le visage épaisse ni d'huile juste avant le soin.",
      "Lentilles de contact : pour le lash lift et le soin du visage, évitez de porter des lentilles, ou apportez un étui et du liquide pour lentilles. N'oubliez surtout pas vos lunettes.",
      "Portez de préférence un haut à fines bretelles."
     ]
    }
   ]
  },
  "contra": {
   "title": "Contre-indications",
   "intro": "Pour des raisons médicales et d'hygiène, un soin ne peut pas avoir lieu en cas de :",
   "outro": "En cas de doute, consultez d'abord un médecin.",
   "groups": [
    {
     "title": null,
     "items": [
      "Plaies ouvertes, inflammations sévères ou cicatrices récentes dans la zone à traiter.",
      "Peau récemment fortement brûlée par le soleil dans la zone à traiter.",
      "Fièvre, grippe ou autres infections virales (voir « en cas de maladie » à la rubrique annulation)."
     ]
    }
   ]
  },
  "practical": {
   "title": "Modalités pratiques",
   "intro": null,
   "outro": null,
   "groups": [
    {
     "title": null,
     "items": [
      "Venez seul(e) pour les soins, sauf si vous êtes mineur(e). Un atelier a lieu dans la cuisine ouverte et la salle à manger. Si vous êtes mineur(e), vous devez être accompagné(e) d'un parent.",
      "Il est interdit de fumer dans le bâtiment pour des raisons d'hygiène et de sécurité incendie.",
      "Laissez de préférence bijoux et accessoires à la maison pour éviter toute perte ou détérioration.",
      "Mettez votre GSM en mode silencieux pendant le soin.",
      "Tous les soins ont un caractère esthétique."
     ]
    }
   ]
  }
 },
 "facts": {
  "A1": "Votre peau est le plus grand organe de votre corps.",
  "A2": "En moyenne, vous avez un épiderme entièrement neuf toutes les 4 semaines : votre peau se renouvelle en permanence.",
  "A3": "Votre peau remplit 9 fonctions, de la barrière protectrice et de la régulation de la chaleur à la production de vitamine D, à la réserve de graisse et au toucher.",
  "A4": "Votre peau est aussi un moyen de communication : vous rougissez de honte, pâlissez à cause d'une maladie et avez la chair de poule quand vous avez froid ou peur.",
  "A5": "Par votre peau, vous percevez des stimuli comme la température, le toucher, la position de vos membres et la douleur. C'est ainsi que vous reconnaissez des objets les yeux fermés.",
  "B1": "La majeure partie de votre vitamine D est produite par votre corps lui-même sous l'effet de la lumière du soleil. L'alimentation, comme le poisson gras, les œufs, le lait ou le beurre, apporte le reste.",
  "B2": "La mélanine de votre épiderme absorbe les rayons UV.",
  "B3": "La couleur de votre peau est surtout déterminée par la taille et le nombre des grains de pigment dans la couche basale de votre épiderme.",
  "B4": "Un grain de beauté est un amas bénin de mélanocytes (cellules pigmentaires).",
  "C1": "Votre couche cornée se compose de nombreuses couches de cellules mortes, et ce sont justement ces cellules mortes qui constituent l'une des meilleures protections contre les intrus.",
  "C2": "Un durillon se forme quand votre couche cornée subit énormément de frottements.",
  "C3": "Les cellules de votre couche épineuse se tiennent entre elles grâce à de minuscules « épines » (desmosomes). Cela rend votre peau souple et solide.",
  "C4": "Les cellules de Langerhans de votre peau sont des cellules ramifiées qui participent à vos défenses immunitaires.",
  "D1": "Le collagène assure la fermeté de votre peau, l'élastine son élasticité et sa résilience.",
  "D2": "Votre hypoderme est à la fois une réserve d'énergie, une couche d'isolation et un amortisseur.",
  "D3": "Les mammifères ont une épaisse fourrure. Chez l'être humain, elle a disparu et c'est la graisse sous la peau qui a pris le relais de l'isolation.",
  "E1": "La sueur apocrine est inodore tant qu'elle n'est pas arrivée sur votre peau. L'odeur typique de transpiration n'apparaît que lorsque des bactéries la transforment.",
  "E2": "Vous avez de 2 à 5 millions de glandes sudoripares.",
  "E3": "Le sébum forme avec la sueur votre film hydrolipidique acide, qui protège votre peau contre les bactéries et les agents pathogènes.",
  "E4": "La quantité de sébum que vous produisez dépend de vos hormones et de votre âge, pas de votre système nerveux.",
  "F1": "Vos plantes de pieds comptent parmi les zones du corps où la densité de glandes sudoripares est la plus élevée.",
  "F2": "Aucun poil ne pousse sur la paume des mains et la plante des pieds, et il n'y a pas de glandes sébacées.",
  "F3": "Sous la plante des pieds (et la paume des mains et les fesses), la graisse sert presque exclusivement d'amortisseur.",
  "F4": "La paume des mains et la plante des pieds ont une couche de peau supplémentaire : la couche claire, qui n'existe que dans la peau épaisse.",
  "G1": "La chair de poule : un petit muscle près du follicule pileux se contracte et redresse le poil. Ainsi, de l'air chaud reste piégé entre les poils comme isolant.",
  "G2": "Chaque poil a son propre muscle érecteur, le muscle horripilateur.",
  "G3": "Les poils ne sont pas que décoratifs : tous les follicules pileux sont reliés à des nerfs qui réagissent à la pression ou à la flexion de la tige du poil.",
  "G4": "À partir du milieu de la tige, votre cheveu est constitué de matière morte : les cellules se remplissent de kératine et meurent.",
  "G5": "La couleur de vos cheveux vient des mélanocytes de la racine, qui libèrent des grains de pigment.",
  "G6": "La couche externe de votre cheveu (cuticule) est faite d'écailles qui se chevauchent comme des tuiles. Ces écailles gardent le cheveu lisse et le protègent contre les produits chimiques, les UV et la chaleur.",
  "G7": "La couche fibreuse (cortex) détermine si vos cheveux sont raides ou bouclés.",
  "G8": "On ne sait pas encore exactement à quoi sert la moelle (médulla) du cheveu. Tous les types de cheveux n'en ont pas.",
  "G9": "2 à 3 glandes sébacées débouchent dans chaque follicule pileux.",
  "G10": "Votre racine de cheveu est sensible aux hormones et peut être influencée par l'alimentation, le stress et la génétique.",
  "H1": "On ne peut jamais rendre votre peau totalement stérile : des micro-organismes utiles y vivent en permanence et forment une première barrière contre les infections.",
  "H2": "La flore cutanée transitoire s'élimine facilement en se lavant ou en se désinfectant les mains."
 },
 "conditionFacts": {
  "SH1": "Sur tous les cancers de la peau, 80 % sont des carcinomes basocellulaires, 15 % des carcinomes épidermoïdes et 5 % des mélanomes. Le mélanome est le plus rare, mais aussi la forme la plus agressive.",
  "SH2": "Surveillez vos grains de beauté selon la règle ABCDE : Asymétrie, Bordure irrégulière, Couleur (2 teintes ou plus), Diamètre (plus de 6 mm) et Évolution (qui change, démange ou saigne).",
  "SH3": "Un coup de soleil sévère chez un enfant de moins de 5 ans peut favoriser un mélanome plus tard. Le bronzage régulier et le solarium augmentent aussi le risque.",
  "SH4": "La kératose actinique est un stade précurseur du cancer de la peau : des plaques rugueuses et squameuses dues à un excès d'UV (soleil ou solarium), surtout sur le dos des mains, les avant-bras, le visage et le cuir chevelu. On les sent souvent avant de les voir.",
  "SH5": "Le carcinome basocellulaire touche des personnes de plus en plus jeunes, dès environ 30 ans. Un phototype clair (type 1 ou 2) présente le risque le plus élevé.",
  "SH6": "Une petite plaie qui ne guérit pas et reste en permanence croûteuse peut être un signe de carcinome basocellulaire. Il évolue lentement et ne métastase (quasi) jamais.",
  "SH7": "Une tache qui change, est asymétrique, a un bord irrégulier ou plusieurs teintes, mesure plus de 6 mm, ou qui démange, s'enflamme ou saigne : une raison de consulter un médecin.",
  "TU1": "Les angiomes stellaires (petits vaisseaux sanguins rayonnant comme une araignée) apparaissent souvent sur les zones exposées au soleil : visage, cou et jambes. Les petits exemplaires superficiels peuvent être traités par électrocoagulation ou fulguration.",
  "TU2": "Presque tout le monde à partir de 30 ans a un ou plusieurs fibromes (acrochordons). Ils ne disparaissent pas d'eux-mêmes, mais peuvent être retirés facilement et en toute sécurité en cas de gêne esthétique.",
  "TU3": "Les verrues séborrhéiques sont des taches brunes ou noires en relief, souvent rugueuses, qui apparaissent surtout chez les personnes âgées. Elles sont bénignes.",
  "TU4": "La dermatosis papulosa nigra se manifeste par de petites papules foncées, qui touchent surtout les personnes à peau foncée, en général sur le visage.",
  "TU5": "Un hémangiome (amas de vaisseaux sanguins en relief) est une formation bénigne qui ressemble à un petit nodule rouge ou bleu. Il est fréquent chez les bébés et les jeunes enfants.",
  "PI1": "La dermite des berlocques : un parfum, une lotion corporelle ou un déodorant (souvent à la bergamote), combiné au soleil, peut laisser des taches ou traînées foncées, classiquement en forme de coulures. Cela disparaît souvent tout seul ; la protection solaire est importante.",
  "PI2": "Les grains de beauté peuvent être présents avant la naissance ou apparaître plus tard. L'hérédité et les coups de soleil pendant l'enfance jouent un rôle.",
  "PI3": "Les taches de vieillesse (lentigos séniles) sont bénignes et apparaissent presque toujours après 50 à 60 ans, surtout sur le visage, le décolleté et le dos des mains.",
  "PI4": "Dans le vitiligo, les cellules pigmentaires disparaissent de la peau. Cela peut débuter soudainement à tout âge ; chez 70 à 80 % des personnes, cela commence avant 30 ans. Une protection solaire renforcée est nécessaire.",
  "PI5": "L'albinisme est congénital : la mélanine est partiellement ou totalement absente, ce qui donne une peau (partiellement) blanche et des yeux souvent rougeâtres.",
  "PI6": "Après l'acné, les marques rouges peuvent rester visibles 3 à 9 mois, et les marques foncées jusqu'à 3 ans, surtout sur une peau mate et en cas d'exposition au soleil.",
  "AC1": "Selon le cours, une mauvaise hygiène, une carence en vitamines, des allergies alimentaires, le chocolat et la mayonnaise ne causent pas l'acné. En revanche : le sébum, les hormones, les follicules bouchés, les bactéries et l'hérédité.",
  "AC2": "Ce sont surtout les hormones masculines (androgènes) qui stimulent les glandes sébacées, chez les garçons comme chez les filles. Ce n'est pas la quantité d'hormones qui compte, mais le déséquilibre et la sensibilité des glandes.",
  "AC3": "L'acné réagit lentement : peu d'amélioration le premier mois en général, mais après six mois de traitement, au moins 80 % d'amélioration des lésions.",
  "AC4": "Frotter stimule la production de sébum. Nettoyez une peau à tendance acnéique avec un savon doux et tamponnez-la pour la sécher. Des produits très dégraissants peuvent au contraire stimuler la production de sébum.",
  "AC5": "Le maquillage n'est pas interdit en cas d'acné, mais il aggrave l'obstruction des pores si vous ne le démaquillez pas bien. Une taie d'oreiller en coton absorbe mieux.",
  "AC6": "Le soleil associé à une crème solaire ou des cosmétiques à ingrédients comédogènes peut provoquer de petits boutons rouges et qui démangent. Choisissez une protection solaire non comédogène et sans huile.",
  "AC7": "La « rosacée », malgré les boutons, n'a rien à voir avec l'acné. C'est une rougeur chronique du visage, surtout sur une peau claire.",
  "AC8": "Pendant un traitement au Roaccutane et les deux mois qui suivent, il ne faut pas épiler à la cire : des morceaux de peau peuvent partir avec. La peau est aussi sensible au soleil.",
  "AC9": "L'acné du nourrisson disparaît généralement d'elle-même. Ne pas presser ni manipuler !",
  "PE1": "Avec un cor, les lignes de la peau traversent la lésion normalement. Avec une verrue plantaire, les lignes de la peau contournent la verrue.",
  "PE2": "Le HPV peut survivre longtemps dans un environnement humide comme les douches communes, le sol des piscines et les serviettes mouillées. Portez-y vos propres tongs.",
  "PE3": "Les verrues disparaissent souvent d'elles-mêmes après environ 2 ans. La cryothérapie à l'azote liquide demande généralement plusieurs séances, espacées d'environ 3 semaines.",
  "PE4": "Les champignons aiment les endroits chauds et humides, comme les pieds et entre les orteils. Séchez bien entre les orteils, portez des chaussettes en coton ou en laine et des chaussures amples, de préférence en cuir.",
  "PE5": "Les mycoses sont tenaces et reviennent souvent. Un traitement prolongé, de plusieurs semaines à plusieurs mois, est souvent nécessaire.",
  "PE6": "De petites cloques sur la paume des mains ou la plante des pieds sont généralement une réaction d'hypersensibilité à une mycose ailleurs sur le corps.",
  "PE7": "Pour des pieds frais et confortables : des chaussettes propres (en coton) chaque jour, changer de chaussures plusieurs fois par jour et des chaussures en cuir qui laissent respirer le pied. Moins de café, d'alcool et d'épices aide aussi.",
  "PE8": "En cas de diabète, le risque de mycoses (résistance diminuée) et de fibromes (acrochordons) est plus élevé.",
  "PE9": "Les furoncles n'apparaissent jamais sur la plante du pied ou la paume de la main : il n'y a pas de follicules pileux à ces endroits.",
  "PE10": "Saisissez une tique avec une pince à épiler au niveau de la tête et tirez-la lentement et bien droit vers le haut. Assurez-vous que les pièces buccales sortent aussi.",
  "DR1": "Une peau déshydratée produit elle-même des lipides supplémentaires. Avec du repos et une crème grasse protectrice, la barrière est généralement rétablie après environ 1 semaine.",
  "DR2": "Les crèmes à base de vaseline sont très efficaces pour une peau sèche, mais pénètrent lentement. Elles sont donc surtout pratiques au coucher.",
  "DR3": "Portez de préférence des gants de coton sous des gants en caoutchouc ou en PVC. Vous protégez ainsi vos mains du dessèchement.",
  "DR4": "Une peau normale se renouvelle tous les 28 jours, une peau atteinte de psoriasis en seulement 4 à 6 jours. Le psoriasis n'est pas contagieux.",
  "DR5": "Le psoriasis est sensible au stress : il peut s'aggraver en période de stress. Chez environ 30 % des patients, un parent ou un enfant en est également atteint.",
  "DR6": "Le mot ichtyose vient du grec « ichthys », poisson, en raison de la peau squameuse. Il s'agit d'un groupe de maladies héréditaires.",
  "DR7": "Dans la kératose pilaire, une accumulation de kératine bouche les follicules pileux, formant de petites bosses dures. Les symptômes s'améliorent souvent avec le temps, surtout à l'âge adulte.",
  "AL1": "L'irritation endommage directement la barrière cutanée et peut arriver à tout le monde. Dans une allergie, le système immunitaire est impliqué et tout le monde n'y réagit pas.",
  "AL2": "Une allergie de contact peut n'apparaître qu'après une longue période d'utilisation sans problème du même produit, par exemple chez une personne qui a porté des ongles en résine pendant des années.",
  "AL3": "L'eczéma de contact allergique n'est perceptible que 4 à 24 heures après le contact et peut aussi apparaître ailleurs, surtout sur une peau fine comme les paupières.",
  "AL4": "Les irritants courants sont le savon, le savon liquide, le shampooing, le bain moussant, le maquillage des yeux, les parfums, les produits d'épilation, les antitranspirants et les produits solaires.",
  "AL5": "De petits boutons avec un point rouge autour des follicules après l'épilation sont généralement une réaction histaminique, pas une allergie. Une compresse froide apaise la peau.",
  "AL6": "Les abeilles laissent leur dard et meurent ; les guêpes et les frelons peuvent piquer plusieurs fois. Retirez un dard avec une pince à épiler sans le presser : cela libère davantage de venin.",
  "AL7": "Une allergie au soleil n'est pas une vraie allergie, car le système immunitaire n'y est pas impliqué.",
  "AL8": "L'urticaire peut être déclenchée par le frottement ou le grattage, la pression, la sueur, le froid, la chaleur, la lumière ou même l'eau.",
  "ZW1": "Les déodorants tuent ou ralentissent les bactéries et masquent l'odeur. Les antitranspirants rétrécissent les canaux d'évacuation des glandes sudoripares.",
  "ZW2": "Chez 30 à 50 % des personnes atteintes d'hyperhidrose (transpiration excessive), cela touche aussi d'autres membres de la famille.",
  "ZW3": "Dans l'anhidrose, il n'y a aucune production de sueur. La température corporelle peut de ce fait monter jusqu'à la fièvre."
 },
 "conditionKop": {
  "SH1": "80 – 15 – 5",
  "SH2": "La règle ABCDE",
  "SH3": "Peau d'enfant et soleil",
  "SH4": "Kératose actinique",
  "SH5": "De plus en plus jeune",
  "SH6": "Une petite plaie qui persiste",
  "SH7": "Tache suspecte",
  "TU1": "Angiomes stellaires",
  "TU2": "Acrochordons",
  "TU3": "Verrues séborrhéiques",
  "TU4": "Papules noires",
  "TU5": "Hémangiome du bébé",
  "PI1": "Parfum + soleil = taches",
  "PI2": "Grains de beauté",
  "PI3": "Taches de vieillesse",
  "PI4": "Vitiligo",
  "PI5": "Albinisme",
  "PI6": "Après le bouton",
  "AC1": "Mythe : le chocolat",
  "AC2": "Hormones",
  "AC3": "La patience paie",
  "AC4": "Tamponner, pas frotter",
  "AC5": "Bien démaquiller",
  "AC6": "Acné de Majorque",
  "AC7": "La rosacée n'est pas de l'acné",
  "AC8": "Roaccutane et épilation à la cire",
  "AC9": "Acné du nourrisson",
  "PE1": "Verrue ou cor ?",
  "PE2": "Les verrues survivent hors du corps",
  "PE3": "Les verrues partent souvent seules",
  "PE4": "Le champignon aime la chaleur et l'humidité",
  "PE5": "Tenace",
  "PE6": "Cloques sous la plante du pied",
  "PE7": "Pieds frais",
  "PE8": "Diabète et peau",
  "PE9": "Pas de furoncle sous le pied",
  "PE10": "Retirer une tique",
  "DR1": "Réparée en une semaine",
  "DR2": "Crème grasse pour la nuit",
  "DR3": "Coton sous le caoutchouc",
  "DR4": "Psoriasis : une peau rapide",
  "DR5": "Stress et psoriasis",
  "DR6": "Peau écailleuse",
  "DR7": "Petites bosses rugueuses",
  "AL1": "Irritation ou allergie ?",
  "AL2": "Allergique du jour au lendemain",
  "AL3": "4 à 24 heures plus tard",
  "AL4": "Irritants connus",
  "AL5": "Après l'épilation",
  "AL6": "Piqûre d'abeille ou de guêpe",
  "AL7": "Allergie au soleil",
  "AL8": "Déclencheurs de l'urticaire",
  "ZW1": "Déodorant ou antitranspirant ?",
  "ZW2": "Une affaire de famille",
  "ZW3": "Pas de sueur du tout"
 },
 "practiceFacts": {
  "WED1": "On remarque la perte d'eau dès environ 1 % (soif) ; à 2 %, la capacité de travail baisse ; à 4 %, on devient somnolent, apathique, irritable et nauséeux.",
  "WED2": "Les symptômes de déshydratation (peau sèche, urine foncée, moins de concentration) apparaissent déjà avant que vous ayez soif.",
  "WED3": "Vous avez besoin d'environ 2 litres d'eau par jour ; les jours chauds, un verre toutes les heures est une bonne idée.",
  "WED4": "Selon le cours, bien s'hydrater donne plus d'énergie, une peau plus éclatante et une meilleure concentration.",
  "WED5": "Le thé et le café ont un effet diurétique.",
  "WED6": "Trop de sel et de sucre incite les tissus à retenir l'eau ; supprimer totalement le sel n'est pas conseillé.",
  "WED7": "En cas de rétention d'eau, boire moins est une mauvaise idée : 1 litre d'eau entre les repas aide.",
  "WED8": "L'eau distillée est déconseillée comme eau de boisson : elle ne contient pas de sels importants.",
  "WEW1": "L'eau chaude de 35 à 40 °C calme et détend les muscles.",
  "WEW2": "L'eau froide de 10 à 15 °C stimule, soulage la douleur et améliore l'immunité.",
  "WEW3": "Bain contrasté : 5 minutes chaud, puis 40 secondes froid ; répéter et terminer par le froid.",
  "WEW4": "La vapeur ouvre les pores et stimule la peau.",
  "WEW5": "Un bain de vapeur est à 40–60 °C avec environ 98 % d'humidité ; on y reste 10 à 20 minutes.",
  "WEW6": "Un sauna finlandais est à 70–90 °C et sec (moins de 35 % d'humidité) ; une séance dure environ 15 minutes.",
  "WEW7": "Si vous vous sentez mal dans le sauna, sortez : vous pourriez vous évanouir.",
  "WEW8": "Une cabine infrarouge utilise une chaleur rayonnante de 50–60 °C ; la montée en température prend 20 à 30 minutes, sans besoin de refroidir ensuite.",
  "WEW9": "L'eau de mer chauffée à 33 °C est décrite comme bénéfique : la peau absorbe alors plus facilement les substances actives.",
  "WEW10": "Le watsu est une méthode de relaxation dans une eau salée chaude d'environ 35 °C, populaire pendant la grossesse et l'accouchement.",
  "WEW11": "Le hot stone utilise des pierres de basalte jusqu'à 60 °C, alternées avec des pierres de marbre froides.",
  "WEH1": "La « cellulite » cosmétique s'appelle techniquement panniculose ; la cellulite médicale est une infection avec rougeur, gonflement, douleur et fièvre.",
  "WEH2": "Une cellule graisseuse peut se dilater jusqu'à 30 fois son propre volume.",
  "WEH3": "Chez la femme, le tissu adipeux est constitué de 50 à 60 milliards de cellules graisseuses.",
  "WEH4": "La cellulite ne disparaît pas complètement ; une cure de 10 à 20 séances rend toutefois la peau plus lisse.",
  "WEH5": "Les vergetures ne contiennent plus ni poils ni glandes sudoripares.",
  "WEH6": "Les vergetures horizontales indiquent une croissance rapide, les verticales une prise de poids.",
  "WEH7": "Un sein féminin normal pèse environ 200 grammes.",
  "WEH8": "Pendant la grossesse, l'aréole passe de 3–5 cm à 7–8 cm.",
  "WEH9": "Même avec une petite poitrine, un soutien-gorge est nécessaire, surtout pendant le sport et les règles.",
  "WEH10": "Après environ 10 minutes sur une plateforme vibrante, on est moins fatigué et moins en sueur qu'après un entraînement similaire sur step ou tapis de course.",
  "WEG1": "Les huiles essentielles (issues de la distillation de plantes) s'utilisent dans les huiles de massage, les bains, les enveloppements ou en inhalation, contre le stress et l'anxiété.",
  "WEG2": "La bergamote, le basilic et le jasmin sont cités contre les baisses de moral ; le cyprès et le santal contre la nervosité.",
  "WEG3": "On n'ajoute les huiles essentielles à l'eau du bain qu'à la toute fin, car elles s'évaporent vite.",
  "WEG4": "L'Aufguss : de l'eau et une huile essentielle (menthe poivrée, orange, jasmin ou lavande, par exemple) sont versées sur le poêle du sauna.",
  "WEG5": "Le bleu apaise, le rouge stimule, le vert rééquilibre, le jaune tonifie. Le cours précise lui-même que la valeur de la chromothérapie ne repose pas toujours sur des bases solides.",
  "WEC1": "SPA vient du latin « salus per aquam » : la santé par l'eau.",
  "WEC2": "Le bien-être est un mode de vie qui privilégie un corps sain et un esprit sain.",
  "WEC3": "Le lulur faisait traditionnellement partie de la cérémonie de fiançailles en Indonésie.",
  "WEC4": "Selon la légende, Cléopâtre prenait des bains de lait d'ânesse.",
  "WEC5": "Une éponge ou un savon loofah est fabriqué à partir d'un fruit apparenté à la courge.",
  "PEDX1": "Chaque pied compte 26 os ; sa solidité vient des ligaments, des bandes de tissu conjonctif en fibres de collagène.",
  "PEDX2": "Un orteil compte 3 phalanges, sauf le gros orteil, qui en a 2.",
  "PEDX3": "La plante des pieds compte 72 000 terminaisons nerveuses — d'où leur grande sensibilité aux chatouilles.",
  "PEDX4": "Vous faites environ 8 000 à 10 000 pas par jour : soit environ 185 000 km au cours d'une vie.",
  "PEDX5": "On naît avec des pieds plats ; le pied normal se développe au fil de la croissance.",
  "PEDX6": "Le pied élargi (transverse) est plus fréquent chez les femmes ; les chaussures pointues à talons hauts favorisent son apparition.",
  "PEDX7": "Un cor s'appelle aussi un œil-de-perdrix et se forme à partir d'un durillon.",
  "PEDX8": "Le pied d'athlète = l'eczéma du nageur = la mycose des pieds ; il se transmet dans un environnement chaud et humide (douches, vestiaires, piscines).",
  "PEDX9": "Verrues : au moins 30 virus connus ; 3 à 6 mois (voire plus) entre la contamination et l'apparition de la verrue ; guérison spontanée fréquente en 2 à 3 ans.",
  "PEDX10": "Ne grattez pas une verrue : cela propage le virus.",
  "PEDX11": "L'argile verte est stérile, antibactérienne, hydratante et régénérante.",
  "PEDX12": "En cas de diabète, moins de sang circule vers les pieds et la sensibilité est réduite ; de petites plaies peuvent mener à une amputation.",
  "PEDX13": "Le durillon physiologique est protecteur et on en laisse une partie en place ; seul le durillon pathologique (hyperkératose) pose problème.",
  "PEDX14": "Les expressions ne manquent pas non plus : « être sur pied », « mettre les pieds dans le plat », « faire du pied »…",
  "HYG1": "En institut, l'hygiène suit trois étapes, toujours dans cet ordre : nettoyer, désinfecter et stériliser.",
  "HYG2": "Nettoyer d'abord est essentiel : les saletés visibles comme les squames ou les rognures d'ongles empêchent le désinfectant d'agir correctement.",
  "HYG3": "Désinfecter élimine une grande partie des micro-organismes. Stériliser va plus loin : tous les micro-organismes vivants sont tués ou éliminés.",
  "HYG4": "Un désinfectant n'agit bien qu'à la bonne concentration et avec le bon temps de contact. Un rapide coup d'alcool ne suffit donc pas.",
  "HYG5": "Une contamination n'est pas encore une infection. Lors d'une contamination, des germes se déposent sur la peau ou sur un objet ; ce n'est qu'en cas d'infection qu'ils pénètrent, se multiplient et rendent malade.",
  "HYG6": "Qu'une contamination mène ou non à une infection dépend de quatre facteurs : le type de micro-organisme, leur nombre, leur point d'entrée et la force de vos défenses.",
  "HYG7": "Les germes se transmettent directement, de peau à peau, ou indirectement, par les serviettes, les sols ou les instruments. D'où l'importance de serviettes fraîches et d'instruments propres pour chaque personne.",
  "HYG8": "La peau et les muqueuses sont la première barrière contre les micro-organismes. Une petite plaie est donc une porte d'entrée : n'hésitez pas à la signaler avant votre soin.",
  "HYG9": "On reconnaît une inflammation à cinq signes classiques aux noms latins : rubor (rougeur), calor (chaleur), tumor (gonflement), dolor (douleur) et functio laesa (perte de fonction).",
  "HYG10": "L'hygiène des mains suit un ordre précis : laver, bien sécher, désinfecter, puis seulement enfiler les gants. Après les avoir retirés : d'abord désinfecter, ensuite laver.",
  "HYG11": "Pendant un soin des pieds, la praticienne ne porte ni bagues ni bracelets et garde les ongles courts : ainsi, les mains se nettoient et se désinfectent correctement.",
  "HYG12": "La bactérie du tétanos vit dans la terre et la poussière des rues et peut pénétrer par une plaie. De bons soins des plaies et une vaccination à jour vous protègent, au jardin aussi.",
  "HYG13": "Tous les micro-organismes ne sont pas nocifs. On distingue les germes apathogènes (inoffensifs) et pathogènes (qui rendent malade) ; leur capacité à rendre malade s'appelle la pathogénicité.",
  "ERG1": "Le mal de dos vient rarement d'un seul faux mouvement. Le plus souvent, il résulte d'efforts prolongés et répétés et d'un manque de mouvement.",
  "ERG2": "Soulevez avec les jambes, pas avec le dos, et gardez la charge près du corps.",
  "ERG3": "Longtemps assis ou debout dans la même position ? Bougez au moins toutes les demi-heures et étirez-vous régulièrement.",
  "ERG4": "Bien s'asseoir : le bassin au fond de l'assise, le dos contre le dossier, les pieds à plat au sol et les genoux à environ 90°. Votre colonne garde ainsi sa forme naturelle en S.",
  "ERG5": "Évitez les mouvements de torsion où l'on tourne et se penche en même temps : ils sollicitent davantage le dos.",
  "ERG6": "Au bureau : réglez la chaise et la hauteur de travail pour que vos épaules ne remontent pas et que votre nuque ne soit pas sans cesse penchée en avant. Une bonne lumière, de préférence naturelle, aide aussi.",
  "MA1": "Le massage améliore la circulation sanguine, ce qui apporte plus d'oxygène et de nutriments aux muscles et à la peau.",
  "MA2": "Contrairement à la circulation sanguine, le système lymphatique n'a pas de pompe propre. Le massage peut aider à soutenir la circulation de la lymphe.",
  "MA3": "Un massage de relaxation peut faire baisser une tension artérielle élevée grâce à son effet apaisant sur le corps et l'esprit.",
  "MA4": "Être touché d'une manière chaleureuse et sûre est un besoin humain fondamental.",
  "MA5": "Sur les bras et les jambes, le masseur effectue des mouvements vers le cœur pour soutenir la circulation sanguine et lymphatique.",
  "MA6": "À long terme, un massage régulier améliore la souplesse des muscles et l'élasticité de la peau.",
  "MA7": "Les frictions et les effleurages détachent plus vite les cellules mortes de la peau, ce qui lui donne un aspect plus frais.",
  "MA8": "Les nœuds musculaires apparaissent à cause d'une circulation sanguine localement réduite. Un massage ciblé et relaxant peut aider à les dénouer.",
  "MA9": "Le mal de dos lombaire est le plus souvent dû à une surcharge, et le stress ou les émotions y jouent aussi un rôle. Masser les muscles du bas du dos procure souvent une relaxation profonde.",
  "MA10": "Le massage peut améliorer le sommeil et la digestion.",
  "MA11": "Des mouvements lents et longs relaxent ; plus de pression, un travail en profondeur et des tapotements stimulent.",
  "MT1": "Pendant un massage, les mains restent en contact avec le corps : les retirer vous sort de la relaxation.",
  "MT2": "Après un massage, vous pouvez ressentir des maux de tête, de la soif, une envie fréquente d'uriner ou de la somnolence. Cela fait partie de son fonctionnement.",
  "MT3": "Buvez beaucoup d'eau après votre massage : cela aide à prévenir les maux de tête.",
  "MT4": "Le massage stimule la production d'urine, ce qui facilite l'élimination des déchets et de l'excès de liquide.",
  "MV1": "De la fièvre ? Reportez votre rendez-vous : on ne masse pas en cas de fièvre.",
  "MV2": "En cas d'inflammation d'une veine (phlébite), on ne masse pas : il y a un risque de thrombose.",
  "MV3": "Enceinte ? Le massage n'est possible qu'avec l'accord de votre médecin et auprès d'un masseur formé à cet effet.",
  "MV4": "Le psoriasis n'est pas contagieux et n'est pas une raison d'éviter le massage ; un massage doux peut même faire beaucoup de bien.",
  "MV5": "Les bleus, petites plaies, coups de soleil ou peau enflammée ne sont pas massés.",
  "MV6": "Un grain de beauté a changé de forme, de couleur ou de taille ? Faites-le examiner par votre médecin (règle ABCDE).",
  "MV7": "La fibromyalgie est une affection de longue durée qui provoque des douleurs à de nombreux endroits du corps et de la fatigue. Les personnes concernées choisissent de préférence un massage doux et apaisant plutôt qu'un massage profond. Cette information est générale et ne dit rien sur vous.",
  "MV8": "Lors d'une crise rhumatismale aiguë, on ne masse pas ; par la suite, le massage peut aider à garder les articulations et les muscles souples.",
  "MR1": "Les huiles essentielles sont toujours diluées : 2 % est la concentration habituelle pour le corps, 1 % pour le visage.",
  "MR2": "L'odorat est fortement lié aux émotions et aux souvenirs. C'est pourquoi le parfum se choisit avec la cliente ou le client.",
  "MR3": "Les huiles d'agrumes (citron, orange, mandarine, bergamote) peuvent provoquer une décoloration de la peau au soleil ou au solarium.",
  "MR4": "Conservez les huiles essentielles à l'abri de la lumière, au frais et au sec, et pas dans la salle de bain.",
  "MR5": "Un massage du corps entier nécessite en moyenne 20 à 25 ml d'huile de massage."
 },
 "moreFacts": {
  "CW1": "Votre corps est construit comme un puzzle : de petits éléments s'assemblent pour former un tout de plus en plus grand.",
  "CW2": "Votre corps compte 6 niveaux : atomes, molécules, cellules, tissus, organes et systèmes.",
  "CW3": "Un atome est le plus petit composant chimique dont tout ce que vous pouvez imaginer est constitué.",
  "CW4": "Une molécule se forme quand des atomes se lient entre eux.",
  "CW5": "Une cellule est la plus petite unité vivante de votre corps.",
  "CW6": "Votre corps est constitué de cellules qui se comptent en milliards.",
  "CW7": "Presque chaque type de cellule de votre corps est spécialisé selon sa forme, sa taille, sa fonction et son cycle de vie.",
  "CW8": "Un tissu se forme quand des cellules de même forme et de même fonction se rassemblent.",
  "CW9": "Tous les êtres vivants n'ont pas de tissus : certaines formes de vie ne comptent qu'une seule cellule.",
  "CW10": "Un organe est constitué de plusieurs types de tissus qui servent ensemble un but précis.",
  "CW11": "Un système d'organes regroupe plusieurs organes qui assurent ensemble une fonction vitale de votre corps.",
  "CW12": "L'ensemble des systèmes d'organes vous constitue en tant qu'organisme.",
  "NA1": "Sans ongles, des callosités se formeraient sur le bout de vos doigts — et vous sentiriez alors moins bien, pas mieux.",
  "NA2": "Vos ongles facilitent la préhension, surtout des petits objets.",
  "NA3": "Vos ongles protègent votre corps contre l'intrusion de substances étrangères et de bactéries.",
  "NA4": "Des ongles soignés ou négligés influencent l'image que vous donnez aux autres.",
  "NB1": "Des ongles roses indiquent une circulation sanguine saine et normale.",
  "NB2": "Des ongles bleutés peuvent indiquer une mauvaise circulation ou un manque d'oxygène.",
  "NB3": "Des ongles blancs peuvent indiquer une carence en vitamines.",
  "NB4": "Des ongles rouges peuvent indiquer une tension artérielle élevée ou des troubles sanguins.",
  "NC1": "Votre ongle est composé de centaines de couches de cellules kératinisées — comme la couche cornée de votre peau, mais bien plus dure.",
  "NC2": "Contrairement aux cellules de la peau, les cellules mortes kératinisées de votre ongle ne se détachent pas en pellicules.",
  "NC3": "La cystine, principal composant de la kératine, forme des ponts soufrés qui donnent sa solidité à votre ongle.",
  "NC4": "Le zinc n'est pas présent dans l'ongle lui-même, mais il contribue à la production de kératine.",
  "NC5": "Le calcium et le sélénium contribuent tous deux à la solidité de vos ongles.",
  "ND1": "Votre ongle repose avec sa plaque sur le lit unguéal — comme votre corps repose sur un lit.",
  "ND2": "La couleur rosée de votre ongle vient des vaisseaux sanguins du lit unguéal en dessous ; l'ongle lui-même est transparent.",
  "ND3": "Votre plaque unguéale comporte 3 couches : la couche épithéliale (adhérence), la couche spongieuse (solidité) et la couche cornée (protection).",
  "ND4": "La couche spongieuse de votre ongle contient de minuscules pores qui retiennent nutriments, hydratation et graisses.",
  "ND5": "La lunule, ce petit croissant à la base de l'ongle, n'est pas encore entièrement kératinisée et donc plus tendre que le reste.",
  "ND6": "La cuticule protège la racine de votre ongle contre les substances étrangères et les micro-organismes.",
  "NE1": "Les nouvelles cellules de l'ongle se forment dans la racine, pas dans le lit unguéal.",
  "NE2": "Vos ongles poussent en moyenne de 3 mm par mois.",
  "NE3": "Vos ongles poussent plus vite en été qu'en hiver.",
  "NE4": "Un ongle de main pousse 4 fois plus vite qu'un ongle de pied.",
  "NE5": "Un ongle de main se renouvelle en moyenne en 4 à 6 mois ; un ongle de pied peut mettre jusqu'à 18 mois.",
  "NE6": "Les nouvelles cellules de l'ongle naissent par mitose : 1 cellule mère donne 2 cellules filles identiques.",
  "NF1": "Trois fines membranes maintiennent votre ongle en place : l'éponychium, le périonychium et l'hyponychium.",
  "NF2": "L'éponychium relie le repli unguéal proximal à la plaque de l'ongle.",
  "NF3": "L'hyponychium relie le bord libre de l'ongle au lit unguéal.",
  "LL1": "Un lash lift donne à vos propres cils une courbe naturelle et ouvre le regard — sans extensions.",
  "LL2": "Le résultat reste joli environ 8 semaines, selon la vitesse de pousse de vos cils.",
  "LL3": "Les premières 24 heures après votre lash lift : pas d'eau sur les cils, pour que la courbe se fixe bien.",
  "LL4": "Vous dormez sur le ventre ? Réservez plutôt votre lash lift le matin. Une taie d'oreiller en soie aide aussi.",
  "LL5": "L'huile est l'ennemie de votre courbe : utilisez un démaquillant sans huile ou une mousse nettoyante douce.",
  "LL6": "Brossez vos cils chaque jour pour garder la forme, avec une brosse à cils.",
  "LL7": "Après un lift, vous n'avez plus vraiment besoin de mascara.",
  "LT1": "Des cils clairs, blonds ou gris ? Une coloration donne du caractère sans mascara quotidien.",
  "LT2": "Une coloration des cils tient généralement 4 à 6 semaines.",
  "LT3": "La première fois, on choisit une teinte proche de votre couleur naturelle — pas de surprise.",
  "LT4": "Nouvelle cliente chez nous ? Nous faisons un petit test allergique 24 à 48 heures avant.",
  "LT5": "Venez à votre rendez-vous sans mascara et sans extensions de cils.",
  "LT6": "Nous laissons au moins 8 semaines entre deux lash lifts.",
  "LT7": "Enceinte ou allaitante ? Par précaution, nous préférons attendre pour le lift et la coloration.",
  "GV1": "Une peau saine est légèrement acide : le pH idéal se situe autour de 5,5.",
  "GV2": "Une peau vraiment équilibrée est rare — cette peau éclatante « filtrée » d'Instagram est plutôt l'exception que la règle.",
  "GV3": "Dans une peau équilibrée, sébum et hydratation sont en équilibre : environ 25 % de sébum et 75 % d'hydratation.",
  "GV4": "Le type de peau est inné et reste assez stable ; un état de peau (acné, déshydratation, sensibilité...) est temporaire et peut s'améliorer.",
  "GV5": "Une peau sèche peut manquer de lipides (sébostase) ou d'eau (déshydratée) — la première a besoin de nourriture, la seconde d'hydratation.",
  "GV6": "Séborstase = trop peu de sébum, séborrhée = trop de sébum.",
  "GV7": "Après l'été ou le solarium, la peau devient souvent plus grasse.",
  "GV8": "Une peau grasse peut sembler sèche : dans la séborrhée sèche, le sébum reste coincé dans le pore et forme de petites croûtes avec des squames, surtout sur le nez et les sourcils.",
  "GV9": "Une peau grasse bronze bien et se ride moins vite.",
  "GV10": "Un « pot unique pour peau mixte » n'est jamais idéal : le pot ne sait pas où votre peau est grasse ou sèche. Traitez chaque zone séparément.",
  "GV11": "L'huile de jojoba (végétale) et la lanoline (graisse de laine) ressemblent le plus à notre propre sébum.",
  "GV12": "Vers 45 ans, les fibres de collagène et d'élastine fonctionnent moins bien et le manque d'hydratation touche des couches plus profondes.",
  "GV13": "Il existe 6 phototypes : du type I (peau claire, cheveux roux/blonds, brûle très vite) au type VI (bronze très bien, ne brûle jamais).",
  "GV14": "La couperose est parfois appelée « varices du visage ».",
  "GV15": "Les boissons chaudes, les plats épicés, le vin, les épices et le passage du chaud au froid peuvent déclencher la couperose.",
  "GV16": "La couperose active est chaude et rouge, la couperose passive plutôt violette et froide.",
  "GV17": "En cas de couperose : pas de compresses chaudes, pas d'alcool, et de préférence pas de sauna ni de bain de vapeur. Tiède ou frais, voilà le mot d'ordre.",
  "GV18": "Apaisant pour la couperose : tilleul, azulène, kaolin et produits lactés. Renforçant pour les vaisseaux : hamamélis, petit-houx et vigne vierge.",
  "GV19": "Une lotion tonique restaure le pH après le nettoyage — les nettoyants moussants rendent surtout la peau plus alcaline.",
  "GV20": "Une peau humide et assouplie absorbe mieux les soins ; un peeling enzymatique n'est optimal que sur une peau humidifiée.",
  "GV21": "Quelle quantité de peeling ou de crème ? Environ la taille d'une noix.",
  "GV22": "Ne laissez pas un masque à l'argile sécher complètement : gardez-le humide.",
  "GV23": "Un soin du visage professionnel se planifie idéalement toutes les 5 semaines.",
  "GV24": "Pour une peau mature à la maison : panthénol, acide hyaluronique et extrait de levure de vin, et le Q10 comme antioxydant.",
  "GV25": "Un massage par points de pression est apparenté au shiatsu et à l'acupression : pression ciblée sur des points précis, sans huile — agréable contre la tension, la fatigue et les maux de tête.",
  "GV26": "Pendant un soin du visage, vous êtes allongée sur le dos, genoux légèrement plus hauts que les hanches : cela détend et aide le retour du sang vers le cœur.",
  "GV27": "Un soin commence par un massage d'accueil de la nuque, de la racine des cheveux et du cuir chevelu — le premier contact avec la cliente.",
  "GV28": "Dans le drainage lymphatique, on déplace la couche superficielle de la peau par rapport à la couche sous-jacente pour évacuer la lymphe.",
  "GV29": "Une spatule ultrasonique vibre à 25 000–30 000 hertz ; de minuscules bulles microscopiques (cavitation) nettoient les pores.",
  "GV30": "La spatule ultrasonique est indolore et convient aussi aux peaux sensibles.",
  "GV31": "Un vaporisateur facial s'utilise à environ 20 cm du visage, pendant 10 à 15 minutes.",
  "GV32": "Un appareil d'analyse de la peau prend 12 à 15 photos dans différents spectres lumineux et mesure l'hydratation — les changements cutanés naissent en profondeur et ne deviennent souvent visibles que plus tard.",
  "GV33": "Buvez suffisamment d'eau : une peau déshydratée profite d'une hydratation venue de l'intérieur.",
  "GV34": "Le café et l'alcool sont diurétiques. Astuce : buvez un verre d'eau en même temps que votre café.",
  "GV35": "On trouve des antioxydants contre les radicaux libres notamment dans le vin rouge, le brocoli et le chocolat noir.",
  "GV36": "Selon le cours, une alimentation trop riche en protéines n'est pas bonne pour une peau manquant de lipides.",
  "GV37": "Remettez une carte beauté : le soin effectué, les produits recommandés et la date idéale du prochain rendez-vous.",
  "GV38": "Une brûlure, par exemple due à la vapeur ? De l'eau, de l'eau, de l'eau… le reste vient après.",
  "SK1": "Après la peau déshydratée, la peau mixte est le type de peau le plus fréquent.",
  "SK2": "Votre peau est composée d'environ 70 à 72 % d'eau.",
  "SK3": "Environ 1,5 kg de micro-organismes vivent sur votre peau — dix fois plus que vos propres cellules corporelles.",
  "SK4": "La sueur en elle-même ne sent rien. L'odeur n'apparaît qu'au contact des bactéries de la peau.",
  "SK5": "Votre nez est l'endroit le plus densément peuplé de votre visage ; environ 2,5 millions de micro-organismes vivent par cm² sous vos aisselles.",
  "SK6": "L'épiderme n'a ni vaisseaux sanguins ni nerfs : il est nourri par le derme en dessous.",
  "SK7": "La perte d'hydratation de la peau commence déjà environ 15 minutes après la naissance.",
  "SK8": "Les rides d'expression apparaissent vers 35 ans, les sillons plus profonds comme le sillon nasogénien vers 45 ans.",
  "SK9": "La peau autour des yeux est fine et compte peu de glandes sébacées. Un masque en poudre n'y est donc pas une bonne idée.",
  "SK10": "La paume des mains et la plante des pieds absorbent le moins les produits ; le visage et les aisselles, le plus.",
  "SK11": "Une peau chaude, humide et bien irriguée absorbe mieux les soins qu'une peau froide et sèche.",
  "SK12": "Plus de crème n'est pas mieux : une fois la couche cornée saturée, le reste ne pénètre plus.",
  "SK13": "Le collagène d'une crème est trop volumineux pour pénétrer. Le collagène hydrolysé (fragmenté), lui, le peut.",
  "SK14": "L'acide hyaluronique peut retenir jusqu'à six litres d'eau par gramme, mais n'ajoute pas d'hydratation lui-même : il retient celle déjà présente.",
  "SK15": "Une peau sèche peut contenir jusqu'à 50 % de moins d'urée (un hydratant naturel).",
  "SK16": "UVA = A pour « Aging » (vieillissement), UVB = B pour « Burning » (brûlure), UVC = C pour « Catastrophe ».",
  "SK17": "Les UVA représentent 95 % des UV qui nous atteignent, sont présents toute l'année et traversent nuages et vitres.",
  "SK18": "Classes de FPS : faible 6-10, moyenne 15-25, élevée 30-50, très élevée 50+.",
  "SK19": "Le logo UVA signifie que la protection UVA atteint au moins un tiers du FPS.",
  "SK20": "Pour les enfants : au moins un FPS 30 avec protection UVA. Une crème abordable appliquée généreusement vaut mieux qu'une chère utilisée avec parcimonie.",
  "SK21": "L'autobronzant et les accélérateurs de bronzage donnent de la couleur, mais aucune protection contre les UV.",
  "SK22": "Choisissez des lunettes de soleil avec marquage CE, de préférence CE-3 pour les enfants. Des verres foncés sans filtre UV dilatent les pupilles et laissent entrer plus d'UV.",
  "SK23": "Les vêtements foncés et tissés serré protègent mieux que les vêtements clairs. La valeur UPF d'un vêtement ne disparaît pas au lavage.",
  "SK24": "Du parfum sur une peau exposée au soleil peut provoquer des taches pigmentaires.",
  "SK25": "Le soleil aide votre corps à produire de la vitamine D, mais trop de soleil dessèche la peau et peut aggraver la couperose.",
  "SK26": "Les vitamines C et E se renforcent mutuellement dans la lutte contre les radicaux libres.",
  "SK27": "Les acides de fruits (AHA) fonctionnent mieux en cure : une peau plus douce après 14 jours, mais pas plus de 4 semaines d'affilée.",
  "SK28": "L'azulène est le composé bleu et apaisant extrait de la camomille.",
  "SK29": "Il existe plus de 200 espèces d'aloès, mais un seul véritable aloe vera (« vera » signifie « vrai »).",
  "SK30": "La paraffine et la vaseline donnent une sensation de douceur immédiate, mais utilisées trop souvent, elles peuvent perturber la régulation naturelle de l'hydratation de la peau.",
  "SK31": "Naturel ne veut pas toujours dire sans risque d'allergie : camomille, arnica, aloe vera et huiles essentielles peuvent aussi provoquer des allergies.",
  "SK32": "Hypoallergénique signifie « moins de risque d'allergie », pas une garantie.",
  "SK33": "Sur l'étiquette, les ingrédients sont listés du plus au moins présent. Si « aqua » arrive en premier, le produit est surtout de l'eau.",
  "SK34": "« Cruelty-free » n'est pas la même chose que « vegan » : non testé sur les animaux peut quand même contenir du miel.",
  "SK35": "Jetez un produit ouvert après un an, ou plus tôt si l'odeur ou la couleur change. Prélevez dans un pot avec une spatule.",
  "SK36": "Les microbilles de gommage en plastique finissent dans la mer. Alternatives naturelles : noyau d'abricot broyé, sel ou sucre.",
  "SK37": "Le parfum contient 20 à 40 % de concentré, l'eau de parfum 10 à 20 %, l'eau de toilette 5 à 10 %, l'eau de cologne 2 à 3 %.",
  "SK38": "Ne jugez un parfum qu'après un quart d'heure sur la peau : c'est là que les notes de cœur ressortent.",
  "SK39": "L'eau de rose est le « sous-produit » de la distillation de l'huile de rose : un hydrolat.",
  "SK40": "Les huiles essentielles sont très puissantes et s'utilisent toujours diluées : un peu suffit amplement.",
  "SK41": "Après de l'huile de bergamote ou d'orange sur la peau, restez hors du soleil au moins 12 heures, sinon des taches brunes peuvent apparaître.",
  "BR1": "Un poil de sourcil pousse activement environ 1 à 2 mois, puis vient une courte phase de transition et une phase de repos de 2 à 4 mois.",
  "BR2": "À tout moment, seuls 40 % environ de vos poils de sourcils sont en phase de croissance. C’est pourquoi on laisse reposer les sourcils entre deux soins.",
  "BR3": "Une brow lamination donne un joli effet « brushed-up » qui tient environ 4 à 6 semaines.",
  "BR4": "Une lamination agit en deux étapes : d’abord les liaisons de la kératine du poil sont assouplies, puis elles sont refixées dans la nouvelle forme.",
  "BR5": "Le henné et la brow lamination ne se combinent pas le même jour : c’est l’un ou l’autre. Une teinture classique après une lamination, c’est possible.",
  "BR6": "Premier henné des sourcils ? On commence avec une teinte un peu plus claire ou un temps de pose plus court, pour s’habituer en douceur au nouveau look.",
  "BR7": "Effet ombré : on retire un peu plus tôt la couleur au début du sourcil, qui commence ainsi en douceur et s’intensifie vers la queue.",
  "BR8": "La teinture classique ne colore que les poils. Le henné teinte aussi légèrement la peau en dessous, pour un effet plus fourni.",
  "BR9": "Une alimentation riche en protéines, les vitamines C et B et un massage doux favorisent une pousse forte, sourcils compris.",
  "BR10": "Le henné est d’abord testé sur une petite zone de peau. Après 48 heures, on sait que la peau le tolère bien.",
  "MN1": "Les hommes utilisent du « maquillage » depuis la préhistoire : les chasseurs se coloraient le visage pour se camoufler.",
  "MN2": "La peau masculine est souvent plus épaisse, avec plus de glandes sébacées et plus grandes : une peau un peu plus grasse est donc normale chez l’homme.",
  "MN3": "Le pH de la peau masculine est un peu plus élevé (environ 5,6 à 6,3) que celui de la peau féminine (environ 5,1 à 5,8).",
  "MN7": "Le rasage épaissit peu à peu la couche supérieure de la peau et peut provoquer des poils incarnés. Un peeling doux aide.",
  "MN8": "Les poils masculins du dos ou du torse sont plus forts : on épile donc par petites bandes, avec un soin apaisant après.",
  "MN9": "Les poils du nez apparaissent souvent vers 40 ans, ceux des oreilles vers 50. On peut les retirer soigneusement au salon.",
  "HV1": "Votre épiderme se renouvelle environ tous les 28 jours : de nouvelles cellules remontent depuis la couche la plus profonde.",
  "HV2": "Avec les années, ce renouvellement ralentit à environ 5 à 6 semaines. Un peeling doux régulier redonne alors un coup de fraîcheur.",
  "HV3": "La barrière cutanée ressemble à un mur de briques : les cellules sont les briques, les lipides le ciment qui tient le tout.",
  "HV4": "Les rides dynamiques n’apparaissent qu’en bougeant, en souriant ou en fronçant. Les rides statiques restent visibles au repos.",
  "HV5": "Les pattes d’oie viennent aussi de la lecture ou des écrans. La peau autour des yeux est fine : offrez-lui un soin des yeux.",
  "HV6": "La lumière du soleil se compose d’environ 50 % d’infrarouges (ressentis comme chaleur), 45 % de lumière visible et seulement 5 % d’UV.",
  "HV7": "Le vieillissement de la peau dépend des gènes et du mode de vie : soleil, sommeil, alimentation et détente font une grande différence.",
  "HV8": "Une tache de vieillesse a aussi de plus jolis noms : tache solaire, ou même « tache d’expérience ».",
  "HS1": "Pendant un massage aux pierres chaudes, les pierres sont à environ 50 °C : délicieusement chaudes et toujours agréables.",
  "HS2": "Après chaque soin, les pierres sont nettoyées et frottées d’huile d’arbre à thé, ce qui leur donne peu à peu leur beau noir profond.",
  "HS3": "Un massage aux pierres chaudes est volontairement lent : les pierres ont besoin de temps pour transmettre leur chaleur aux muscles.",
  "HS4": "Pour les pierres chaudes, on utilise une huile douce et relaxante comme l’huile d’amande douce, jamais une huile chauffante : les pierres chauffent déjà.",
  "HS5": "Une pierre trop chaude ou pas assez ? Dites-le simplement, on l’ajuste aussitôt.",
  "LS1": "Un rehaussement de cils les fait paraître plus longs, pas plus fournis. Pour plus de volume, une touche de mascara fait le reste.",
  "LS2": "Pour un rehaussement, les cils doivent mesurer au moins 4 millimètres environ.",
  "LS3": "Un cheveu ou un cil a trois couches : le cœur (moelle), le cortex qui donne couleur et force, et la cuticule transparente qui protège le tout.",
  "LS4": "Après un rehaussement, les cils absorbent plus vite la teinture : on la laisse donc poser moins longtemps que d’habitude.",
  "WX1": "Pour une bonne épilation, les poils doivent mesurer au moins un demi-centimètre environ.",
  "WX2": "À la cire, le poil est retiré avec sa racine : il repousse plus lentement et souvent plus fin avec le temps.",
  "WX3": "La cire tiède ne dépasse jamais 40 °C environ. La température est toujours testée d’abord à l’intérieur du poignet.",
  "WX4": "Un peu de démangeaison quelques semaines après l’épilation ? Ce sont les nouveaux poils qui repoussent. Un gommage doux les aide à sortir.",
  "WX5": "Après l’épilation des aisselles, laissez la peau se reposer : attendez quelques heures avant le déodorant.",
  "WX6": "Les poils de duvet (vellus) sont doux, incolores et dépassent rarement 1 centimètre.",
  "WX7": "Un cheveu pousse d’environ 0,3 mm par jour, et en perdre 60 à 100 par jour est tout à fait normal.",
  "WX8": "Peau moite par une journée chaude ? Une pointe de talc permet à la cire de n’emporter que les poils.",
  "MC1": "Votre main compte 27 os : 8 au poignet, 5 dans la paume et 14 phalanges.",
  "MC2": "Pour une lime : plus le chiffre (grit) est bas, plus elle est grosse. Pour les ongles naturels, on prend une lime fine vers 180, et 600 ou plus pour polir.",
  "MC3": "Une petite tache blanche sur l’ongle vient en général d’un petit choc et disparaît en poussant.",
  "MC4": "De fines stries dans la longueur de l’ongle sont en général sans gravité et plus fréquentes avec l’âge.",
  "MC5": "Entre 5 et 30 ans, les ongles poussent le plus vite. Ensuite, ils ralentissent.",
  "MC6": "Vos mains sont votre carte de visite : souvent la première chose que l’on remarque.",
  "BS1": "Un gommage corporel au sel marin rend la peau douce et éclatante, et stimule le renouvellement cellulaire et la circulation.",
  "BS2": "Après un gommage, la peau absorbe beaucoup mieux le soin suivant, comme un enveloppement ou une huile.",
  "BS3": "Les meilleurs moments pour un gommage corporel : en fin d’hiver, avant l’été et quelques jours avant une épilation.",
  "BS4": "Un gommage complet commence par l’arrière du corps et passe ensuite à l’avant.",
  "MU1": "Le muscle couturier (sartorius) doit son nom à la position du tailleur : il aide à plier le genou et à tourner la cuisse vers l’extérieur.",
  "MU2": "Le muscle masséter se crispe souvent avec le stress. Un massage doux de la mâchoire peut être délicieusement relaxant.",
  "MU3": "Grâce au long muscle du cou (sterno-cléido-mastoïdien), vous pouvez tourner et hocher la tête."
 }
};

  I18N.fr = FR.i18n;
  if (typeof price2027Texts === "function") price2027Texts();
  window.KID_CONTENT_FR = FR.kid;
  window.SUN_TIP_FR = FR.sunTip;

  const setFr = (obj, val) => { if (obj && typeof val === "string") obj.fr = val; };

  TREATMENTS_CATALOG.forEach(tr => {
    const src = FR.treatments[tr.id];
    if (!src) { console.warn("FR: no translation for treatment", tr.id); return; }
    ["benefits","funfact","aftercare","caution"].forEach(f => { if (tr[f]) setFr(tr[f], src[f]); });
  });

  Object.keys(PRODUCT_CATEGORIES).forEach(cid => {
    const cat = PRODUCT_CATEGORIES[cid], src = FR.products[cid];
    if (!src) { console.warn("FR: no translation for product category", cid); return; }
    setFr(cat.label, src.label);
    cat.products.forEach(p => setFr(p.usage, src.usage[p.id]));
  });

  KIDS_DRINKS.forEach(d => setFr(d.name, FR.kidsDrinks[d.id]));
  BOOKING_SLOTS.forEach(s => setFr(s, FR.slots[s.id]));
  CURRENT_ACTIONS.forEach(a => {
    const src = FR.actions[a.id]; if (!src) return;
    setFr(a.title, src.title); setFr(a.text, src.text);
  });

  PRICE_LIST.forEach(sec => {
    const src = FR.price[sec.id];
    if (!src) { console.warn("FR: no translation for price section", sec.id); return; }
    setFr(sec.title, src.title);
    if (sec.note) setFr(sec.note, src.note);
    sec.items.forEach((it, i) => {
      const row = src.items.find(r => r[0] === it.n.nl);
      if (!row) { if (typeof it.n.fr !== "string") console.warn("FR: price item mismatch", sec.id, i, it.n.nl); return; }
      setFr(it.n, row[1]);
      if (it.d) setFr(it.d, row[2]);
      if (it.note) setFr(it.note, row[3]);
    });
  });

  HOUSE_RULES.forEach(sec => {
    const src = FR.houseRules[sec.id];
    if (!src) { console.warn("FR: no translation for house rules section", sec.id); return; }
    setFr(sec.title, src.title);
    if (sec.intro) setFr(sec.intro, src.intro);
    if (sec.outro) setFr(sec.outro, src.outro);
    sec.groups.forEach((g, gi) => {
      const sg = src.groups[gi];
      if (!sg || sg.items.length !== g.items.length) { console.warn("FR: house rules group mismatch", sec.id, gi); return; }
      if (g.title) setFr(g.title, sg.title);
      g.items.forEach((it, ii) => setFr(it, sg.items[ii]));
    });
  });

  SKIN_FACTS.forEach(f => setFr(f, FR.facts[f.code]));
  if (typeof PRACTICE_FACTS !== "undefined") {
    PRACTICE_FACTS.forEach(f => setFr(f, FR.practiceFacts[f.code]));
  }
  [CELL_FACTS, NAIL_FACTS, LASH_FACTS, FACIAL_FACTS, SKINKNOW_FACTS, (typeof EXTRA_FACTS !== "undefined" ? EXTRA_FACTS : undefined)].forEach(arr => {
    if (typeof arr !== "undefined") arr.forEach(f => setFr(f, FR.moreFacts[f.code]));
  });

  if (typeof CONDITION_FACTS !== "undefined") {
    CONDITION_FACTS.forEach(f => {
      setFr(f, FR.conditionFacts[f.code]);
      const kopFr = FR.conditionKop[f.code];
      if (kopFr) f.kopFr = kopFr;
    });
  }

  /* Fail-safe: anything still without French falls back to English,
     so the app never shows "undefined". */
  (function fill(o){
    if (!o || typeof o !== "object") return;
    if (!Array.isArray(o) && typeof o.nl === "string" && typeof o.en === "string"){
      if (typeof o.fr !== "string") o.fr = o.en;
      return;
    }
    Object.keys(o).forEach(k => fill(o[k]));
  })([TREATMENTS_CATALOG, PRODUCT_CATEGORIES, KIDS_DRINKS, PRICE_LIST, BOOKING_SLOTS, CURRENT_ACTIONS, HOUSE_RULES, SKIN_FACTS, CONDITION_FACTS, PRACTICE_FACTS, CELL_FACTS, NAIL_FACTS, LASH_FACTS, FACIAL_FACTS, SKINKNOW_FACTS]);
})();
