// תמונת אוכל אמיתית לפי שם המתכון, עד שמעלים תמונה משלו.
// הקבצים ב-public/food (Wikimedia Commons; הקרדיטים ב-public/food/credits.html).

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
  ['bagel', 'בייגל, בייגלה, כעכים, bagel, bagels'],
  ['baguette', 'בגט, באגט, baguette'],
  ['focaccia', "פוקאצ'ה, פוקצ'ה, focaccia"],
  ['pita', 'פיתה, פיתות, לאפה, טורטייה, pita, tortilla'],
  ['garlic-bread', 'לחם שום, garlic bread'],
  ['bread', 'לחם, לחמים, לחמניות, לחמנייה, לחמניה, bread, bread rolls, buns'],
  ['pizza', 'פיצה, פיצות, pizza'],
  ['croissant', 'קרואסון, קרואסונים, croissant, croissants'],
  ['donuts', 'סופגניות, סופגניה, סופגנייה, ספינג, donuts, doughnuts'],
  ['burekas', 'בורקס, בורקסים, מלאווח, burekas'],
  ['quiche', 'קיש, פשטידה, פשטידת, פשטידות, quiche'],
  ['pancakes', 'פנקייק, פנקייקים, pancakes, pancake'],
  ['waffles', 'וופל, וופלים, ופל בלגי, waffles, waffle'],
  ['french-toast', 'פרנץ טוסט, לחם מטוגן, french toast'],
  ['blintzes', 'בלינצס, בלינצ׳ס, קרפ, קרפים, חביתיות, blintzes, crepes'],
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

/** כתובת התמונה: לפי שם המתכון, אחרת לפי הקטגוריה, אחרת ריק (ואז מוצג ציור). */
export function foodPhoto(recipe) {
  const photo = matchPhoto(recipe?.title) || CATEGORY_PHOTO[recipe?.category]
  return photo ? `/food/${photo}.jpg` : ''
}
