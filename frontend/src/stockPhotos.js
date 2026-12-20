// תמונות להמחשה למתכונים בלי תמונה, לפי שם המתכון. נוספות רק כשהמנהלת בוחרת "הוספת תמונות" בתפריט.
// קישורים ל-Wikimedia Commons, שום תמונה לא נשמרת במאגר.
const URLS = {
  "b-naan": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Annapurna_Naan.jpg/960px-Annapurna_Naan.jpg",
  "b-pretzel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/BrezelnSalz02_%28cropped%29.JPG/960px-BrezelnSalz02_%28cropped%29.JPG",
  "b-brioche": "https://upload.wikimedia.org/wikipedia/commons/4/4a/Brioche.jpg",
  "b-ciabatta": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Ciabatta_cut.JPG/960px-Ciabatta_cut.JPG",
  "b-flat": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Flatbread.JPG/960px-Flatbread.JPG",
  "b-jachnun": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Jachnun.jpg/960px-Jachnun.jpg",
  "b-kaiser": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Kaisersemmel-.jpg/960px-Kaisersemmel-.jpg",
  "b-lahoh": "https://upload.wikimedia.org/wikipedia/commons/4/44/LahohS.jpg",
  "b-malawach": "https://upload.wikimedia.org/wikipedia/commons/7/78/Malawach.jpg",
  "b-zopf": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Oster-Zopf_Allerheiligenstriezel.JPG/960px-Oster-Zopf_Allerheiligenstriezel.JPG",
  "b-parker": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Parker_House_Rolls_--_2026-05-31.jpg/960px-Parker_House_Rolls_--_2026-05-31.jpg",
  "b-buns": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Sesame_seed_hamburger_buns.jpg/960px-Sesame_seed_hamburger_buns.jpg",
  "b-simit": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Simit-2x.JPG/960px-Simit-2x.JPG",
  "b-sourdough": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Sourdough_Bread_Loaf.jpg/960px-Sourdough_Bread_Loaf.jpg",
  "b-tiger": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Tiger_Giraffe_Bread_Rolls_%289130659366%29.jpg/960px-Tiger_Giraffe_Bread_Rolls_%289130659366%29.jpg",
  "b-whole": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Vegan_no-knead_whole_wheat_bread_loaf%2C_September_2010.jpg/960px-Vegan_no-knead_whole_wheat_bread_loaf%2C_September_2010.jpg",
  "b-white": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Wei%C3%9Fbrot-1.jpg/960px-Wei%C3%9Fbrot-1.jpg",
  "b-kubaneh": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Yemenite_Kubaneh.jpg/960px-Yemenite_Kubaneh.jpg",
  "creme-brulee": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg/960px-2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg",
  "coleslaw": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/2015-12-20_Spitzkohlsalat_mit_M%C3%B6hren_anagoria.JPG/960px-2015-12-20_Spitzkohlsalat_mit_M%C3%B6hren_anagoria.JPG",
  "alfajores": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/AlfajoresP1115215_02.jpg/960px-AlfajoresP1115215_02.jpg",
  "apple-cake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Apple_juicy_cake_%282%29.jpg/960px-Apple_juicy_cake_%282%29.jpg",
  "apple-pie": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Apple_pie_14.jpg/960px-Apple_pie_14.jpg",
  "eggplant-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Baba_Ganoush_05of05_%288735238183%29.jpg/960px-Baba_Ganoush_05of05_%288735238183%29.jpg",
  "bagel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Bagel_with_sesame_3.jpg/960px-Bagel_with_sesame_3.jpg",
  "baguette": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Baguettes%2C_Paris%2C_France_-_panoramio.jpg/960px-Baguettes%2C_Paris%2C_France_-_panoramio.jpg",
  "cheesecake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Baked_cheesecake_with_raspberries_and_blueberries.jpg/960px-Baked_cheesecake_with_raspberries_and_blueberries.jpg",
  "banana-bread": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Banana_bread_slices.jpg/960px-Banana_bread_slices.jpg",
  "chocolate-balls": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Brigadeiro.jpg/960px-Brigadeiro.jpg",
  "bundt-cake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Bundt_Cake_with_Grapes_001.jpg/960px-Bundt_Cake_with_Grapes_001.jpg",
  "burekas": "https://upload.wikimedia.org/wikipedia/commons/1/13/Burek_trokut_1.png",
  "biscotti": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Cantuccini-Toscani.jpg/960px-Cantuccini-Toscani.jpg",
  "caramel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Caramel-2.jpg/960px-Caramel-2.jpg",
  "carrot-cake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Carrot_cake_at_America_Graffiti_%28cropped%29.jpg/960px-Carrot_cake_at_America_Graffiti_%28cropped%29.jpg",
  "challah": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Challah_Bread_Six_Braid_1.JPG/960px-Challah_Bread_Six_Braid_1.JPG",
  "blintzes": "https://upload.wikimedia.org/wikipedia/commons/3/31/Cheese_blintzes_with_blackberries.jpg",
  "chicken-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Chicken_Noodle_Soup.jpg/960px-Chicken_Noodle_Soup.jpg",
  "choc-chip-cookies": "https://upload.wikimedia.org/wikipedia/commons/b/b4/Choco_chip_cookie.png",
  "babka": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Chocolate_Babka_-_31706252800.jpg/960px-Chocolate_Babka_-_31706252800.jpg",
  "chocolate-mousse": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Chocolate_coffee_mousse.jpg/960px-Chocolate_coffee_mousse.jpg",
  "chocolate-cake": "https://upload.wikimedia.org/wikipedia/commons/5/55/Chocolate_fudge_cake.jpg",
  "brownies": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Chocolatebrownie.JPG/960px-Chocolatebrownie.JPG",
  "cholent": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Chol_001.jpg/960px-Chol_001.jpg",
  "cinnamon-rolls": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Cinnamon_roll_in_Stockholm.jpg/960px-Cinnamon_roll_in_Stockholm.jpg",
  "donuts": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Classic_Hanukkah_sufganiyot.JPG/960px-Classic_Hanukkah_sufganiyot.JPG",
  "croissant": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Croissant-Petr_Kratochvil.jpg/960px-Croissant-Petr_Kratochvil.jpg",
  "cupcakes": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Cupcakes%2C_chocolate_and_strawberry_flavour.jpg/960px-Cupcakes%2C_chocolate_and_strawberry_flavour.jpg",
  "egg-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Egg_salad_01.jpg/960px-Egg_salad_01.jpg",
  "falafel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Falafels_2.jpg/960px-Falafels_2.jpg",
  "bean-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Fasolada.JPG/960px-Fasolada.JPG",
  "fried-fish": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Fish%2C_chips_and_mushy_peas.jpg/960px-Fish%2C_chips_and_mushy_peas.jpg",
  "focaccia": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Focaccia_with_Crumb.jpg/960px-Focaccia_with_Crumb.jpg",
  "french-toast": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/FrenchToast.JPG/960px-FrenchToast.JPG",
  "fries": "https://upload.wikimedia.org/wikipedia/commons/8/83/French_Fries.JPG",
  "fruit-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Fruktsallad_%28Fruit_salad%29.jpg/960px-Fruktsallad_%28Fruit_salad%29.jpg",
  "bread": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Korb_mit_Br%C3%B6tchen.JPG/960px-Korb_mit_Br%C3%B6tchen.JPG",
  "couscous": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Moroccan_cuscus%2C_from_Casablanca%2C_September_2018.jpg/960px-Moroccan_cuscus%2C_from_Casablanca%2C_September_2018.jpg",
  "baked-potatoes": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Potato_wedges_at_Mensa_Paderborn_%2811956794164%29.jpg/960px-Potato_wedges_at_Mensa_Paderborn_%2811956794164%29.jpg",
  "cake": "https://upload.wikimedia.org/wikipedia/commons/0/04/Pound_layer_cake.jpg",
  "dressing": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Thousand-Island-Dressing.jpg/960px-Thousand-Island-Dressing.jpg",
  "chocolate": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Three_Bars_%281%29.jpg/960px-Three_Bars_%281%29.jpg",
  "eclair": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Two_Safeway_Chocolate_Eclairs_%2819043880936%29.jpg/960px-Two_Safeway_Chocolate_Eclairs_%2819043880936%29.jpg",
  "crumble": "https://upload.wikimedia.org/wikipedia/commons/2/2d/Vegan_apple_crumble_%288293111737%29.jpg",
  "pasta": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg/960px-%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg",
  "pudding": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/2020-03-08_23_43_19_Jell-O_chocolate_pudding_in_the_Dulles_section_of_Sterling%2C_Loudoun_County%2C_Virginia.jpg/960px-2020-03-08_23_43_19_Jell-O_chocolate_pudding_in_the_Dulles_section_of_Sterling%2C_Loudoun_County%2C_Virginia.jpg",
  "pot-roast": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/American_pot_roast.jpg/960px-American_pot_roast.jpg",
  "hamantash": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/DateHamantash.jpg/960px-DateHamantash.jpg",
  "lentil-soup": "https://upload.wikimedia.org/wikipedia/commons/6/61/EgFoodLentilSoup.jpg",
  "green-salad": "https://upload.wikimedia.org/wikipedia/commons/9/93/Fattoush_mixed-salad.jpg",
  "omelette": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/FoodOmelete.jpg/960px-FoodOmelete.jpg",
  "pancakes": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg/960px-Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg",
  "garlic-bread": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Garlicbread.jpg/960px-Garlicbread.jpg",
  "gefilte-fish": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Gefilte_fish_topped_with_slices_of_carrot.jpg/960px-Gefilte_fish_topped_with_slices_of_carrot.jpg",
  "granola": "https://upload.wikimedia.org/wikipedia/commons/9/94/Granola%2C_yogurt%2C_fruit._%2816696981528%29.jpg",
  "greek-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Greece_Food_Horiatiki.JPG/960px-Greece_Food_Horiatiki.JPG",
  "goulash": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Gulyas080.jpg/960px-Gulyas080.jpg",
  "fudge": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Handmade_fruit_fudge_squares.jpg/960px-Handmade_fruit_fudge_squares.jpg",
  "pumpkin-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/K%C3%BCrbissuppe_mit_Kern%C3%B6l.JPG/960px-K%C3%BCrbissuppe_mit_Kern%C3%B6l.JPG",
  "hummus": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Lebanese_style_hummus.jpg/960px-Lebanese_style_hummus.jpg",
  "lemon-tart": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Lemon_tart_-_star5112.jpg/960px-Lemon_tart_-_star5112.jpg",
  "marble-cake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Marmorkuchen.jpg/960px-Marmorkuchen.jpg",
  "matzah-balls": "https://upload.wikimedia.org/wikipedia/commons/0/0f/Matzah_balls.JPG",
  "roast-chicken": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg/960px-Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg",
  "meringue": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Meringues_9027.jpg/960px-Meringues_9027.jpg",
  "rice": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Meshi_001.jpg/960px-Meshi_001.jpg",
  "malabi": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Mhallabiyyeh_%28Arabic_milk_pudding%29.jpg/960px-Mhallabiyyeh_%28Arabic_milk_pudding%29.jpg",
  "minestrone": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Minestrone_soup_%285%29.jpg/960px-Minestrone_soup_%285%29.jpg",
  "gingerbread": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Mjuk_pepparkaka_med_lingon.jpg/960px-Mjuk_pepparkaka_med_lingon.jpg",
  "mustard-dressing": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Mustard.JPG/960px-Mustard.JPG",
  "muffins": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/NCI_Visuals_Food_Muffins.jpg/960px-NCI_Visuals_Food_Muffins.jpg",
  "pizza": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg/960px-Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg",
  "kugel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Noodle_Kugel.jpg/960px-Noodle_Kugel.jpg",
  "halva": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Orient_sweets_%28special_halva%29_Samarkand%2C_Siyab.jpg/960px-Orient_sweets_%28special_halva%29_Samarkand%2C_Siyab.jpg",
  "panna-cotta": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Panna_Cotta_with_cream_and_garnish.jpg/960px-Panna_Cotta_with_cream_and_garnish.jpg",
  "pasta-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Pasta_salad_closeup.JPG/960px-Pasta_salad_closeup.JPG",
  "pavlova": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Pavlova_dessert.JPG/960px-Pavlova_dessert.JPG",
  "pb-cookies": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Peanut_butter_cookies%2C_September_2009.jpg/960px-Peanut_butter_cookies%2C_September_2009.jpg",
  "pita": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Pita_Bread.jpg/960px-Pita_Bread.jpg",
  "potato-kugel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Potato_kugel.jpg/960px-Potato_kugel.jpg",
  "potato-salad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Potato_salad_%281%29.jpg/960px-Potato_salad_%281%29.jpg",
  "quiche": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Quiche.jpg/960px-Quiche.jpg",
  "ratatouille": "https://upload.wikimedia.org/wikipedia/commons/3/37/Ratatouille_home_cooked.jpg",
  "israeli-salad": "https://upload.wikimedia.org/wikipedia/commons/0/04/Salad.jpg",
  "meatballs": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Soup_with_meatballs-01.jpg",
  "mashed-potatoes": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Sous_vide_mashed_potatoes.jpg/960px-Sous_vide_mashed_potatoes.jpg",
  "macarons": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/VanillaMacaron.jpg/960px-VanillaMacaron.jpg",
  "ice-cream": "https://upload.wikimedia.org/wikipedia/commons/f/f3/Vanilla_Ice_Cream_Cone_at_Camp_Manitoulin.jpg",
  "onion-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Zwiebelsuppe-RZ.jpg/960px-Zwiebelsuppe-RZ.jpg",
  "stew": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Beef_bourguignon_NYT.jpg/960px-Beef_bourguignon_NYT.jpg",
  "schnitzel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Breitenlesau_Krug_Br%C3%A4u_Schnitzel.JPG/960px-Breitenlesau_Krug_Br%C3%A4u_Schnitzel.JPG",
  "rugelach": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/ChocolateRugelach.JPG/960px-ChocolateRugelach.JPG",
  "sugar-cookies": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Grannie_Gilbert%27s_Sugar_Cookies.jpg/960px-Grannie_Gilbert%27s_Sugar_Cookies.jpg",
  "smoothie": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Kiwi_Smoothie.jpg/960px-Kiwi_Smoothie.jpg",
  "stuffed-peppers": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Quinoa_stuffed_peppers.jpg/960px-Quinoa_stuffed_peppers.jpg",
  "tart": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Raspberry_tart.jpg/960px-Raspberry_tart.jpg",
  "shakshuka": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Shakshuka_by_Calliopejen1.jpg/960px-Shakshuka_by_Calliopejen1.jpg",
  "swiss-roll": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Sri_Lankan_Swiss_roll.jpg/960px-Sri_Lankan_Swiss_roll.jpg",
  "sorbet": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Strawberry_sorbet_zoomed.jpg/960px-Strawberry_sorbet_zoomed.jpg",
  "strudel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Strudel.jpg/960px-Strudel.jpg",
  "tzimmes": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Sweet_Potato_Pear_Tzimmes_%28140491615%29.jpeg/960px-Sweet_Potato_Pear_Tzimmes_%28140491615%29.jpeg",
  "tabbouleh": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Tabouleh_1.JPG/960px-Tabouleh_1.JPG",
  "tahini": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Tahina.JPG/960px-Tahina.JPG",
  "tiramisu": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Tiramisu_-_Raffaele_Diomede.jpg/960px-Tiramisu_-_Raffaele_Diomede.jpg",
  "tomato-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Tomato_soup%2C_plant-based_%2844040252791%29.jpg/960px-Tomato_soup%2C_plant-based_%2844040252791%29.jpg",
  "truffles": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Truffles_with_nuts_and_chocolate_dusting_in_detail.jpg/960px-Truffles_with_nuts_and_chocolate_dusting_in_detail.jpg",
  "vegetable-soup": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Vegetable_udon_noodle_soup.jpg/960px-Vegetable_udon_noodle_soup.jpg",
  "sponge-cake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Victoria_Sponges.jpg/960px-Victoria_Sponges.jpg",
  "waffles": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Waffles_with_Strawberries.jpg/960px-Waffles_with_Strawberries.jpg"
}

// [קובץ, שמות בעברית ובאנגלית]
const PHOTOS = [
  // עוגות
  ['chocolate-cake', 'עוגת שוקולד, עוגה שוקולד, עוגת שוקו, עוגת קקאו, עוגה כושית, chocolate cake'],
  ['cheesecake', 'עוגת גבינה, עוגות גבינה, גבינה פירורים, cheesecake, cheese cake'],
  ['carrot-cake', 'עוגת גזר, carrot cake'],
  ['apple-cake', 'עוגת תפוחים, עוגת תפוחי עץ, apple cake'],
  ['gingerbread', 'עוגת דבש, לקח, דובשניות, honey cake, gingerbread'],
  ['marble-cake', 'עוגת שיש, עוגת השיש, marble cake'],
  ['sponge-cake', 'עוגת ספוג, עוגת טורט, טורט, עוגת וניל, עוגה לבנה, sponge cake, vanilla cake'],
  ['bundt-cake', 'עוגה בחושה, עוגות בחושות, בחושה, עוגת תפוזים, עוגת לימון, עוגת יוגורט, עוגת קוקוס, bundt cake, orange cake, lemon cake, coffee cake'],
  ['swiss-roll', 'רולדה, רולדת, רולדות, swiss roll, roulade'],
  ['babka', 'בבקה, קראנץ, עוגת שמרים, עוגות שמרים, שמרים, babka, yeast cake'],
  ['banana-bread', 'עוגת בננות, עוגת בננה, לחם בננות, banana bread, banana cake'],
  ['brownies', 'בראוניס, בראוני, בלונדיז, brownies, brownie, blondies'],
  ['muffins', 'מאפינס, מאפין, muffins, muffin'],
  ['cupcakes', 'קאפקייקס, קאפקייק, cupcakes, cupcake'],
  ['cinnamon-rolls', 'שושנים, שושני שמרים, שבלולי קינמון, סינבון, שבלולים, cinnamon rolls, cinnamon buns'],
  ['strudel', 'שטרודל, strudel'],
  ['pavlova', 'פבלובה, פאבלובה, pavlova'],
  ['cake', 'עוגה, עוגת, עוגות, cake, cakes'],
  // עוגיות
  ['choc-chip-cookies', "עוגיות שוקולד צ'יפס, עוגיות שוקולד, שוקולד צ'יפס, chocolate chip cookies, chocolate cookies, chip cookies"],
  ['rugelach', 'רוגלך, רוגעלך, rugelach'],
  ['biscotti', 'ביסקוטי, קנטוציני, מנדלברויט, biscotti'],
  ['alfajores', 'אלפחורס, alfajores'],
  ['hamantash', 'אוזני המן, אוזן המן, hamantaschen, hamantash'],
  ['macarons', 'מקרון, מקרונים, macarons, macaron'],
  ['sugar-cookies', 'עוגיות חמאה, עוגיות סוכר, עוגיות חתוכות, עוגיות וניל, sugar cookies, butter cookies'],
  ['meringue', 'מרנג, נשיקות, meringue'],
  ['pb-cookies', 'עוגיות, עוגייה, עוגיה, ביסקוויטים, עוגיות טחינה, cookies, cookie, biscuits'],
  // לחמים ומאפים
  ['challah', 'חלה, חלות, challah'],
  ['bagel', "בייגל, בייגלס, בייגל'ס, בייגלים, כעכים, bagel, bagels"],
  ['baguette', 'בגט, באגט, baguette'],
  ['focaccia', "פוקאצ'ה, פוקצ'ה, focaccia"],
  ['pita', 'פיתה, פיתות, pita'],
  ['garlic-bread', 'לחם שום, garlic bread'],
  ['bread', 'לחם, לחמים, bread'],
  ['b-buns', 'לחמניות, לחמנייה, לחמניה, לחמניית, buns, rolls, bread rolls'],
  ['b-sourdough', 'לחם מחמצת, לחם כפרי, sourdough'],
  ['b-whole', 'לחם מלא, לחם כוסמין, לחם שיפון, לחם דגנים, לחם בריאות, whole wheat bread'],
  ['b-white', 'לחם לבן, לחם אחיד, white bread'],
  ['b-brioche', 'בריוש, brioche'],
  ['b-ciabatta', "ג'בטה, צ'בטה, ciabatta"],
  ['b-kubaneh', 'קובנה, kubaneh'],
  ['b-jachnun', "ג'חנון, jachnun"],
  ['b-malawach', 'מלאווח, מלוואח, malawach'],
  ['b-lahoh', 'לחוח, lahoh'],
  ['b-naan', 'נאן, naan'],
  ['b-flat', 'לאפה, לאפות, טורטייה, טורטיות, flatbread, tortilla'],
  ['b-pretzel', 'פרעצל, בייגלה, pretzel, pretzels'],
  ['b-simit', 'סימיט, כעך, simit'],
  ['pizza', 'פיצה, פיצות, pizza'],
  ['croissant', 'קרואסון, קרואסונים, croissant, croissants'],
  ['donuts', 'סופגניות, סופגניה, סופגנייה, ספינג, donuts, doughnuts'],
  ['burekas', 'בורקס, בורקסים, burekas'],
  ['quiche', 'קיש, פשטידה, פשטידת, פשטידות, quiche'],
  ['pancakes', 'פנקייק, פנקייקים, pancakes, pancake'],
  ['waffles', 'וופל, וופלים, ופל בלגי, waffles, waffle'],
  ['french-toast', 'פרנץ טוסט, לחם מטוגן, french toast'],
  ['blintzes', 'בלינצס, בלינצ׳ס, לביבות גבינה, קרפ, קרפים, חביתיות, blintzes, crepes'],
  // קינוחים
  ['ice-cream', 'גלידה, גלידת, גלידות, ice cream'],
  ['chocolate-mousse', 'מוס, מוס שוקולד, mousse'],
  ['sorbet', 'סורבה, ברד, sorbet'],
  ['pudding', 'פודינג, פודינג שוקולד, pudding'],
  ['apple-pie', 'פאי, פאי תפוחים, pie'],
  ['lemon-tart', 'טארט לימון, פאי לימון, lemon tart, lemon pie'],
  ['tart', 'טארט, טארט פירות, tart'],
  ['tiramisu', 'טירמיסו, tiramisu'],
  ['creme-brulee', 'קרם ברולה, creme brulee'],
  ['malabi', 'מלבי, malabi'],
  ['panna-cotta', 'פנה קוטה, panna cotta'],
  ['crumble', 'קראמבל, קרמבל, פירורים, crumble'],
  ['fruit-salad', 'סלט פירות, fruit salad'],
  ['eclair', 'אקלר, אקלרים, פחזניות, eclairs, eclair, cream puffs'],
  ['caramel', 'קרמל, רוטב קרמל, caramel'],
  ['granola', 'גרנולה, granola'],
  ['smoothie', 'שייק, סמוזי, smoothie, shake'],
  // שוקולדים
  ['chocolate-balls', 'כדורי שוקולד, chocolate balls'],
  ['truffles', 'טראפלס, טראפל, פרלינים, פרלין, truffles, truffle, pralines, praline'],
  ['fudge', "פאדג', פאדג, fudge"],
  ['halva', 'חלבה, halva'],
  ['chocolate', 'שוקולד, שוקולדים, chocolate, chocolates'],
  // סלטים ורטבים
  ['greek-salad', 'סלט יווני, greek salad, greek-style salad'],
  ['israeli-salad', 'סלט, סלט ירקות, סלט ישראלי, סלט קצוץ, vegetable salad, israeli salad'],
  ['coleslaw', 'סלט כרוב, קולסלאו, coleslaw, cabbage salad'],
  ['potato-salad', 'סלט תפוחי אדמה, סלט תפו"א, potato salad'],
  ['pasta-salad', 'סלט פסטה, pasta salad'],
  ['egg-salad', 'סלט ביצים, egg salad'],
  ['eggplant-salad', 'סלט חצילים, חצילים, חציל, eggplant salad, eggplant'],
  ['tabbouleh', 'טאבולה, סלט בורגול, סלט קינואה, tabbouleh, quinoa salad'],
  ['green-salad', 'סלט ירוק, סלט חסה, סלט קיסר, green salad, lettuce salad, caesar salad, salad'],
  ['hummus', 'חומוס, hummus'],
  ['tahini', 'טחינה, tahini'],
  ['mustard-dressing', 'רוטב חרדל, רוטב דבש וחרדל, מיונז, mustard dressing, mustard sauce, mayonnaise'],
  ['dressing', 'רוטב, רוטב לסלט, ויניגרט, sauce, dressing, vinaigrette, dip'],
  // מרקים
  ['chicken-soup', 'מרק עוף, מרק צח, chicken soup'],
  ['lentil-soup', 'מרק עדשים, lentil soup'],
  ['pumpkin-soup', 'מרק דלעת, מרק כתום, מרק בטטה, מרק גזר, pumpkin soup, squash soup'],
  ['tomato-soup', 'מרק עגבניות, tomato soup'],
  ['onion-soup', 'מרק בצל, onion soup'],
  ['bean-soup', 'מרק שעועית, bean soup'],
  ['minestrone', 'מינסטרונה, minestrone'],
  ['matzah-balls', 'קניידלך, קניידלעך, matzah balls, matzo ball soup'],
  ['vegetable-soup', 'מרק, מרק ירקות, vegetable soup, soup'],
  // עיקריות ותבשילים
  ['shakshuka', 'שקשוקה, shakshuka'],
  ['cholent', "צ'ולנט, טשולנט, חמין, cholent"],
  ['goulash', 'גולש, goulash'],
  ['roast-chicken', 'עוף, כנפיים, כרעיים, פרגיות, chicken'],
  ['schnitzel', 'שניצל, שניצלים, שניצלונים, schnitzel'],
  ['meatballs', 'קציצות, קציצת, כדורי בשר, קבב, meatballs'],
  ['pot-roast', 'צלי, בשר, אסאדו, roast, beef, brisket, pot roast'],
  ['stew', 'תבשיל, תבשיל בשר, קדרה, stew, casserole'],
  ['rice', 'אורז, rice'],
  ['pasta', 'פסטה, ספגטי, אטריות, לזניה, פתיתים, pasta, spaghetti, noodles'],
  ['kugel', 'קוגל, קוגל אטריות, קוגל ירושלמי, kugel'],
  ['potato-kugel', 'קוגל תפוחי אדמה, קוגל תפו"א, potato kugel'],
  ['mashed-potatoes', 'פירה, mashed potatoes'],
  ['fries', "צ'יפס, fries"],
  ['baked-potatoes', 'תפוחי אדמה, תפו"א, potatoes'],
  ['fried-fish', 'דג, דגים, דג מטוגן, fish'],
  ['gefilte-fish', 'גפילטע פיש, גפילטפיש, קציצות דגים, gefilte fish'],
  ['couscous', 'קוסקוס, couscous'],
  ['stuffed-peppers', 'פלפלים ממולאים, ממולאים, כרוב ממולא, stuffed peppers, stuffed cabbage'],
  ['falafel', 'פלאפל, falafel'],
  ['ratatouille', 'רטטוי, ירקות בתנור, ירקות צלויים, ratatouille, roasted vegetables'],
  ['tzimmes', 'צימעס, צימוקעס, tzimmes'],
  ['omelette', 'חביתה, ביצים, omelette, omelet, eggs'],
]

const CATEGORY_PHOTO = {
  Bread: 'bread', Cake: 'cake', Cookies: 'pb-cookies', Dessert: 'tart',
  Chocolate: 'chocolate', Salad: 'israeli-salad', Stew: 'stew',
}

const normalize = (s) => (s || '').toLowerCase().replace(/[׳’`]/g, "'").replace(/[״”“]/g, '"').replace(/\s+/g, ' ').trim()
const TERMS = PHOTOS.flatMap(([photo, names]) => names.split(',').map((n) => ({ photo, term: normalize(n) })))
const isLetter = (ch) => !!ch && /[a-z\u05d0-\u05ea]/.test(ch)

// מקומות שבהם הביטוי מופיע בשם כמילה שלמה (בעברית מותרת ה' הידיעה לפניו)
function positions(title, term) {
  const found = []
  for (let i = title.indexOf(term); i !== -1; i = title.indexOf(term, i + 1)) {
    const before = title[i - 1]
    const startOk = !isLetter(before) || (before === 'ה' && !isLetter(title[i - 2]))
    if (startOk && !isLetter(title[i + term.length])) found.push(i)
  }
  return found
}

/** שם קובץ התמונה שמתאים לשם המתכון, או null אם אין התאמה. */
export function matchPhoto(title) {
  // באנגלית סוג המנה בסוף ("Chocolate Cake"), אבל לפני with / in ("Chicken with rice")
  const text = normalize(title).split(/ (?:with|in|and) /)[0]
  const hebrew = /[\u05d0-\u05ea]/.test(text)
  let best = null
  for (const { photo, term } of TERMS) {
    for (const i of positions(text, term)) {
      // בעברית סוג המנה בהתחלה ("עוגת שוקולד"); אם כמה ביטויים באותו מקום, המפורט יותר קובע
      const rank = hebrew ? -i : i + term.length
      if (!best || rank > best.rank || (rank === best.rank && term.length > best.length)) {
        best = { photo, rank, length: term.length }
      }
    }
  }
  return best?.photo ?? null
}

// כמה תמונות לאותו סוג, כדי שלא כל הלחמים ייראו אותו דבר. נבחרת לפי מספר המתכון.
const VARIETY = {
  'b-buns': ['b-buns', 'b-parker', 'b-kaiser', 'b-tiger'],
  bread: ['bread', 'b-whole', 'b-white', 'b-sourdough', 'b-brioche'],
  challah: ['challah', 'b-zopf'],
}

/** קישור לתמונה לפי שם המתכון, אחרת לפי הקטגוריה, אחרת ריק. */
export function photoUrl(recipe) {
  const photo = matchPhoto(recipe.title) || CATEGORY_PHOTO[recipe.category]
  const pool = VARIETY[photo] || [photo]
  return URLS[pool[recipe.id % pool.length]] || ''
}

/** מתכון בלי תמונה, או לחם שקיבל מהכפתור תמונה כללית ויש לו עכשיו מתאימה יותר. */
export function needsPhoto(recipe) {
  const url = photoUrl(recipe)
  if (!url || recipe.imageVersion) return false
  if (!recipe.imageUrl) return true
  return recipe.category === 'Bread' && recipe.imageUrl !== url && Object.values(URLS).includes(recipe.imageUrl)
}
