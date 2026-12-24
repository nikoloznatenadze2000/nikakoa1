import type { Accent, Cefr } from "../src/generated/prisma/enums";
import { clip } from "./audio";

/**
 * Reading rules: which letters are read which way, and when.
 * Square brackets mark the letters a rule is about: "c[a]k[e]". They are never read aloud.
 */

/** [English with the letters marked, Georgian] */
export type RuleWord = [marked: string, ka: string];

export interface RuleSound {
  /** What the learner sees on the page of a book. */
  letters: string;
  /** Empty when the rule is about whole words, as with numbers. */
  ipa: string;
  /** The nearest Georgian sound. */
  ka: string;
  when: string;
  words: RuleWord[];
}

export interface RuleTopic {
  slug: string;
  group: "letters" | "consonants" | "vowels" | "endings" | "speech";
  cefr: Cefr;
  ka: string;
  /** Shown on the card in the list. */
  sample: string;
  summary: string;
  /** Markdown. */
  intro: string;
  sounds: RuleSound[];
  sentences: RuleWord[];
  /** Easily confused pairs for the listening game. */
  pairs: [string, string][];
}

export const RULE_GROUPS: { key: RuleTopic["group"]; ka: string; about: string }[] = [
  { key: "letters", ka: "საფუძვლები", about: "ასოები, მოკლე და გრძელი ხმოვნები. დაიწყე აქედან." },
  { key: "consonants", ka: "თანხმოვნები", about: "c, g, s, th და ასოები, რომლებიც არ იკითხება." },
  { key: "vowels", ka: "ხმოვნების წყვილები", about: "როცა ორი ასო ერთ ბგერას აღნიშნავს." },
  { key: "endings", ka: "დაბოლოებები", about: "-ed, -s, -tion და სხვა." },
  { key: "speech", ka: "სიტყვიდან წინადადებამდე", about: "მახვილი, არტიკლები, რიცხვები და გამონაკლისები." },
];

export const READING_RULES: RuleTopic[] = [
  {
    slug: "alphabet", group: "letters", cefr: "A1", ka: "ანბანი და ასოების სახელები", sample: "A · B · C",
    summary: "როგორ ჰქვია ასოს და რატომ არ ემთხვევა სახელი მის ბგერას.",
    intro: `ქართულში ყველა ასო ყოველთვის ერთნაირად იკითხება. ინგლისურში ასოს აქვს **სახელი** და აქვს **ბგერა**, და ისინი ხშირად განსხვავდება: ასო \`B\` არის „ბი“, მაგრამ სიტყვაში *bed* მხოლოდ „ბ“ ისმის.

ასოების სახელები გჭირდება, როცა სიტყვას, გვარს ან ელფოსტას ასო-ასო კარნახობ. ყველაზე ადვილად ერთმანეთში ერევათ **A, E, I**: მათი სახელებია „ეი“, „ი“, „აი“.`,
    sounds: [
      { letters: "A H J K", ipa: "eɪ", ka: "ეი", when: "ამ ასოების სახელში ისმის „ეი“.", words: [["A", "ეი"], ["H", "ეიჩ"], ["J", "ჯეი"], ["K", "ქეი"]] },
      { letters: "B C D E G P T V", ipa: "iː", ka: "გრძელი ი", when: "ეს სახელები გრძელი „ი“-თი მთავრდება.", words: [["B", "ბი"], ["C", "სი"], ["D", "დი"], ["E", "ი"], ["G", "ჯი"], ["P", "ფი"], ["T", "თი"], ["V", "ვი"]] },
      { letters: "F L M N S X", ipa: "e", ka: "ე", when: "ეს სახელები „ე“-თი იწყება.", words: [["F", "ეფ"], ["L", "ელ"], ["M", "ემ"], ["N", "ენ"], ["S", "ეს"], ["X", "ექს"]] },
      { letters: "I Y", ipa: "aɪ", ka: "აი", when: "ორივე სახელში ისმის „აი“.", words: [["I", "აი"], ["Y", "უაი"]] },
      { letters: "U Q W", ipa: "uː", ka: "გრძელი უ", when: "სამივე სახელში ისმის „იუ“. W სიტყვასიტყვით „ორმაგი U“-ა.", words: [["U", "იუ"], ["Q", "ქიუ"], ["W", "დაბლიუ"]] },
      { letters: "O R Z", ipa: "", ka: "დანარჩენი", when: "Z ამერიკულად „ზი“-ა, ბრიტანულად „ზედ“. R ამერიკულად „არ“-ია, ბრიტანულად გრძელი „ა“.", words: [["O", "ოუ"], ["R", "არ"], ["Z", "ზი ან ზედ"]] },
    ],
    sentences: [["My name is Nino: N, I, N, O.", "მე ნინო მქვია: ენ, აი, ენ, ოუ."]],
    pairs: [["A", "E"], ["E", "I"], ["G", "J"], ["B", "V"], ["K", "Q"], ["A", "I"]],
  },
  {
    slug: "short-vowels", group: "letters", cefr: "A1", ka: "მოკლე ხმოვნები", sample: "c[a]t",
    summary: "როგორ იკითხება a, e, i, o, u, როცა მათ თანხმოვანი კეტავს.",
    intro: `თუ მარცვალში **ერთი ხმოვანია და მის შემდეგ თანხმოვანი დგას**, ხმოვანი მოკლედ იკითხება: *cat, bed, sit, hot, cup*. ასეთ მარცვალს დახურული ჰქვია.

გაორმაგებული თანხმოვანი იმის ნიშანია, რომ წინა ხმოვანი მოკლეა: *dinner, happy, summer*.`,
    sounds: [
      { letters: "a", ipa: "æ", ka: "ა-სა და ე-ს შორის", when: "პირი ფართოდ გააღე, თითქოს „ა“-ს ამბობ, და „ე“ წარმოთქვი.", words: [["c[a]t", "კატა"], ["m[a]p", "რუკა"], ["b[a]g", "ჩანთა"], ["h[a]ppy", "ბედნიერი"], ["bl[a]ck", "შავი"]] },
      { letters: "e", ipa: "e", ka: "ე", when: "თითქმის ქართული „ე“.", words: [["b[e]d", "საწოლი"], ["p[e]n", "კალამი"], ["r[e]d", "წითელი"], ["l[e]tter", "წერილი"], ["h[e]lp", "დახმარება"]] },
      { letters: "i", ipa: "ɪ", ka: "მოკლე ი", when: "„ი“ და „ე“-ს შორის, ძალიან მოკლე და მოდუნებული.", words: [["s[i]t", "ჯდომა"], ["f[i]sh", "თევზი"], ["b[i]g", "დიდი"], ["d[i]nner", "სადილი"], ["m[i]lk", "რძე"]] },
      { letters: "o", ipa: "ɒ / ɑː", ka: "მოკლე ო ან ა", when: "ბრიტანულად მოკლე „ო“, ამერიკულად „ა“-ს ჰგავს.", words: [["h[o]t", "ცხელი"], ["b[o]x", "ყუთი"], ["d[o]ctor", "ექიმი"], ["st[o]p", "გაჩერება"], ["cl[o]ck", "საათი"]] },
      { letters: "u", ipa: "ʌ", ka: "მოკლე ა", when: "მოკლე, მკვეთრი „ა“. არასოდეს „უ“!", words: [["c[u]p", "ფინჯანი"], ["b[u]s", "ავტობუსი"], ["s[u]mmer", "ზაფხული"], ["l[u]nch", "ლანჩი"], ["s[u]n", "მზე"]] },
    ],
    sentences: [["The f[a]t c[a]t s[a]t on the b[e]d.", "მსუქანი კატა საწოლზე დაჯდა."], ["It is h[o]t on the b[u]s in s[u]mmer.", "ზაფხულში ავტობუსში ცხელა."]],
    pairs: [["cat", "cut"], ["bad", "bed"], ["pen", "pin"], ["hat", "hot"], ["sit", "set"], ["cap", "cup"]],
  },
  {
    slug: "silent-final-e", group: "letters", cefr: "A1", ka: "ჩუმი e სიტყვის ბოლოს", sample: "c[a]k[e]",
    summary: "ბოლო e არ იკითხება, მაგრამ წინა ხმოვანს ცვლის.",
    intro: `თუ სიტყვა ბოლოვდება სქემით **ხმოვანი + თანხმოვანი + e**, ბოლო \`e\` არ იკითხება. სამაგიეროდ, წინა ხმოვანი გრძლად იკითხება, ისე, როგორც **ანბანში ჰქვია**.

შეადარე: *hat* (ქუდი) და *hate* (სიძულვილი), *bit* (ნაჭერი) და *bite* (კბენა).

რამდენიმე ხშირი სიტყვა ამ წესს არღვევს: *have, give, love, come, some*.`,
    sounds: [
      { letters: "a…e", ipa: "eɪ", ka: "ეი", when: "a + თანხმოვანი + e", words: [["c[a]k[e]", "ტორტი"], ["n[a]m[e]", "სახელი"], ["m[a]k[e]", "კეთება"], ["l[a]t[e]", "გვიან"], ["pl[a]n[e]", "თვითმფრინავი"]] },
      { letters: "i…e", ipa: "aɪ", ka: "აი", when: "i + თანხმოვანი + e", words: [["t[i]m[e]", "დრო"], ["l[i]k[e]", "მოწონება"], ["f[i]v[e]", "ხუთი"], ["wr[i]t[e]", "წერა"], ["wh[i]t[e]", "თეთრი"]] },
      { letters: "o…e", ipa: "oʊ / əʊ", ka: "ოუ", when: "o + თანხმოვანი + e", words: [["h[o]m[e]", "სახლი"], ["ph[o]n[e]", "ტელეფონი"], ["n[o]t[e]", "ჩანაწერი"], ["r[o]s[e]", "ვარდი"], ["al[o]n[e]", "მარტო"]] },
      { letters: "u…e", ipa: "uː", ka: "უ ან იუ", when: "u + თანხმოვანი + e. r, l და ჩვეულებრივ j ბგერის შემდეგ „უ“, სხვაგან ხშირად „იუ“.", words: [["c[u]t[e]", "საყვარელი"], ["h[u]g[e]", "უზარმაზარი"], ["r[u]l[e]", "წესი"], ["J[u]n[e]", "ივნისი"], ["c[u]b[e]", "კუბი"]] },
      { letters: "e…e", ipa: "iː", ka: "გრძელი ი", when: "e + თანხმოვანი + e. იშვიათია.", words: [["th[e]s[e]", "ესენი"], ["compl[e]t[e]", "სრული"], ["Chin[e]s[e]", "ჩინური"]] },
    ],
    sentences: [["K[a]t[e] m[a]d[e] a c[a]k[e].", "ქეითმა ტორტი გააკეთა."], ["I l[i]k[e] to wr[i]t[e] at h[o]m[e].", "მიყვარს სახლში წერა."]],
    pairs: [["hat", "hate"], ["bit", "bite"], ["not", "note"], ["cut", "cute"], ["plan", "plane"], ["hop", "hope"]],
  },
  {
    slug: "open-syllables", group: "letters", cefr: "A1", ka: "ღია მარცვალი", sample: "g[o]",
    summary: "როცა ხმოვანს თანხმოვანი არ კეტავს, ის გრძლად იკითხება.",
    intro: `თუ მარცვალი **ხმოვნით მთავრდება**, ეს ხმოვანი ხშირად ისე იკითხება, როგორც ანბანში ჰქვია: *he, go, hi*. იგივე ხდება გრძელ სიტყვებში, როცა ხმოვანსა და მომდევნო ხმოვანს შორის მხოლოდ ერთი თანხმოვანია: *ba-by, mu-sic, o-pen*.

ეს ძლიერი ტენდენციაა და არა კანონი: *city, lemon* და *seven* მოკლე ხმოვნით იკითხება. ახალი სიტყვა ყოველთვის მოუსმინე.`,
    sounds: [
      { letters: "a", ipa: "eɪ", ka: "ეი", when: "ღია მახვილიან მარცვალში", words: [["b[a]by", "ჩვილი"], ["p[a]per", "ქაღალდი"], ["t[a]ble", "მაგიდა"], ["l[a]dy", "ქალბატონი"]] },
      { letters: "e", ipa: "iː", ka: "გრძელი ი", when: "მოკლე სიტყვის ბოლოს და ღია მარცვალში", words: [["h[e]", "ის (კაცი)"], ["w[e]", "ჩვენ"], ["sh[e]", "ის (ქალი)"], ["m[e]ter", "მეტრი"]] },
      { letters: "i", ipa: "aɪ", ka: "აი", when: "ღია მახვილიან მარცვალში", words: [["h[i]", "გამარჯობა"], ["t[i]ger", "ვეფხვი"], ["dr[i]ver", "მძღოლი"], ["s[i]lent", "ჩუმი"]] },
      { letters: "o", ipa: "oʊ / əʊ", ka: "ოუ", when: "სიტყვის ბოლოს და ღია მარცვალში", words: [["g[o]", "წასვლა"], ["n[o]", "არა"], ["[o]pen", "ღია"], ["h[o]tel", "სასტუმრო"]] },
      { letters: "u", ipa: "uː", ka: "უ ან იუ", when: "ღია მახვილიან მარცვალში", words: [["m[u]sic", "მუსიკა"], ["st[u]dent", "სტუდენტი"], ["h[u]man", "ადამიანი"], ["p[u]pil", "მოსწავლე"]] },
    ],
    sentences: [["H[e] is a b[u]s dr[i]ver.", "ის ავტობუსის მძღოლია."], ["The h[o]tel is [o]pen.", "სასტუმრო ღიაა."]],
    pairs: [["he", "hi"], ["we", "why"], ["met", "me"], ["got", "go"], ["she", "shy"]],
  },
  {
    slug: "letter-y", group: "letters", cefr: "A1", ka: "ასო y", sample: "m[y]",
    summary: "ერთი ასო, ოთხი წაკითხვა. ყველაფერს ადგილი წყვეტს.",
    intro: `\`y\` სიტყვის თავში თანხმოვანია, სხვაგან კი ხმოვნის საქმეს აკეთებს. შეხედე, **სად დგას** და **რამდენი მარცვალია** სიტყვაში.`,
    sounds: [
      { letters: "y- თავში", ipa: "j", ka: "ი, როგორც „იოგა“-ში", when: "სიტყვის დასაწყისში", words: [["[y]es", "კი"], ["[y]ou", "შენ"], ["[y]ellow", "ყვითელი"], ["[y]ear", "წელი"]] },
      { letters: "-y მოკლე სიტყვის ბოლოს", ipa: "aɪ", ka: "აი", when: "ერთმარცვლიანი სიტყვის ბოლოს და დაბოლოებაში -fy", words: [["m[y]", "ჩემი"], ["fl[y]", "ფრენა"], ["wh[y]", "რატომ"], ["tr[y]", "ცდა"], ["sk[y]", "ცა"]] },
      { letters: "-y გრძელი სიტყვის ბოლოს", ipa: "i", ka: "ი", when: "ორი ან მეტი მარცვლიანი სიტყვის ბოლოს, როცა მახვილი სხვაგანაა", words: [["happ[y]", "ბედნიერი"], ["cit[y]", "ქალაქი"], ["famil[y]", "ოჯახი"], ["ver[y]", "ძალიან"], ["eas[y]", "ადვილი"]] },
      { letters: "y შუაში", ipa: "ɪ", ka: "მოკლე ი", when: "თანხმოვნებს შორის", words: [["g[y]m", "სპორტდარბაზი"], ["s[y]stem", "სისტემა"], ["m[y]th", "მითი"], ["s[y]mbol", "სიმბოლო"]] },
    ],
    sentences: [["Wh[y] is m[y] famil[y] so happ[y]?", "რატომ არის ჩემი ოჯახი ასეთი ბედნიერი?"], ["[Y]es, the g[y]m is ver[y] big.", "კი, სპორტდარბაზი ძალიან დიდია."]],
    pairs: [["yet", "jet"], ["year", "ear"], ["fly", "flea"], ["try", "tree"]],
  },
  {
    slug: "c-and-g", group: "consonants", cefr: "A1", ka: "c და g: ორი წაკითხვა", sample: "[c]ity",
    summary: "მომდევნო ასო წყვეტს: „ქ“ თუ „ს“, „გ“ თუ „ჯ“.",
    intro: `შეხედე **მომდევნო ასოს**. თუ \`c\`-ს ან \`g\`-ს მოსდევს \`e\`, \`i\` ან \`y\`, ის რბილად იკითხება. ყველა სხვა შემთხვევაში მაგრად.

\`c\`-სთვის წესი თითქმის ყოველთვის მუშაობს. \`g\`-ს ხშირი გამონაკლისები აქვს: *get, give, girl, begin* მაგრად იკითხება.`,
    sounds: [
      { letters: "c", ipa: "k", ka: "ქ", when: "a, o, u, თანხმოვნის წინ და სიტყვის ბოლოს", words: [["[c]ar", "მანქანა"], ["[c]old", "ცივი"], ["[c]ut", "ჭრა"], ["[c]lass", "კლასი"], ["musi[c]", "მუსიკა"]] },
      { letters: "c + e, i, y", ipa: "s", ka: "ს", when: "e, i, y ასოების წინ", words: [["[c]ity", "ქალაქი"], ["i[c]e", "ყინული"], ["[c]entre", "ცენტრი"], ["pen[c]il", "ფანქარი"], ["bi[c]ycle", "ველოსიპედი"]] },
      { letters: "g", ipa: "ɡ", ka: "გ", when: "a, o, u, თანხმოვნის წინ და სიტყვის ბოლოს. გამონაკლისია get, give, girl.", words: [["[g]ame", "თამაში"], ["[g]ood", "კარგი"], ["[g]reen", "მწვანე"], ["do[g]", "ძაღლი"], ["[g]irl", "გოგო"]] },
      { letters: "g + e, i, y", ipa: "dʒ", ka: "ჯ", when: "e, i, y ასოების წინ და -ge, -dge დაბოლოებაში", words: [["pa[g]e", "გვერდი"], ["oran[g]e", "ფორთოხალი"], ["[g]iant", "გოლიათი"], ["bri[dg]e", "ხიდი"], ["[g]ym", "სპორტდარბაზი"]] },
    ],
    sentences: [["The [c]ity [c]entre is [c]old in De[c]ember.", "დეკემბერში ქალაქის ცენტრში ცივა."], ["The [g]irl [g]ave me an oran[g]e.", "გოგომ ფორთოხალი მომცა."]],
    pairs: [["cap", "gap"], ["coat", "goat"], ["back", "bag"], ["game", "came"], ["rice", "rise"]],
  },
  {
    slug: "sh-ch-th", group: "consonants", cefr: "A1", ka: "sh, ch, th", sample: "[th]ink",
    summary: "ორი ასო, ერთი ბგერა. th ქართულში არ არსებობს.",
    intro: `ეს წყვილები **ერთ ბგერად** იკითხება, ასოებად ნუ დაშლი.

\`th\` ყველაზე რთულია: ენის წვერი კბილებს შორის მოათავსე და ჰაერი გამოუშვი. ნუ ჩაანაცვლებ „ს“-თი, „ზ“-თი ან „თ“-თი: *think* (ფიქრი) და *sink* (ნიჟარა) სხვადასხვა სიტყვაა.`,
    sounds: [
      { letters: "sh", ipa: "ʃ", ka: "შ", when: "ყოველთვის", words: [["[sh]ip", "გემი"], ["[sh]op", "მაღაზია"], ["fi[sh]", "თევზი"], ["wa[sh]", "რეცხვა"], ["Engli[sh]", "ინგლისური"]] },
      { letters: "ch, tch", ipa: "tʃ", ka: "ჩ", when: "ჩვეულებრივ. tch სიტყვის შუაში ან ბოლოსაა.", words: [["[ch]air", "სკამი"], ["lun[ch]", "ლანჩი"], ["[ch]ild", "ბავშვი"], ["wa[tch]", "ყურება, მაჯის საათი"], ["ki[tch]en", "სამზარეულო"]] },
      { letters: "ch", ipa: "k", ka: "ქ", when: "ბერძნული წარმოშობის სიტყვებში", words: [["s[ch]ool", "სკოლა"], ["[ch]emistry", "ქიმია"], ["stoma[ch]", "მუცელი"], ["[Ch]ristmas", "შობა"]] },
      { letters: "th", ipa: "θ", ka: "ყრუ, ენა კბილებს შორის", when: "უმეტეს არსებით სახელში, რიცხვში და ზმნაში", words: [["[th]ink", "ფიქრი"], ["[th]ree", "სამი"], ["ba[th]", "აბაზანა"], ["mou[th]", "პირი"], ["bir[th]day", "დაბადების დღე"]] },
      { letters: "th", ipa: "ð", ka: "მჟღერი, ენა კბილებს შორის", when: "მოკლე დამხმარე სიტყვებში და ხმოვნებს შორის", words: [["[th]is", "ეს"], ["[th]ey", "ისინი"], ["[th]en", "შემდეგ"], ["mo[th]er", "დედა"], ["wea[th]er", "ამინდი"]] },
    ],
    sentences: [["[Th]is is my mo[th]er's bir[th]day.", "ეს დედაჩემის დაბადების დღეა."], ["[Th]e [ch]ildren eat fi[sh] at s[ch]ool.", "ბავშვები სკოლაში თევზს ჭამენ."]],
    pairs: [["think", "sink"], ["three", "tree"], ["ship", "chip"], ["then", "zen"], ["mouth", "mouse"], ["wash", "watch"]],
  },
  {
    slug: "letter-pairs", group: "consonants", cefr: "A2", ka: "ph, gh, wh, qu, ck, ng", sample: "[ph]one",
    summary: "კიდევ ექვსი წყვილი, რომელიც ასო-ასო არ იკითხება.",
    intro: `ამ წყვილებსაც ერთიანად ვკითხულობთ. ყურადღება მიაქციე \`w\`-ს ბგერას: ტუჩები „უ“-სავით დაამრგვალე. ქართული „ვ“ სხვა ბგერაა და მას ინგლისურში \`v\` შეესაბამება.`,
    sounds: [
      { letters: "ph", ipa: "f", ka: "ფ, კბილით ტუჩზე", when: "ყოველთვის როგორც ინგლისური f", words: [["[ph]one", "ტელეფონი"], ["[ph]oto", "ფოტო"], ["ele[ph]ant", "სპილო"], ["al[ph]abet", "ანბანი"]] },
      { letters: "gh", ipa: "f", ka: "ფ, კბილით ტუჩზე", when: "რამდენიმე სიტყვის ბოლოს", words: [["lau[gh]", "სიცილი"], ["enou[gh]", "საკმარისი"], ["cou[gh]", "ხველა"], ["tou[gh]", "მაგარი, მძიმე"]] },
      { letters: "wh", ipa: "w", ka: "უ, მრგვალი ტუჩებით", when: "ჩვეულებრივ, h არ ისმის", words: [["[wh]at", "რა"], ["[wh]ere", "სად"], ["[wh]en", "როდის"], ["[wh]ite", "თეთრი"]] },
      { letters: "wh + o", ipa: "h", ka: "ჰ", when: "who და მისი ოჯახი, აგრეთვე whole. აქ პირიქით, w არ ისმის.", words: [["[wh]o", "ვინ"], ["[wh]ose", "ვისი"], ["[wh]ole", "მთელი"]] },
      { letters: "qu", ipa: "kw", ka: "ქუ", when: "ჩვეულებრივ. q თითქმის ყოველთვის u-სთან ერთად დგას.", words: [["[qu]een", "დედოფალი"], ["[qu]ick", "სწრაფი"], ["[qu]estion", "კითხვა"], ["[qu]iet", "წყნარი"]] },
      { letters: "ck", ipa: "k", ka: "ქ", when: "მოკლე ხმოვნის შემდეგ. ერთი „ქ“ ისმის და არა ორი.", words: [["ba[ck]", "ზურგი, უკან"], ["clo[ck]", "საათი"], ["ti[ck]et", "ბილეთი"], ["lu[ck]y", "იღბლიანი"]] },
      { letters: "ng", ipa: "ŋ", ka: "ცხვირისმიერი ნ", when: "სიტყვის ბოლოს „გ“ ცალკე არ ისმის", words: [["so[ng]", "სიმღერა"], ["lo[ng]", "გრძელი"], ["morni[ng]", "დილა"], ["stro[ng]", "ძლიერი"]] },
    ],
    sentences: [["[Wh]o is [ph]oning in the morni[ng]?", "ვინ რეკავს დილით?"], ["The [qu]een asked a [qu]i[ck] [qu]estion.", "დედოფალმა სწრაფი კითხვა დასვა."]],
    pairs: [["wine", "vine"], ["west", "vest"], ["sing", "sin"], ["quick", "kick"], ["laugh", "lab"]],
  },
  {
    slug: "s-and-x", group: "consonants", cefr: "A2", ka: "s და x", sample: "mu[s]ic",
    summary: "როდის არის s „ს“, როდის „ზ“ და როდის „შ“ ან „ჟ“.",
    intro: `\`s\` სიტყვის თავში თითქმის ყოველთვის „ს“-ა. ორ ხმოვანს შორის ის ხშირად „ზ“-ად იქცევა, \`ss\` კი უმეტესად „ს“-ად რჩება.

სიტყვის ბოლოს დამატებულ \`-s\`-ს თავისი წესი აქვს, ნახე თემა „დაბოლოება -s და -es“.`,
    sounds: [
      { letters: "s, ss", ipa: "s", ka: "ს", when: "სიტყვის თავში, ყრუ თანხმოვნის გვერდით და როცა ორი s წერია", words: [["[s]un", "მზე"], ["[s]top", "გაჩერება"], ["cla[ss]", "კლასი"], ["le[ss]on", "გაკვეთილი"], ["a[s]k", "კითხვა, თხოვნა"]] },
      { letters: "s", ipa: "z", ka: "ზ", when: "ხშირად ორ ხმოვანს შორის და მოკლე სიტყვებში is, was, his", words: [["mu[s]ic", "მუსიკა"], ["vi[s]it", "სტუმრობა"], ["ro[s]e", "ვარდი"], ["bu[s]y", "დაკავებული"], ["i[s]", "არის"]] },
      { letters: "s", ipa: "ʃ", ka: "შ", when: "ორ ხშირ სიტყვაში u-ს წინ", words: [["[s]ugar", "შაქარი"], ["[s]ure", "დარწმუნებული"]] },
      { letters: "s", ipa: "ʒ", ka: "ჟ", when: "დაბოლოებებში -sual, -sure ხმოვნის შემდეგ", words: [["u[s]ually", "ჩვეულებრივ"], ["plea[s]ure", "სიამოვნება"], ["mea[s]ure", "გაზომვა"]] },
      { letters: "x", ipa: "ks", ka: "ქს", when: "სიტყვის ბოლოს და თანხმოვნის წინ", words: [["bo[x]", "ყუთი"], ["si[x]", "ექვსი"], ["ta[x]i", "ტაქსი"], ["ne[x]t", "შემდეგი"]] },
      { letters: "x", ipa: "ɡz", ka: "გზ", when: "სიტყვის თავში ex-, თუ მომდევნო ხმოვანს მახვილი აქვს", words: [["e[x]am", "გამოცდა"], ["e[x]ample", "მაგალითი"], ["e[x]actly", "ზუსტად"]] },
    ],
    sentences: [["The mu[s]ic le[ss]on i[s] at [s]i[x].", "მუსიკის გაკვეთილი ექვსზეა."], ["I u[s]ually vi[s]it my [s]i[s]ter.", "ჩვეულებრივ ჩემს დას ვსტუმრობ."]],
    pairs: [["bus", "buzz"], ["price", "prize"], ["sip", "zip"], ["ice", "eyes"], ["sue", "zoo"]],
  },
  {
    slug: "silent-letters", group: "consonants", cefr: "A2", ka: "ასოები, რომლებიც არ იკითხება", sample: "[k]now",
    summary: "k, w, b, l, t, h, gh: წერია, მაგრამ არ ისმის.",
    intro: `ძველად ეს ასოები იკითხებოდა. გამოთქმა შეიცვალა, მართლწერა კი დარჩა. კარგი ამბავი ის არის, რომ ასეთი ასოები **მუდმივ ადგილებზე** დგას.`,
    sounds: [
      { letters: "kn-", ipa: "", ka: "k ჩუმია", when: "სიტყვის თავში n-ის წინ", words: [["[k]now", "ცოდნა"], ["[k]nife", "დანა"], ["[k]nee", "მუხლი"], ["[k]nock", "დაკაკუნება"]] },
      { letters: "wr-", ipa: "", ka: "w ჩუმია", when: "სიტყვის თავში r-ის წინ", words: [["[w]rite", "წერა"], ["[w]rong", "არასწორი"], ["[w]rist", "მაჯა"]] },
      { letters: "-mb, -bt", ipa: "", ka: "b ჩუმია", when: "სიტყვის ბოლოს m-ის შემდეგ და t-ს წინ", words: [["clim[b]", "ცოცვა"], ["thum[b]", "ცერა თითი"], ["dou[b]t", "ეჭვი"], ["lam[b]", "ბატკანი"]] },
      { letters: "-alk, -alf, -ould", ipa: "", ka: "l ჩუმია", when: "k-ს, f-ის და d-ს წინ ამ დაბოლოებებში", words: [["wa[l]k", "სიარული"], ["ta[l]k", "ლაპარაკი"], ["ha[l]f", "ნახევარი"], ["cou[l]d", "შეეძლო"]] },
      { letters: "-sten, -stle", ipa: "", ka: "t ჩუმია", when: "s-ის შემდეგ ამ დაბოლოებებში", words: [["lis[t]en", "მოსმენა"], ["cas[t]le", "ციხესიმაგრე"], ["whis[t]le", "სტვენა"]] },
      { letters: "h", ipa: "", ka: "h ჩუმია", when: "რამდენიმე სიტყვის თავში. ამიტომ ვამბობთ an hour.", words: [["[h]our", "საათი (დრო)"], ["[h]onest", "პატიოსანი"]] },
      { letters: "-igh, -aught, -ought", ipa: "", ka: "gh ჩუმია", when: "i-ს შემდეგ და t-ს წინ", words: [["ni[gh]t", "ღამე"], ["hi[gh]", "მაღალი"], ["dau[gh]ter", "ქალიშვილი"], ["bou[gh]t", "იყიდა"]] },
    ],
    sentences: [["I [k]now you are ri[gh]t.", "ვიცი, რომ მართალი ხარ."], ["My dau[gh]ter can wa[l]k for an [h]our.", "ჩემს ქალიშვილს ერთი საათი შეუძლია იაროს."]],
    pairs: [["knee", "need"], ["night", "nine"], ["write", "white"], ["walk", "work"], ["lamb", "lamp"]],
  },
  {
    slug: "long-vowel-pairs", group: "vowels", cefr: "A1", ka: "ai, ay, ee, ea, oa, ow, igh", sample: "r[ai]n",
    summary: "წყვილები, რომლებიც გრძელ ხმოვანს იძლევა.",
    intro: `როცა ორი ხმოვანი გვერდიგვერდ დგას, ხშირად **პირველის სახელი** ისმის, მეორე კი ჩუმია: *rain* იკითხება „რეინ“, *boat* „ბოუთ“.

ყველაზე ცვალებადი წყვილია \`ea\`: უმეტესად გრძელი „ი“-ა, მაგრამ ზოგ ხშირ სიტყვაში „ე“.`,
    sounds: [
      { letters: "ai, ay", ipa: "eɪ", ka: "ეი", when: "ai სიტყვის შუაში, ay ბოლოს", words: [["r[ai]n", "წვიმა"], ["tr[ai]n", "მატარებელი"], ["w[ai]t", "ლოდინი"], ["d[ay]", "დღე"], ["pl[ay]", "თამაში"]] },
      { letters: "ee, ea", ipa: "iː", ka: "გრძელი ი", when: "ee თითქმის ყოველთვის, ea უმეტესად", words: [["s[ee]", "ხედვა"], ["gr[ee]n", "მწვანე"], ["t[ea]", "ჩაი"], ["[ea]t", "ჭამა"], ["sp[ea]k", "ლაპარაკი"]] },
      { letters: "ea", ipa: "e", ka: "ე", when: "ზოგ ხშირ სიტყვაში, ხშირად d-ს და th-ის წინ", words: [["br[ea]d", "პური"], ["h[ea]d", "თავი"], ["br[ea]kfast", "საუზმე"], ["w[ea]ther", "ამინდი"], ["h[ea]lthy", "ჯანმრთელი"]] },
      { letters: "oa, ow", ipa: "oʊ / əʊ", ka: "ოუ", when: "oa სიტყვის შუაში, ow ხშირად ბოლოს", words: [["b[oa]t", "ნავი"], ["c[oa]t", "პალტო"], ["r[oa]d", "გზა"], ["sn[ow]", "თოვლი"], ["wind[ow]", "ფანჯარა"]] },
      { letters: "igh, ie", ipa: "aɪ", ka: "აი", when: "igh ყოველთვის, ie მოკლე სიტყვის ბოლოს", words: [["l[igh]t", "სინათლე"], ["r[igh]t", "სწორი, მარჯვენა"], ["t[ie]", "ჰალსტუხი"], ["p[ie]", "ღვეზელი"]] },
    ],
    sentences: [["It r[ai]ned all d[ay] on Sund[ay].", "კვირას მთელი დღე წვიმდა."], ["I [ea]t br[ea]d and drink t[ea].", "პურს ვჭამ და ჩაის ვსვამ."]],
    pairs: [["ship", "sheep"], ["wet", "wait"], ["bit", "beat"], ["coat", "cot"], ["men", "main"], ["light", "late"]],
  },
  {
    slug: "other-vowel-pairs", group: "vowels", cefr: "A2", ka: "oo, ou, ow, oi, oy, au, aw, ew", sample: "h[ou]se",
    summary: "წყვილები, რომლებიც სულ სხვა ბგერას იძლევა.",
    intro: `აქ „პირველის სახელი“ აღარ მუშაობს: წყვილს თავისი ბგერა აქვს და ერთიანად უნდა დაიმახსოვრო.

\`ow\` ორნაირად იკითხება: *now* „აუ“ და *snow* „ოუ“. ამის გამოცნობა მართლწერით შეუძლებელია, სიტყვა უნდა მოისმინო.`,
    sounds: [
      { letters: "oo, ew", ipa: "uː", ka: "გრძელი უ", when: "oo უმეტესად, ew ჩვეულებრივ სიტყვის ბოლოს", words: [["f[oo]d", "საჭმელი"], ["m[oo]n", "მთვარე"], ["sch[oo]l", "სკოლა"], ["n[ew]", "ახალი"], ["fl[ew]", "გაფრინდა"]] },
      { letters: "oo", ipa: "ʊ", ka: "მოკლე უ", when: "k-ს წინ და რამდენიმე სხვა სიტყვაში", words: [["b[oo]k", "წიგნი"], ["l[oo]k", "ყურება"], ["c[oo]k", "საჭმლის მომზადება"], ["g[oo]d", "კარგი"], ["f[oo]t", "ფეხი"]] },
      { letters: "ou, ow", ipa: "aʊ", ka: "აუ", when: "ou სიტყვის შუაში, ow ბოლოს ან n-ის წინ", words: [["h[ou]se", "სახლი"], ["[ou]t", "გარეთ"], ["cl[ou]d", "ღრუბელი"], ["n[ow]", "ახლა"], ["d[ow]n", "ქვემოთ"]] },
      { letters: "oi, oy", ipa: "ɔɪ", ka: "ოი", when: "oi სიტყვის შუაში, oy ბოლოს", words: [["c[oi]n", "მონეტა"], ["p[oi]nt", "წერტილი"], ["v[oi]ce", "ხმა"], ["b[oy]", "ბიჭი"], ["t[oy]", "სათამაშო"]] },
      { letters: "au, aw", ipa: "ɔː", ka: "გრძელი ო", when: "au სიტყვის შუაში, aw ხშირად ბოლოს", words: [["[au]tumn", "შემოდგომა"], ["[Au]gust", "აგვისტო"], ["l[aw]", "კანონი"], ["dr[aw]", "ხატვა"], ["s[aw]", "დაინახა"]] },
    ],
    sentences: [["The b[oy] l[oo]ked at the m[oo]n.", "ბიჭმა მთვარეს შეხედა."], ["There is a n[ew] h[ou]se d[ow]n the road.", "გზის გაყოლებაზე ახალი სახლია."]],
    pairs: [["full", "fool"], ["now", "new"], ["toy", "tie"], ["house", "horse"], ["coin", "corn"], ["look", "Luke"]],
  },
  {
    slug: "vowels-before-r", group: "vowels", cefr: "A2", ka: "ხმოვანი + r", sample: "b[ir]d",
    summary: "r წინა ხმოვანს ცვლის: ar, or, er, ir, ur, air, ear.",
    intro: `\`r\` ხმოვნის შემდეგ მის ჟღერადობას ცვლის. **ამერიკულში** \`r\` ისმის, **ბრიტანულში** კი არ ისმის, თუ მას ხმოვანი არ მოსდევს: ხმოვანი უბრალოდ გრძელდება.

მთავარი სიახლე: \`er\`, \`ir\` და \`ur\` მახვილიან მარცვალში **ერთნაირად** იკითხება. ეს ბგერა ქართულში არ გვაქვს: ტუჩები მოდუნებულია, ენა კი პირის შუაშია.`,
    sounds: [
      { letters: "ar", ipa: "ɑː", ka: "გრძელი ა", when: "ჩვეულებრივ. w-ს შემდეგ კი გრძელი „ო“-ა: warm.", words: [["c[ar]", "მანქანა"], ["p[ar]k", "პარკი"], ["st[ar]", "ვარსკვლავი"], ["g[ar]den", "ბაღი"]] },
      { letters: "or, ore, oor", ipa: "ɔː / oː", ka: "გრძელი ო", when: "ჩვეულებრივ", words: [["f[or]k", "ჩანგალი"], ["sh[or]t", "მოკლე"], ["m[ore]", "მეტი"], ["d[oor]", "კარი"], ["m[or]ning", "დილა"]] },
      { letters: "er, ir, ur", ipa: "ɜː", ka: "ო-სა და ე-ს შორის", when: "მახვილიან მარცვალში. ასევე wor-: word, work.", words: [["h[er]", "მისი (ქალის)"], ["b[ir]d", "ჩიტი"], ["g[ir]l", "გოგო"], ["n[ur]se", "ექთანი"], ["w[or]k", "მუშაობა"]] },
      { letters: "-er, -or", ipa: "ə / ɚ", ka: "სუსტი ა", when: "სიტყვის ბოლოს, მახვილის გარეშე", words: [["teach[er]", "მასწავლებელი"], ["sist[er]", "და"], ["doct[or]", "ექიმი"], ["wat[er]", "წყალი"]] },
      { letters: "air, are, ear", ipa: "eə / ɛr", ka: "ეა", when: "air და are ჩვეულებრივ, ear ზოგ სიტყვაში", words: [["ch[air]", "სკამი"], ["h[air]", "თმა"], ["c[are]", "ზრუნვა"], ["b[ear]", "დათვი"], ["w[ear]", "ტარება (ტანსაცმლის)"]] },
      { letters: "ear, eer", ipa: "ɪə / ɪr", ka: "ია", when: "ear უმეტესად, eer ყოველთვის", words: [["[ear]", "ყური"], ["h[ear]", "გაგონება"], ["n[ear]", "ახლოს"], ["b[eer]", "ლუდი"]] },
    ],
    sentences: [["The n[ur]se w[or]ks n[ear] the p[ar]k.", "ექთანი პარკთან ახლოს მუშაობს."], ["H[er] sist[er] has sh[or]t h[air].", "მის დას მოკლე თმა აქვს."]],
    pairs: [["bird", "beard"], ["bear", "beer"], ["work", "walk"], ["far", "fur"], ["shirt", "short"], ["bed", "bird"]],
  },
  {
    slug: "letter-a", group: "vowels", cefr: "A2", ka: "a სხვა ასოების გვერდით", sample: "b[a]ll",
    summary: "all, wa-, ask: როდის აღარ არის a „ეი“ ან მოკლე ხმოვანი.",
    intro: `\`a\` ყველაზე ცვალებადი ასოა. ორი ძირითადი წაკითხვა უკვე იცი: მოკლე *cat* და გრძელი *cake*. მეზობელი ასოები კიდევ რამდენიმე ვარიანტს ამატებს.`,
    sounds: [
      { letters: "al, all", ipa: "ɔː", ka: "გრძელი ო", when: "l-ის წინ", words: [["b[a]ll", "ბურთი"], ["t[a]ll", "მაღალი"], ["sm[a]ll", "პატარა"], ["s[a]lt", "მარილი"], ["[a]lways", "ყოველთვის"]] },
      { letters: "wa, qua", ipa: "ɒ / ɑː", ka: "მოკლე ო ან ა", when: "w ბგერის შემდეგ", words: [["w[a]sh", "რეცხვა"], ["w[a]tch", "ყურება"], ["sw[a]n", "გედი"], ["w[a]nt", "სურვილი"]] },
      { letters: "a + sk, st, ss, th", ipa: "ɑː / æ", ka: "ბრიტანულად გრძელი ა, ამერიკულად „ა-ე“", when: "ამ თანხმოვნების წინ აქცენტები ერთმანეთისგან განსხვავდება", words: [["[a]sk", "კითხვა"], ["f[a]st", "სწრაფი"], ["gl[a]ss", "ჭიქა"], ["p[a]th", "ბილიკი"], ["l[a]st", "ბოლო"]] },
      { letters: "-age", ipa: "ɪ", ka: "მოკლე ი", when: "უმახვილო დაბოლოებაში: „იჯ“", words: [["vill[a]ge", "სოფელი"], ["lugg[a]ge", "ბარგი"], ["mess[a]ge", "შეტყობინება"], ["cabb[a]ge", "კომბოსტო"]] },
    ],
    sentences: [["The t[a]ll man w[a]nts a gl[a]ss of w[a]ter.", "მაღალ კაცს ჭიქა წყალი უნდა."], ["I [a]lways w[a]lk in the vill[a]ge.", "სოფელში ყოველთვის ფეხით დავდივარ."]],
    pairs: [["ball", "bell"], ["tall", "tell"], ["want", "went"], ["salt", "silt"]],
  },
  {
    slug: "ending-ed", group: "endings", cefr: "A1", ka: "დაბოლოება -ed", sample: "work[ed]",
    summary: "წარსული დრო სამნაირად იკითხება: „თ“, „დ“ ან „იდ“.",
    intro: `წესიერი ზმნის წარსული დრო ყოველთვის \`-ed\`-ით იწერება, მაგრამ სამნაირად იკითხება. შეხედე ზმნის **ბოლო ბგერას**, ასოს კი არა.

ყველაზე ხშირი შეცდომაა \`e\`-ს წაკითხვა ყველგან. *worked* **ერთი მარცვალია**: „უორქთ“, არა „უორკედ“. ცალკე მარცვალი მხოლოდ \`t\`-სა და \`d\`-ს შემდეგ ჩნდება.`,
    sounds: [
      { letters: "-ed", ipa: "t", ka: "თ", when: "ყრუ ბგერის შემდეგ: k, p, f, s, sh, ch", words: [["work[ed]", "იმუშავა"], ["stopp[ed]", "გაჩერდა"], ["wash[ed]", "გარეცხა"], ["watch[ed]", "უყურა"], ["laugh[ed]", "გაიცინა"], ["danc[ed]", "იცეკვა"]] },
      { letters: "-ed", ipa: "d", ka: "დ", when: "ხმოვნისა და მჟღერი ბგერის შემდეგ: l, n, m, r, v, z, g, b", words: [["play[ed]", "ითამაშა"], ["open[ed]", "გააღო"], ["call[ed]", "დარეკა"], ["liv[ed]", "ცხოვრობდა"], ["clean[ed]", "დაალაგა"], ["lov[ed]", "უყვარდა"]] },
      { letters: "-ed", ipa: "ɪd", ka: "იდ, ცალკე მარცვალი", when: "მხოლოდ t-სა და d-ს შემდეგ", words: [["want[ed]", "უნდოდა"], ["need[ed]", "სჭირდებოდა"], ["start[ed]", "დაიწყო"], ["visit[ed]", "ესტუმრა"], ["decid[ed]", "გადაწყვიტა"], ["wait[ed]", "დაელოდა"]] },
    ],
    sentences: [["We watch[ed] a film and laugh[ed].", "ფილმს ვუყურეთ და ვიცინეთ."], ["She want[ed] tea, so I open[ed] the box.", "მას ჩაი უნდოდა, ამიტომ ყუთი გავხსენი."]],
    pairs: [["work", "worked"], ["play", "played"], ["want", "wanted"], ["start", "started"], ["live", "lived"]],
  },
  {
    slug: "ending-s", group: "endings", cefr: "A1", ka: "დაბოლოება -s და -es", sample: "book[s]",
    summary: "მრავლობითი, he/she ზმნა და 's: „ს“, „ზ“ თუ „იზ“.",
    intro: `ერთი წესი სამ შემთხვევაში მუშაობს: მრავლობითი რიცხვი (*books*), ზმნა he, she, it-თან (*works*) და კუთვნილება (*Nino's*). აქაც სიტყვის **ბოლო ბგერა** წყვეტს.`,
    sounds: [
      { letters: "-s", ipa: "s", ka: "ს", when: "ყრუ ბგერის შემდეგ: p, t, k, f, th", words: [["book[s]", "წიგნები"], ["cat[s]", "კატები"], ["shop[s]", "მაღაზიები"], ["work[s]", "მუშაობს"], ["laugh[s]", "იცინის"]] },
      { letters: "-s", ipa: "z", ka: "ზ", when: "ხმოვნისა და მჟღერი ბგერის შემდეგ", words: [["dog[s]", "ძაღლები"], ["boy[s]", "ბიჭები"], ["car[s]", "მანქანები"], ["play[s]", "თამაშობს"], ["live[s] here", "აქ ცხოვრობს"]] },
      { letters: "-es, -s", ipa: "ɪz", ka: "იზ, ცალკე მარცვალი", when: "s, z, sh, ch, x, ge ბგერების შემდეგ", words: [["bus[es]", "ავტობუსები"], ["box[es]", "ყუთები"], ["watch[es]", "უყურებს, მაჯის საათები"], ["dish[es]", "კერძები"], ["orang[es]", "ფორთოხლები"]] },
    ],
    sentences: [["Nino read[s] book[s] and play[s] game[s].", "ნინო წიგნებს კითხულობს და თამაშობს."], ["My brother wash[es] the dish[es].", "ჩემი ძმა ჭურჭელს რეცხავს."]],
    pairs: [["book", "books"], ["bus", "buses"], ["price", "prices"], ["dog", "dogs"], ["watch", "watches"]],
  },
  {
    slug: "tion-sion-ture", group: "endings", cefr: "A2", ka: "-tion, -sion, -ture, -ous, -cial", sample: "sta[tion]",
    summary: "გრძელი სიტყვების დაბოლოებები, რომლებიც ასო-ასო არ იკითხება.",
    intro: `ეს დაბოლოებები ასობით სიტყვაში მეორდება, ამიტომ ერთხელ სწავლა ღირს. დაბოლოება ყოველთვის **სუსტია**. \`-tion\`, \`-sion\` და \`-cial\` დაბოლოებების შემთხვევაში მახვილი **წინა მარცვალზე** მოდის: *inforMAtion*.`,
    sounds: [
      { letters: "-tion", ipa: "ʃən", ka: "შენ, სუსტი ხმოვნით", when: "ჩვეულებრივ", words: [["sta[tion]", "სადგური"], ["informa[tion]", "ინფორმაცია"], ["vaca[tion]", "შვებულება"], ["educa[tion]", "განათლება"]] },
      { letters: "-ssion", ipa: "ʃən", ka: "შენ, სუსტი ხმოვნით", when: "როცა ორი s წერია", words: [["profe[ssion]", "პროფესია"], ["discu[ssion]", "განხილვა"], ["permi[ssion]", "ნებართვა"]] },
      { letters: "-sion", ipa: "ʒən", ka: "ჟენ, სუსტი ხმოვნით", when: "ხმოვნის შემდეგ, როცა ერთი s წერია", words: [["televi[sion]", "ტელევიზია"], ["deci[sion]", "გადაწყვეტილება"], ["conclu[sion]", "დასკვნა"]] },
      { letters: "-ture", ipa: "tʃə / tʃɚ", ka: "ჩა, სუსტი ხმოვნით", when: "ჩვეულებრივ", words: [["pic[ture]", "სურათი"], ["fu[ture]", "მომავალი"], ["na[ture]", "ბუნება"], ["furni[ture]", "ავეჯი"]] },
      { letters: "-ous", ipa: "əs", ka: "ას, სუსტი ხმოვნით", when: "ყოველთვის. o და u ცალკე არ იკითხება.", words: [["fam[ous]", "ცნობილი"], ["danger[ous]", "საშიში"], ["nerv[ous]", "ანერვიულებული"]] },
      { letters: "-cial, -tial", ipa: "ʃəl", ka: "შალ, სუსტი ხმოვნით", when: "ყოველთვის", words: [["spe[cial]", "განსაკუთრებული"], ["so[cial]", "სოციალური"], ["finan[cial]", "ფინანსური"]] },
    ],
    sentences: [["This pic[ture] of the sta[tion] is fam[ous].", "სადგურის ეს სურათი ცნობილია."], ["It was a difficult deci[sion].", "ეს რთული გადაწყვეტილება იყო."]],
    pairs: [["nation", "nature"], ["picture", "pitcher"], ["special", "spatial"], ["station", "stationary"]],
  },
  {
    slug: "word-stress", group: "speech", cefr: "A2", ka: "მახვილი და სუსტი ხმოვანი", sample: "b[a]n[a]n[a]",
    summary: "მახვილიანი მარცვალი მკაფიოა, დანარჩენი თითქმის იკარგება.",
    intro: `ქართულში მახვილი სუსტია, ინგლისურში კი **ერთი მარცვალი აშკარად უფრო ძლიერი, მაღალი და გრძელია**. დანარჩენი ხმოვნები ხშირად სუსტ, უფერულ ბგერად იქცევა, რომელიც \`ə\` ნიშნით იწერება. ეს ინგლისურის ყველაზე ხშირი ბგერაა.

ზოგ სიტყვას მახვილი მნიშვნელობას უცვლის: **REcord** ჩანაწერია, **reCORD** კი ჩაწერა.`,
    sounds: [
      { letters: "a, o, e უმახვილოდ", ipa: "ə", ka: "სუსტი, გაურკვეველი ბგერა", when: "უმახვილო მარცვალში ნებისმიერი ხმოვანი შეიძლება ასე გახდეს", words: [["b[a]nan[a]", "ბანანი"], ["[a]bout", "შესახებ"], ["t[o]day", "დღეს"], ["fam[ou]s", "ცნობილი"], ["probl[e]m", "პრობლემა"]] },
      { letters: "მახვილი პირველზე", ipa: "", ka: "ძლიერი თავი", when: "ორმარცვლიანი არსებითი და ზედსართავი სახელების უმეტესობა", words: [["[ta]ble", "მაგიდა"], ["[mo]ther", "დედა"], ["[ha]ppy", "ბედნიერი"], ["[wa]ter", "წყალი"]] },
      { letters: "მახვილი მეორეზე", ipa: "", ka: "ძლიერი ბოლო", when: "ბევრი ორმარცვლიანი ზმნა", words: [["re[lax]", "მოდუნება"], ["for[get]", "დავიწყება"], ["be[gin]", "დაწყება"], ["de[cide]", "გადაწყვეტა"]] },
      { letters: "სახელი თუ ზმნა", ipa: "", ka: "ერთი დაწერილობა, ორი წაკითხვა", when: "სახელს მახვილი თავში აქვს, ზმნას ბოლოში", words: [["This is a new [re]cord.", "ეს ახალი რეკორდია."], ["They re[cord] music.", "ისინი მუსიკას იწერენ."], ["I have a [pre]sent for you.", "შენთვის საჩუქარი მაქვს."], ["They pre[sent] the news.", "ისინი ახალ ამბებს წარადგენენ."]] },
    ],
    sentences: [["My [mo]ther for[got] the ba[na]nas.", "დედაჩემს ბანანები დაავიწყდა."], ["The [pho]tograph is by a fa[mous] pho[to]grapher.", "ფოტო ცნობილი ფოტოგრაფისაა."]],
    pairs: [["photograph", "photographer"], ["desert", "dessert"], ["thirteen", "thirty"], ["fifteen", "fifty"]],
  },
  {
    slug: "the-a-an", group: "speech", cefr: "A1", ka: "the, a, an და სიტყვების გადაბმა", sample: "th[e] apple",
    summary: "როდის არის the „ზი“ და რატომ ისმის ორი სიტყვა ერთად.",
    intro: `\`the\` მომდევნო **ბგერის** მიხედვით იკითხება. იგივე პრინციპი წყვეტს, \`a\` დაწერო თუ \`an\`. ყურადღება ბგერას მიაქციე და არა ასოს: *an hour* (h ჩუმია), მაგრამ *a university* („იუ“ თანხმოვნით იწყება).

სწრაფ მეტყველებაში სიტყვის ბოლო თანხმოვანი მომდევნო ხმოვანს ებმის: *an apple* ისმის როგორც „ა-ნეფლ“.`,
    sounds: [
      { letters: "the", ipa: "ðə", ka: "სუსტი „ზა“, ენა კბილებს შორის", when: "თანხმოვანი ბგერის წინ", words: [["th[e] book", "წიგნი"], ["th[e] car", "მანქანა"], ["th[e] university", "უნივერსიტეტი"]] },
      { letters: "the", ipa: "ði", ka: "„ზი“, ენა კბილებს შორის", when: "ხმოვანი ბგერის წინ", words: [["th[e] apple", "ვაშლი"], ["th[e] end", "დასასრული"], ["th[e] hour", "საათი"], ["th[e] office", "ოფისი"]] },
      { letters: "a", ipa: "ə", ka: "სუსტი ა", when: "თანხმოვანი ბგერის წინ", words: [["[a] dog", "ძაღლი"], ["[a] university", "უნივერსიტეტი"], ["[a] cup", "ფინჯანი"]] },
      { letters: "an", ipa: "ən", ka: "სუსტი ან", when: "ხმოვანი ბგერის წინ", words: [["[an] apple", "ვაშლი"], ["[an] hour", "საათი"], ["[an] egg", "კვერცხი"]] },
      { letters: "თანხმოვანი + ხმოვანი", ipa: "", ka: "გადაბმა", when: "წინა სიტყვის ბოლო ბგერა მომდევნო სიტყვას უერთდება", words: [["pi[ck i]t up", "აიღე"], ["tur[n o]ff", "გამორთვა"], ["no[t a]t all", "სულაც არა"], ["a[n o]ld apple", "ძველი ვაშლი"]] },
    ],
    sentences: [["Th[e] apple is on th[e] table.", "ვაშლი მაგიდაზეა."], ["I waited for [an] hour at th[e] airport.", "აეროპორტში ერთი საათი ველოდე."]],
    pairs: [["an ear", "a year"], ["an egg", "a leg"], ["an eye", "a tie"], ["the end", "the hand"]],
  },
  {
    slug: "exceptions", group: "speech", cefr: "A2", ka: "ხშირი გამონაკლისები", sample: "s[ai]d",
    summary: "სიტყვები, რომლებიც ყოველდღე გხვდება და წესს არ ემორჩილება.",
    intro: `ყველაზე ხშირი სიტყვები ხშირად ყველაზე უწესოა. ბევრი არ არის, ამიტომ ჯობს **მთლიანი სიტყვა და მისი ხმა** ერთად დაიმახსოვრო. დღეში ხუთი სრულიად საკმარისია.`,
    sounds: [
      { letters: "ai, ay, a, ie", ipa: "e", ka: "ე", when: "წესით სხვა ბგერა უნდა იყოს, მაგრამ „ე“-ა", words: [["s[ai]d", "თქვა"], ["s[ay]s", "ამბობს"], ["m[a]ny", "ბევრი"], ["[a]ny", "რომელიმე"], ["fr[ie]nd", "მეგობარი"]] },
      { letters: "o, oe, oo", ipa: "ʌ", ka: "მოკლე ა", when: "ხშირ სიტყვებში o ხანდახან u-სავით იკითხება", words: [["s[o]me", "რამდენიმე"], ["c[o]me", "მოსვლა"], ["l[o]ve", "სიყვარული"], ["d[oe]s", "აკეთებს"], ["bl[oo]d", "სისხლი"], ["m[o]ney", "ფული"]] },
      { letters: "u, o, ui, e", ipa: "ɪ", ka: "მოკლე ი", when: "ოთხი სხვადასხვა დაწერილობა, ერთი ბგერა", words: [["b[u]sy", "დაკავებული"], ["w[o]men", "ქალები"], ["b[ui]ld", "შენება"], ["pr[e]tty", "ლამაზი"]] },
      { letters: "wo, ho, oe", ipa: "uː", ka: "გრძელი უ", when: "სიტყვის ბოლოს", words: [["t[wo]", "ორი"], ["wh[o]", "ვინ"], ["sh[oe]", "ფეხსაცმელი"], ["d[o]", "კეთება"]] },
      { letters: "ea", ipa: "eɪ", ka: "ეი", when: "მხოლოდ რამდენიმე სიტყვაში", words: [["gr[ea]t", "შესანიშნავი"], ["br[ea]k", "შესვენება"], ["st[ea]k", "სტეიკი"]] },
      { letters: "მთლიანი სიტყვა", ipa: "", ka: "დაიმახსოვრე ხმით", when: "ამ სიტყვების წაკითხვას ვერცერთი წესი ვერ ახსნის", words: [["one", "ერთი"], ["people", "ხალხი"], ["eye", "თვალი"], ["heart", "გული"], ["island", "კუნძული"], ["Wednesday", "ოთხშაბათი"]] },
    ],
    sentences: [["My fr[ie]nd s[ai]d she l[o]ves her job.", "ჩემმა მეგობარმა თქვა, რომ თავისი სამსახური უყვარს."], ["T[wo] w[o]men are very b[u]sy.", "ორი ქალი ძალიან დაკავებულია."]],
    pairs: [["said", "sad"], ["woman", "women"], ["great", "greet"], ["come", "came"], ["shoe", "show"]],
  },
  {
    slug: "numbers-dates-time", group: "speech", cefr: "A1", ka: "რიცხვები, წლები, თარიღი და საათი", sample: "7:30",
    summary: "როგორ ვკითხულობთ ხმამაღლა იმას, რაც ციფრებით წერია.",
    intro: `ციფრს ხმამაღლა ყოველთვის სიტყვებად ვკითხულობთ და წესი იმაზეა დამოკიდებული, **რა წერია**: რაოდენობა, წელი, თარიღი თუ საათი.

განსაკუთრებით ფრთხილად იყავი *-teen* და *-ty* დაბოლოებებთან. **thirTEEN** (13) ბოლოში მახვილიანია და გრძელია, **THIRty** (30) კი თავში.`,
    sounds: [
      { letters: "13 და 30", ipa: "", ka: "-teen ბოლოში ძლიერია, -ty სუსტი", when: "რაოდენობა", words: [["thir[teen]", "13"], ["[thir]ty", "30"], ["fif[teen]", "15"], ["[fif]ty", "50"]] },
      { letters: "100-ზე მეტი", ipa: "", ka: "ასეულის შემდეგ and", when: "ბრიტანულში ყოველთვის, ამერიკულში and ხშირად იკარგება", words: [["one hundred [and] five", "105"], ["two hundred [and] fifty", "250"], ["three thousand", "3000"]] },
      { letters: "წელი", ipa: "", ka: "ორ-ორი ციფრი", when: "2000-მდე და 2010-ის შემდეგ წყვილებად, 2001–2009 კი ათასეულით", words: [["nineteen ninety-nine", "1999"], ["two thousand and five", "2005"], ["twenty twenty-six", "2026"]] },
      { letters: "თარიღი", ipa: "", ka: "რიგობითი რიცხვი", when: "წერია 5 May, მაგრამ იკითხება the fifth of May", words: [["the first of June", "1 ივნისი"], ["the fifth of May", "5 მაისი"], ["the twenty-third of December", "23 დეკემბერი"]] },
      { letters: "საათი", ipa: "", ka: "past და to", when: "ნახევრამდე past, ნახევრის შემდეგ to. ნებისმიერი დრო ციფრებითაც შეგიძლია წაიკითხო: seven thirty.", words: [["seven o'clock", "7:00"], ["quarter past seven", "7:15"], ["half past seven", "7:30"], ["quarter to eight", "7:45"]] },
      { letters: "ფასი და ტელეფონი", ipa: "", ka: "ფასი მთლიანად, ნომერი ციფრ-ციფრ", when: "ტელეფონის ნომერში 0 იკითხება oh ან zero", words: [["four ninety-nine", "4.99"], ["five five five, oh one two three", "555 0123"]] },
    ],
    sentences: [["The train leaves at half past six.", "მატარებელი შვიდის ნახევარზე გადის."], ["I was born in nineteen ninety-eight.", "მე 1998 წელს დავიბადე."]],
    pairs: [["thirteen", "thirty"], ["fourteen", "forty"], ["sixteen", "sixty"], ["seventeen", "seventy"], ["quarter past two", "quarter to two"]],
  },
];

/** The text without the marks: what is shown to screen readers and spoken in the recording. */
export const spoken = (marked: string) => marked.replace(/[[\]]/g, "");

/** Every text of a topic that has a recording, once each. */
export const ruleTexts = (t: Pick<RuleTopic, "sounds" | "sentences" | "pairs">) => [...new Set([...t.sounds.flatMap((s) => s.words.map(([w]) => spoken(w))), ...t.sentences.map(([s]) => spoken(s)), ...t.pairs.flat()])];

// The speech model reads these words differently from the rule they illustrate.
const BRITISH: Record<string, string> = {
  ask: "ˈɑːsk", asked: "ˈɑːskt", fast: "fˈɑːst", glass: "ɡlˈɑːs", class: "klˈɑːs", path: "pˈɑːθ", bath: "bˈɑːθ", last: "lˈɑːst", past: "pˈɑːst",
  castle: "kˈɑːsəl", laugh: "lˈɑːf", laughs: "lˈɑːfs", laughed: "lˈɑːft", danced: "dˈɑːnst", example: "ɛɡzˈɑːmpəl", photograph: "fˈəʊtəɡɹˌɑːf", one: "wˈʌn",
};
const BOTH: Record<string, string> = { live: "lˈɪv" };
/** Counted alone, these numbers are stressed at the end: that is how 13 differs from 30. */
const TEENS: Record<string, string> = {
  thirteen: "θɜːtˈiːn", fourteen: "fɔːtˈiːn", fifteen: "fɪftˈiːn", sixteen: "sɪkstˈiːn", seventeen: "sɛvəntˈiːn",
};

export function ruleClip(text: string, accent: Accent) {
  const fixes: Record<string, string> = { ...BOTH, ...(accent === "GB" && BRITISH), ...(text in TEENS && TEENS) };
  const say = Object.fromEntries((text.toLowerCase().match(/[a-z']+/g) ?? []).flatMap((w) => (fixes[w] ? [[w, fixes[w]]] : [])));
  return clip(text, accent, "reader", Object.keys(say).length > 0 ? say : undefined);
}
