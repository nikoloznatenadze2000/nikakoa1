-- The seed only adds what is missing, so corrections to course text that is already stored come as a migration.
-- Text an administrator has changed since does not match and stays as it is. An empty database is left alone.

UPDATE "Lesson" SET "objectiveKa" = fixed.after
FROM (VALUES
  ('შეძლებ თქვა ვინ ხარ და საიდან ხარ.', 'შეძლებ თქვა, ვინ ხარ და საიდან ხარ.'),
  ('შეძლებ თქვა ვინ ან რა გყავს და გაქვს.', 'შეძლებ თქვა, ვინ გყავს და რა გაქვს.'),
  ('შეძლებ თქვა რას აკეთებ ყოველდღე.', 'შეძლებ თქვა, რას აკეთებ ყოველდღე.'),
  ('მოყვები როგორ გადის შენი დღე.', 'მოჰყვები, როგორ გადის შენი დღე.'),
  ('შეძლებ აღწერო რა არის ოთახში.', 'შეძლებ აღწერო, რა არის ოთახში.'),
  ('გაიგებ სად დევს ნივთი.', 'გაიგებ, სად დევს ნივთი.'),
  ('შეძლებ თქვა რა მოგწონს და რა შეგიძლია.', 'შეძლებ თქვა, რა მოგწონს და რა შეგიძლია.'),
  ('აღწერ რა ხდება ახლა, ამ მომენტში.', 'აღწერ, რა ხდება ახლა, ამ მომენტში.'),
  ('შეძლებ თქვა როგორი იყო გუშინდელი დღე.', 'შეძლებ თქვა, როგორი იყო გუშინდელი დღე.'),
  ('მოყვები შენს გეგმებს.', 'მოჰყვები შენს გეგმებს.'),
  ('შეძლებ თქვა რა მოხდა გუშინ ან გასულ კვირას.', 'შეძლებ თქვა, რა მოხდა გუშინ ან გასულ კვირას.'),
  ('მოყვები შენს გასულ შაბათ-კვირას.', 'მოჰყვები, როგორ გაატარე შაბათ-კვირა.'),
  ('მოყვები მოგზაურობის შესახებ.', 'მოჰყვები შენი მოგზაურობის ამბავს.'),
  ('მოყვები რა ხდებოდა, როცა რაღაც მოხდა.', 'მოჰყვები, რა ხდებოდა, როცა რაღაც მოხდა.'),
  ('მოყვები საკუთარი ცხოვრების მნიშვნელოვან მომენტს.', 'მოჰყვები საკუთარი ცხოვრების მნიშვნელოვან მომენტს.'),
  ('იტყვი რამდენი ხანია რაღაცას აკეთებ.', 'იტყვი, რამდენი ხანია, რაც რაღაცას აკეთებ.'),
  ('ილაპარაკებ რას იზამდი დიდი თანხით.', 'იტყვი, რას იზამდი დიდი თანხით.'),
  ('იტყვი რა გაკეთდა, შემსრულებლის გარეშე.', 'იტყვი, რა გაკეთდა, შემსრულებლის გარეშე.'),
  ('დააზუსტებ ვისზე ან რაზე ლაპარაკობ.', 'დააზუსტებ, ვისზე ან რაზე ლაპარაკობ.'),
  ('გაიგებ როგორ რიგდებიან მეგობრები.', 'გაიგებ, როგორ რიგდებიან მეგობრები.'),
  ('ახსნი როგორ მუშაობს მოწყობილობა.', 'ახსნი, როგორ მუშაობს მოწყობილობა.'),
  ('იტყვი რა მოხდა უფრო ადრე.', 'იტყვი, რა მოხდა უფრო ადრე.'),
  ('იტყვი რა იქნება დასრულებული მომავალში.', 'იტყვი, რა იქნება დასრულებული მომავალში.'),
  ('მოყვები ამბავს კომიკური ეფექტით.', 'მოჰყვები ამბავს კომიკური ეფექტით.')
) AS fixed(before, after)
WHERE "Lesson"."objectiveKa" = fixed.before;

-- More correct answers for questions that rejected them.
INSERT INTO "Answer" ("id", "questionId", "text", "isCorrect", "order")
SELECT gen_random_uuid()::text, q."id", more.answer, true, 100 + more.place
FROM (VALUES
  ('CORRECT_MISTAKE', 'What did you doing at midnight?', 'What were you doing at midnight?', 'What did you do at midnight?', 0),
  ('CORRECT_MISTAKE', 'I would like a water.', 'I would like some water.', 'I would like water.', 0),
  ('CORRECT_MISTAKE', 'I would like a water.', 'I would like some water.', 'I would like a glass of water.', 1),
  ('CORRECT_MISTAKE', 'In my room is a big bed.', 'There is a big bed in my room.', 'In my room there is a big bed.', 0),
  ('CORRECT_MISTAKE', 'How much are this shirt?', 'How much is this shirt?', 'How much are these shirts?', 0),
  ('CORRECT_MISTAKE', 'Yesterday it is very cold.', 'Yesterday it was very cold.', 'It was very cold yesterday.', 0),
  ('CORRECT_MISTAKE', 'I am going to working tomorrow.', 'I am going to work tomorrow.', 'I am working tomorrow.', 0),
  ('CORRECT_MISTAKE', 'She is work from home today.', 'She is working from home today.', 'She works from home today.', 0),
  ('CORRECT_MISTAKE', 'Can you borrow me some money?', 'Can you lend me some money?', 'Can I borrow some money?', 0),
  ('CORRECT_MISTAKE', 'I have went to Paris twice.', 'I have been to Paris twice.', 'I went to Paris twice.', 0),
  ('CORRECT_MISTAKE', 'The people which live here are friendly.', 'The people who live here are friendly.', 'The people that live here are friendly.', 0),
  ('CORRECT_MISTAKE', 'It was Luka which called.', 'It was Luka who called.', 'It was Luka that called.', 0),
  ('CORRECT_MISTAKE', 'The book that I read it was boring.', 'The book that I read was boring.', 'The book I read was boring.', 0),
  ('CORRECT_MISTAKE', 'The book that I read it was boring.', 'The book that I read was boring.', 'The book which I read was boring.', 1),
  ('CORRECT_MISTAKE', 'If I had time, I will help you.', 'If I had time, I would help you.', 'If I have time, I will help you.', 0),
  ('TRANSLATE_TO_TARGET', 'მატარებელი ავტობუსზე მოსახერხებელია.', 'The train is more comfortable than the bus.', 'The train is more convenient than the bus.', 0),
  ('TRANSLATE_TO_TARGET', 'ის ბევრ ცნობილ ადამიანს შეხვედრია.', 'He has met many famous people.', 'She has met a lot of famous people.', 0),
  ('TRANSLATE_TO_TARGET', 'მან უკვე დაამთავრა.', 'She has already finished.', 'He has finished already.', 0),
  ('TRANSLATE_TO_TARGET', 'სად გაჩერდი?', 'Where did you stay?', 'Where did you stop?', 0),
  ('TRANSLATE_TO_TARGET', 'ჩემოდანი დავკარგე.', 'I lost my suitcase.', 'I have lost my suitcase.', 0),
  ('TRANSLATE_TO_TARGET', 'ზაფხულში ზღვაზე ვიყავით.', 'We were at the sea in summer.', 'We were at the sea in the summer.', 0),
  ('TRANSLATE_TO_TARGET', 'ზაფხულში ზღვაზე ვიყავით.', 'We were at the sea in summer.', 'In the summer we were at the sea.', 1),
  ('TRANSLATE_TO_TARGET', 'ზაფხულში ზღვაზე ვიყავით.', 'We were at the sea in summer.', 'We were at the seaside in the summer.', 2),
  ('TRANSLATE_TO_TARGET', 'ის ქუდს ყიდულობს.', 'She is buying a hat.', 'She buys a hat.', 0),
  ('TRANSLATE_TO_TARGET', 'ის ქუდს ყიდულობს.', 'She is buying a hat.', 'He buys a hat.', 1),
  ('TRANSLATE_TO_TARGET', 'ბატარეა დამიჯდა.', 'My battery is empty.', 'My battery died.', 0),
  ('TRANSLATE_TO_TARGET', 'ბატარეა დამიჯდა.', 'My battery is empty.', 'My battery has died.', 1),
  ('TRANSLATE_TO_TARGET', 'ეკრანი გატეხილია.', 'The screen is broken.', 'The screen is cracked.', 0),
  ('TRANSLATE_TO_TARGET', 'მთელ ფულს ნუ დახარჯავ.', 'Don''t spend all your money.', 'Don''t spend all the money.', 0),
  ('TRANSLATE_TO_TARGET', 'ძალიან მშია.', 'I am very hungry.', 'I am so hungry.', 0),
  ('TRANSLATE_TO_TARGET', 'ძალიან მშია.', 'I am very hungry.', 'I am really hungry.', 1),
  ('TRANSLATE_TO_TARGET', 'თევზი მინდა, თუ შეიძლება.', 'I would like the fish, please.', 'I want fish, please.', 0),
  ('TRANSLATE_TO_TARGET', 'თევზი მინდა, თუ შეიძლება.', 'I would like the fish, please.', 'I want the fish, please.', 1),
  ('TRANSLATE_TO_TARGET', 'ალბათ იწვიმებს.', 'It will probably rain.', 'Maybe it will rain.', 0),
  ('TRANSLATE_TO_TARGET', 'ალბათ იწვიმებს.', 'It will probably rain.', 'Perhaps it will rain.', 1)
) AS more(type, prompt, known, answer, place)
JOIN "Question" q ON q."prompt" = more.prompt
JOIN "Exercise" e ON e."id" = q."exerciseId" AND e."type"::text = more.type AND e."ownerId" IS NULL
WHERE EXISTS (SELECT 1 FROM "Answer" a WHERE a."questionId" = q."id" AND a."isCorrect" AND a."text" = more.known)
  AND NOT EXISTS (SELECT 1 FROM "Answer" a WHERE a."questionId" = q."id" AND a."text" = more.answer);
